# GhostBooking (RG-009): arquitectura

> «Tu tiempo, bajo control.»
>
> Producto ficticio para el portafolio de RedGhost. Este documento se escribió antes de programar, como pide el brief. Fija cuatro cosas:
>
> - la arquitectura;
> - el esquema de base de datos;
> - el motor de disponibilidad;
> - las reglas de aislamiento entre negocios.
>
> Al final responde las 33 preguntas del brief.

## 0. Cómo se entrega

La entrega es **híbrida**:

| Pieza | Dónde vive | Qué demuestra |
|---|---|---|
| Esquema PostgreSQL, RLS y funciones | `supabase/ghostbooking/*.sql` | El diseño de producción: tablas, políticas, la función transaccional de reservación y las pruebas de aislamiento. Está listo para aplicarse a un proyecto de Supabase. |
| Motor de disponibilidad | `app/portafolio/ghostbooking/_lib/motor.ts` | Cálculo de horarios, en TypeScript puro y sin dependencias. El mismo archivo corre en el navegador (demo) y en el servidor (producción). |
| Pruebas del motor | `tests/ghostbooking/motor.test.mjs` | Duraciones, descansos, cruce de medianoche, zonas horarias, mesas y conflictos. Se corren con `node --test "tests/ghostbooking/*.test.mjs"`. |
| Demo navegable | `/portafolio/ghostbooking` | Sitio comercial, páginas públicas de tres negocios, panel administrativo y caso de estudio. El "backend" está simulado en `localStorage`, con las mismas reglas que el SQL. |

En la demo, el "servidor" es el módulo `store.ts`. Toda escritura pasa por él y vuelve a validar tres cosas, aunque la interfaz ya haya escondido el botón:

- el permiso del rol;
- el límite del plan;
- la disponibilidad.

Las escrituras de reservaciones se serializan con la Web Locks API (`navigator.locks`). Así, dos pestañas que reservan el mismo horario al mismo tiempo se comportan igual que dos transacciones contra la restricción de exclusión de PostgreSQL: una gana y la otra recibe "ese horario se acaba de ocupar".

## 1. Las tres experiencias

```
/                        Sitio comercial          (marketing) · público · estático
/b/[slug]                Página de cada negocio   público · tema por negocio · reserva sin cuenta
/app/...                 Panel del negocio        sesión + membresía + rol
/platform-admin/...      Equipo GhostBooking      sesión + platform_admins (segunda entrega)
```

En Next.js cada experiencia es un grupo de rutas con su propio layout, su propio CSS y su propia carga de datos:

- `(marketing)` se genera estática.
- `b/[slug]` usa ISR por negocio, porque el contenido cambia poco. La disponibilidad se pide aparte, siempre fresca.
- `app` es dinámica y está protegida por `middleware.ts`.
- `platform-admin` vive en otro layout y usa otra verificación (`platform_admins`). Nunca reutiliza los componentes del panel del negocio, para que no se puedan confundir.

**Identificación del negocio:**

- En el MVP es por ruta: `/b/black-crown-barber`. El `slug` es único y se resuelve a `org_id` en el servidor.
- Después se agregan subdominios (`black-crown.ghostbooking.mx`): `middleware.ts` lee el host y reescribe a `/b/[slug]`.
- Los dominios propios se resuelven con una tabla `custom_domains(host, org_id, verified_at)`.

El navegador nunca manda un `org_id` de confianza. En la página pública manda el `slug`, y en el panel la organización activa solo se acepta si existe una membresía de ese usuario (ver §4).

## 2. Esquema de base de datos

El SQL completo está en `supabase/ghostbooking/001_esquema.sql`. Reglas generales:

- **Toda tabla de negocio lleva `org_id`.** Es `not null`, tiene llave foránea a `organizations` y un índice que empieza por `org_id`. Las tablas hijas también lo llevan, aunque se pudiera deducir por join. Así cada política RLS es una comparación directa, sin subconsultas encadenadas.
- **Llaves foráneas compuestas `(org_id, id)`.** Una reservación referencia `(org_id, service_id)` → `services(org_id, id)`. Con eso es imposible, a nivel de base de datos, que una reservación del negocio A apunte a un servicio o empleado del negocio B, aunque alguien salte la API.
- **Nada se borra físicamente.** Hay `deleted_at` para organizaciones, servicios, empleados y clientes. Una reservación cancelada conserva su historial.

**Plataforma:**

- `organizations`: slug, nombre, giro, zona horaria, estado.
- `organization_settings`: tema, intervalo de horarios, anticipación mínima y máxima, confirmación manual, estados habilitados.
- `subscription_plans`, `subscriptions` y `usage_records` (contador mensual).
- `payment_events`: webhooks idempotentes.

**Seguridad:**

- `profiles` (extiende `auth.users`).
- `organization_members`: org, usuario, rol, empleado vinculado.
- `role_permissions`: matriz rol → permiso, en datos y no en código.
- `platform_admins`.
- `audit_logs`.

**Sucursales y recursos:**

- `branches`, cada una con su zona horaria.
- `resources`: mesa, sala, silla o equipo, con capacidad, zona y si es combinable.
- `business_hours`: ventanas por día. `close_min` puede pasar de 1440 cuando el horario cruza la medianoche.
- `blocked_times`: un `tstzrange` para la sucursal, un empleado o un recurso.

**Empleados:** `employees`, `employee_services`, `employee_schedules`, `employee_breaks`, `employee_attendance`.

**Clientes:**

- `customers` tiene `phone_norm` en E.164 y es único por `(org_id, phone_norm)`.
- `email_norm` está en minúsculas.
- `merged_into` sirve para fusionar duplicados sin perder historial.
- `customer_notes`.

**Servicios:**

- `service_categories`.
- `services`: precio, `duration_min`, `buffer_min`, `mode` (`staff` | `capacity`), personas mínimas y máximas, reglas.
- `service_resources`: qué tipo o zona de recurso necesita el servicio.

**Reservaciones:**

- `reservations`: `starts_at`, `ends_at`, `blocks_until = ends_at + buffer`, personas, precio congelado, estado, origen, folio.
- `reservation_items`: varios servicios en una cita (segunda entrega).
- `reservation_resources`: un `tstzrange` por recurso.
- `reservation_status_history`.
- `waiting_list`.

**Notificaciones y bitácoras:** `notifications` (outbox), `notification_templates`, `notification_logs`, `activity_logs`.

La garantía contra el doble agendado es una **restricción de exclusión** (extensión `btree_gist`):

```sql
-- the same employee can't hold two live bookings whose ranges overlap
alter table reservations add constraint reservations_no_overlap_staff
  exclude using gist (employee_id with =, tstzrange(starts_at, blocks_until, '[)') with &&)
  where (employee_id is not null and status in ('pending','confirmed','checked_in','in_service'));

-- the same table/room can't be assigned twice in overlapping ranges
alter table reservation_resources add constraint rr_no_overlap
  exclude using gist (resource_id with =, during with &&) where (active);
```

Esto no depende de que el código "se acuerde" de revisar. Aunque dos solicitudes lleguen en el mismo milisegundo, PostgreSQL rechaza la segunda con `23P01 exclusion_violation`.

## 3. Motor de disponibilidad

**Entrada:**

- el día pedido;
- la zona horaria de la sucursal;
- el servicio: duración, *buffer* y modo;
- el número de personas;
- el empleado elegido o "cualquiera";
- los horarios del negocio;
- los horarios y descansos de cada empleado;
- los bloqueos;
- los recursos;
- las reservaciones vivas;
- la hora actual.

**Salida:** la lista de horarios. Cada horario lleva su inicio, su fin y qué empleados o mesas lo pueden atender.

**Algoritmo:**

1. **Jornada.** Se toman las ventanas de `business_hours` del día de la semana, en minutos desde la medianoche local del día pedido. Una ventana de 18:00 a 02:00 es `[1080, 1560)`: pertenece a la jornada del día en que abre.
   - La rejilla de horarios recorre solo las ventanas que abren ese día. La cita de la 1:00 del sábado se ofrece dentro de la jornada del viernes (minuto 1500), así que el sábado no la ofrece otra vez.
   - Para validar si un instante cae en horario, sí se revisa también la cola de la jornada anterior: lo que pasa de 1440 ayer es `[0, cola)` hoy.
2. **Candidatos.**
   - Modo `staff`: los empleados activos que ofrecen el servicio (o solo el elegido). Su disponibilidad es la intersección de la jornada del negocio con su horario, menos sus descansos y bloqueos.
   - Modo `capacity`: los recursos activos con capacidad ≥ personas, ordenados de menor a mayor capacidad. La regla es "la mesa más chica donde quepan", para no sentar a 2 en una mesa de 8. Con `max_waste` se limita el desperdicio.
3. **Ocupado.** Por cada candidato se arma la lista de intervalos ocupados: reservaciones vivas `[starts_at, blocks_until)` convertidas a minutos locales del día, más los bloqueos.
4. **Rejilla.** Se recorren inicios cada `slot_step` minutos (15 por defecto) dentro de cada ventana. Un inicio `t` sirve para un candidato si se cumplen tres condiciones:
   - el intervalo de servicio `[t, t + duración)` cabe completo en una ventana libre;
   - el intervalo de bloqueo `[t, t + duración + buffer)` no choca con nada ocupado;
   - el *buffer* puede caer después del cierre, porque es limpieza y no atención.
5. **Reglas.**
   - Se descarta lo que empiece antes de `ahora + anticipación mínima` o después de `hoy + días máximos`.
   - Los horarios ya pasados del día de hoy no se ofrecen.
6. **Asignación.**
   - Si el cliente elige "cualquiera", se asigna el empleado con menos minutos reservados ese día, y el nombre del empleado se usa solo como desempate estable.
   - En mesas se asigna la más chica que esté libre.

Los minutos locales se convierten a instantes UTC con la zona IANA de la sucursal (`zonedToUtc`). En la base todo se guarda como `timestamptz`, y la conversión se hace en un solo lugar.

México quitó el horario de verano en 2022, salvo la franja fronteriza (Tijuana, Juárez, Matamoros…). Las pruebas incluyen `America/Tijuana` en el día del cambio de horario.

**El motor sugiere y la base de datos decide.** El motor corre en el servidor para pintar los horarios y vuelve a correr dentro de la función `create_public_reservation` antes de insertar. Aun así, la última palabra la tiene la restricción de exclusión.

## 4. Aislamiento multiempresa

1. **RLS en todas las tablas de negocio.** Las políticas usan funciones `security definer` con `search_path` fijo:

   ```sql
   create function gb.is_member(o uuid) returns boolean ...
     -- exists (select 1 from organization_members where org_id = o and user_id = auth.uid() and status = 'active')
   create function gb.can(o uuid, perm text) returns boolean ...
     -- member + role_permissions(role, perm)
   ```

   - La lectura de una tabla usa `using (gb.can(org_id, 'reservations.read'))`.
   - La escritura usa `with check (gb.can(org_id, 'reservations.write'))`.
   - El rol `employee` tiene una política más estrecha: solo ve las reservaciones con `employee_id = gb.my_employee(org_id)`.
2. **El público no toca tablas.**
   - El rol `anon` no tiene ninguna política de lectura sobre `customers`, `reservations` ni `employees`.
   - La página pública consume la vista `public_catalog` (servicios activos, nombre y foto de empleados, horarios) y dos funciones `security definer`: `public_availability(slug, …)` y `create_public_reservation(slug, …)`.
   - Esas funciones resuelven `slug → org_id` adentro y nunca reciben un `org_id` del navegador.
3. **Organización activa.**
   - El panel guarda en una cookie la organización que eligió el usuario. Es solo una preferencia.
   - Cada consulta pasa por RLS, que exige membresía, y cada *server action* verifica `gb.can(org_id, perm)` antes de actuar.
   - Si alguien cambia la cookie a un `org_id` ajeno, ve cero filas y sus escrituras fallan.
4. **Llaves compuestas** (§2): impiden mezclar entidades de dos negocios incluso desde el rol `service_role`.
5. **El backend nunca usa `service_role` para peticiones de usuarios.** Ese rol solo lo usan los *workers* (notificaciones, cron, webhooks) y cada uno filtra por `org_id` explícito.

## 5. Respuestas a las 33 preguntas

### Arquitectura

**1. Arquitectura SaaS multiempresa con Next.js y Supabase.**

- Es una sola base de datos con un esquema compartido, y cada fila lleva `org_id`.
- La separación la hace RLS, más las llaves compuestas. Un esquema o una base por cliente se descarta en esta etapa: multiplica las migraciones y el costo, y RLS da el mismo aislamiento verificable.
- Next.js usa Server Components para leer, con el cliente de Supabase atado a la sesión del usuario: su JWT activa RLS.
- Las escrituras van por *server actions* que llaman funciones RPC.
- Los *workers* (notificaciones, expiración de reservas pendientes, webhooks de pago) son Edge Functions o `pg_cron`.

**2. Separar el sitio comercial, las páginas públicas y la app.** Son grupos de rutas con layouts, estilos y estrategias de datos distintos (§1). Lo que comparten se limita a:

- `motor.ts`;
- los esquemas Zod;
- los componentes base sin estilo de marca.

El panel y `platform-admin` usan verificaciones distintas y no se importan entre sí.

**3. Módulos para distintos giros.** No hay una app por giro: hay **dos modos de disponibilidad** (`staff` y `capacity`) y **plantillas de giro**.

- Una plantilla es un JSON que, al crear la organización, siembra:
  - las categorías;
  - los servicios de ejemplo;
  - el modo;
  - los estados habilitados;
  - las palabras de la interfaz ("barbero" o "especialista", "mesa" o "sala").
- El restaurante activa además el módulo de mesas y zonas, que es un recurso con capacidad, y no un empleado.
- Los módulos opcionales (asistencia de empleados, lista de espera, sucursales) se encienden por bandera en `organization_settings` y por plan.

**4. Identificar el negocio por ruta o por subdominio.**

- El MVP usa la ruta `/b/[slug]`.
- Los subdominios se resuelven en `middleware.ts` leyendo `host` y reescribiendo a la misma ruta, así que no se duplica código.
- Los dominios propios se resuelven con la tabla `custom_domains` y con la verificación de Vercel.
- El slug se resuelve en el servidor. Si cambia, queda un registro en `org_slug_history` para redirigir con 301.

### Motor de reservaciones

**5. Cálculo de la disponibilidad.** Es el algoritmo de §3: ventanas del negocio ∩ horario del empleado − descansos − bloqueos − reservaciones vivas, recorrido en una rejilla de `slot_step` minutos con la duración completa del servicio.

**6. Evitar reservaciones simultáneas incompatibles.**

- La restricción de exclusión de §2, dentro de la función `create_public_reservation`.
- La función vuelve a validar las reglas (anticipación, horario, límite del plan) e inserta.
- Si la exclusión salta, devuelve un error tipado `slot_taken` y la interfaz ofrece los horarios más cercanos.
- No hacen falta bloqueos de fila ni `serializable`: la restricción es atómica.

**7. Servicios de distinta duración.**

- La duración vive en el servicio y se copia a la reservación (`starts_at`/`ends_at`). Así, cambiar la duración mañana no reescribe las citas de hoy.
- El motor exige que el intervalo completo quepa, no solo el inicio. Un servicio de 75 minutos no se ofrece a las 19:00 si se cierra a las 20:00.

**8. Tiempo de preparación o descanso entre servicios.**

- `buffer_min` por servicio se guarda como `blocks_until = ends_at + buffer`, y la exclusión usa ese límite.
- Los descansos del empleado viven en `employee_breaks` (recurrentes) y en `blocked_times` (eventuales).

**9. Horarios que cruzan la medianoche.**

- `close_min > 1440` dentro de la jornada que abre.
- El motor proyecta la cola sobre la mañana siguiente (§3), y las reservaciones son instantes UTC, así que no hay ambigüedad.
- El calendario agrupa por "jornada", no por fecha civil. Una cita a la 1:00 del sábado aparece en la jornada del viernes, que es como la vive el negocio.

**10. Zonas horarias.**

- Cada sucursal tiene una zona IANA y en la base se guarda `timestamptz`.
- La conversión de hora local a UTC pasa por una sola función, con dos pasadas para el cambio de horario.
- La interfaz muestra la hora en la zona del negocio, no en la del visitante, porque la cita es en el negocio. Si el visitante está en otra zona, se le avisa.

**11. Reservaciones pendientes de confirmación.**

- Si el negocio activa la confirmación manual, la reservación nace como `pending` con `hold_expires_at`, por ejemplo a 2 horas.
- Mientras está pendiente bloquea el horario, porque cuenta en la exclusión.
- `pg_cron` pasa a `expired` las que vencen y deja historial.
- El negocio confirma o rechaza desde el panel, y cada transición queda en `reservation_status_history`.

### Multiempresa

**12. Garantizar el aislamiento.** Se usan cuatro capas:

- RLS por membresía;
- llaves compuestas `(org_id, id)`;
- funciones públicas que resuelven el slug adentro;
- pruebas automáticas de aislamiento en cada migración (P29).

**13. Diseño de las políticas RLS.** Son funciones auxiliares `security definer` (`gb.is_member`, `gb.can`, `gb.my_employee`) e índices en `organization_members(user_id, org_id)`. Hay una política por operación, nunca `for all`, para que leer y escribir puedan pedir permisos distintos. El archivo es `002_rls.sql`.

**14. Usuarios en varias organizaciones.**

- `organization_members` es de muchos a muchos y tiene un rol por organización.
- El selector de organización del panel solo lista las membresías activas.
- Cambiar de organización cambia la cookie de preferencia, no el JWT, y RLS valida cada fila.

**15. Sucursales y recursos compartidos.**

- `branches` dentro de la organización. Los empleados y recursos tienen `branch_id`.
- Un empleado puede atender en dos sucursales con horarios distintos, cada uno con su `branch_id`.
- La exclusión por empleado es global, así que no puede estar en las dos a la vez.
- Los recursos compartidos (una sala de capacitación) se reservan por `reservation_resources`, igual que las mesas.

### Operación

**16. Agendas individuales.**

- La vista "por empleado" del calendario filtra por `employee_id`.
- El rol `employee` solo puede leer sus propias reservaciones, por RLS y no solo en la interfaz.

**17. Asistencia.**

- Es una máquina de estados con transiciones permitidas:
  - `pending → confirmed → checked_in → in_service → completed`;
  - `cancelled` y `no_show` desde los estados vivos.
- Cada transición guarda quién la hizo y a qué hora. `checked_in_at` permite medir la puntualidad.
- Los clientes sin cita se registran como reservación con `source = 'walk_in'` que empieza "ahora". Pasa por el mismo motor, así que no se puede encimar a otra cita.
- La asistencia de empleados (entrada y salida) es otra tabla y no se mezcla.

**18. Listas de espera.**

- Cada entrada de `waiting_list` guarda servicio, día, rango de horas aceptable y contacto.
- Cuando una cancelación libera un horario, un *trigger* encola el evento. El *worker* busca la primera entrada compatible y le manda una oferta que retiene el horario 15 minutos, con una reservación `pending` y `source = 'waitlist'`.

**19. Cambios y cancelaciones.**

- Nada se sobrescribe sin rastro.
- Los estados van a `reservation_status_history`.
- Los cambios de hora, empleado o mesa van a `audit_logs` con `before`/`after` en JSON.
- Cancelar es un cambio de estado con motivo, no un `delete`.

**20. Clientes duplicados.**

- Los teléfonos se normalizan a E.164 y la unicidad es `(org_id, phone_norm)`. Reservar con un teléfono existente reutiliza al cliente.
- Para los casos dudosos (mismo nombre con otro teléfono), `pg_trgm` sugiere posibles duplicados y el negocio decide.
- `merge_customers(a, b)` mueve las reservaciones y notas a `a`, marca `b.merged_into` y deja auditoría.

### SaaS

**21. Planes y límites de uso.**

- Los límites son datos en `subscription_plans` y se editan desde `platform-admin`, no en código.
- Se validan en la base de datos:
  - un *trigger* en `employees` cuenta los empleados activos;
  - `create_public_reservation` revisa `usage_records` del mes en la zona del negocio.
- El panel solo los muestra.
- Al llegar al límite de reservaciones del Starter, la página pública no falla en silencio: dice que la agenda en línea está llena y muestra el teléfono.

**22. Control de suscripciones.**

- Los estados son `trialing`, `active`, `past_due`, `canceled` y `paused`.
- Solo cambian por webhook del proveedor o por `platform-admin`, nunca desde el navegador.
- Una función `gb.org_can_operate(o)` combina el estado con la fecha de gracia y la usan las funciones públicas.

**23. Pagos recurrentes con un proveedor externo.**

- Stripe Billing, que cobra en MXN con tarjeta y tiene OXXO para el pago anual, o Mercado Pago como alternativa.
- El proveedor es la fuente de verdad del cobro.
- Los webhooks se guardan en `payment_events` con el `event_id` del proveedor como llave única, para procesarlos una sola vez y en orden.
- Nunca se guardan datos de tarjeta.

**24. Que una suscripción vencida no pierda datos.**

- El vencimiento solo cambia lo que se puede hacer, no lo que existe:
  1. `past_due`: 7 días de gracia con todo funcionando y avisos.
  2. Después, el panel pasa a solo lectura y la página pública muestra "reservaciones en línea pausadas".
  3. Las citas ya agendadas se respetan.
- Se puede exportar todo.
- El borrado definitivo solo ocurre si el dueño lo pide y después de 90 días, conservando lo que la ley fiscal exija.

### Seguridad y confiabilidad

**25. Proteger los formularios públicos.**

- Validación Zod en el servidor, con longitudes máximas y teléfono E.164.
- Captcha invisible (Cloudflare Turnstile) verificado en el servidor.
- Un campo trampa (*honeypot*).
- Máximo de reservaciones pendientes por teléfono y negocio.
- La función pública solo acepta ids que pertenezcan al slug.

**26. Límites contra solicitudes abusivas.**

- Ventana deslizante por IP + slug y por teléfono, en Upstash Redis o en una tabla `rate_limits` con `pg_cron` de limpieza.
- Por ejemplo, 10 consultas de disponibilidad por minuto y 3 reservaciones por hora por teléfono.
- Al pasar el límite se responde 429 con `Retry-After`. La página lo explica en lugar de fallar.

**27. Notificaciones fallidas.**

- Patrón *outbox*: la notificación se inserta en la misma transacción que la reservación, así que si la reserva existe, el aviso existe.
- Un *worker* la toma con `for update skip locked` y la manda con una llave de idempotencia `notification_id + canal`. Si se reintenta, el proveedor no duplica el mensaje.
- Los estados son `pending → sending → sent | failed`, con reintentos con espera exponencial (1, 5 y 30 minutos) y un máximo de intentos.
- **"Enviada" no es "entregada"**: la entrega se marca solo con el webhook del proveedor, por ejemplo con el estado de WhatsApp.

**28. Registrar eventos importantes.** Se usan dos bitácoras:

- `audit_logs`, para cambios de configuración, permisos, precios, plan y cancelaciones. Es inmutable: solo `insert`, y RLS no permite `update` ni `delete`.
- `activity_logs`, para la operación diaria.

Cada registro lleva `org_id`, actor, acción, entidad y antes/después.

**29. Pruebas para verificar el aislamiento.**

El archivo `supabase/ghostbooking/tests/aislamiento.sql` usa pgTAP. Crea dos negocios con un usuario cada uno y, como el usuario de A, verifica que:

- `select` en cada tabla del negocio B devuelve 0 filas;
- `insert` con `org_id` de B falla;
- `update`/`delete` sobre filas de B afectan 0 filas;
- una reservación de A no puede referenciar el servicio de B, por la llave compuesta;
- la función pública con el slug de A no acepta el `service_id` de B;
- un `employee` no ve las citas de otro empleado.

Además hay una prueba de concurrencia: dos conexiones insertan el mismo horario y una recibe `23P01`. Todo esto corre en CI con `supabase test db`.

### Alcance

**30. MVP (primera entrega).**

- Sitio comercial.
- Página pública por negocio con tema configurable.
- Reservación en pasos, con confirmación y folio.
- Motor con modos `staff` y `capacity`.
- Panel con:
  - dashboard;
  - calendario (día, semana y por empleado);
  - lista de reservaciones con cambios de estado;
  - recepción y asistencia, con clientes sin cita;
  - clientes con detección de duplicados;
  - servicios;
  - empleados con horarios y descansos;
  - configuración del negocio y de la página.
- Roles y permisos.
- Límites del plan.
- Caso de estudio.

**31. Lo que se pospone.**

- Lista de espera.
- Reportes avanzados con filtros cruzados.
- Notificaciones externas reales (WhatsApp y correo).
- `platform-admin`.
- Cobro real.
- Subdominios y dominios propios.
- Varios servicios por cita.
- Asistencia de empleados.
- Sincronización con Google Calendar.
- App móvil y notificaciones push.

En el MVP las notificaciones son internas y quedan registradas con su estado.

**32. Riesgos técnicos.**

1. **Fugas entre negocios por una política RLS mal escrita.** Se mitiga con las pruebas de P29 en CI y las llaves compuestas.
2. **Zonas horarias y cruce de medianoche**, que dan errores silenciosos de una hora o de un día. Se mitiga con una sola función de conversión y pruebas con Tijuana.
3. **Rendimiento del motor** con muchos empleados y días. Es O(candidatos × rejilla) por día. Se calcula por día, no por mes, y el calendario mensual usa un resumen precalculado de "hay lugar / casi lleno / lleno".
4. **Spam en la página pública.** Captcha, límites y retención corta de pendientes.
5. **Dependencia del proveedor de WhatsApp** (plantillas aprobadas, costos). El outbox permite cambiar de canal sin tocar el núcleo.
6. **Complejidad de configuración** para el dueño. Las plantillas de giro y los valores por defecto razonables reducen el arranque a minutos.

**33. Orden óptimo de implementación.**

1. Esquema, RLS y pruebas de aislamiento.
2. Motor de disponibilidad con pruebas.
3. Función transaccional de reservación.
4. Página pública con reservación.
5. Panel: reservaciones, calendario y recepción.
6. Servicios, empleados y horarios.
7. Clientes.
8. Planes y límites.
9. Sitio comercial.
10. Notificaciones (outbox).
11. Lista de espera y reportes.
12. Cobro y `platform-admin`.

El sitio comercial va tarde a propósito: vende algo que ya existe.

## 6. Decisiones de la demo

- **Negocios de ejemplo:**

  | Negocio | Modo | Qué tiene |
  |---|---|---|
  | Black Crown Barber Club | `staff` | 3 barberos con servicios y precios de su propia demo |
  | Mariscos El Ancla | `capacity` | Mesas de 2, 4, 6 y 8 en salón y terraza |
  | Consultorio Dental Ríos | `staff` | Dos especialistas con descansos de comida |

- Los tres comparten la plataforma y ninguno puede ver los datos de otro.
- El historial de reservaciones se genera con semilla fija relativa a "hoy", así que la demo siempre tiene agenda.
- Lo que el visitante cambia se guarda solo en su navegador. "Restablecer demo" lo borra.
- Los usuarios de demo cubren los roles para poder probar los permisos: dueño, recepción, empleado y un usuario que pertenece a dos negocios.
