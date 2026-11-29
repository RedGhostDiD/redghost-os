/* Museo Casa Amado Nervo · textos del rediseño (ES / EN).
   Se carga después de data.js y home-data.js: añade claves nuevas y reemplaza microcopy anterior.
   Todos los datos históricos provienen de js/data.js y js/home-data.js; aquí solo hay textos de interfaz y composición. */
const LANGS = [{ code: "es", label: "ES", name: "Español", locale: "es-MX" }, { code: "en", label: "EN", name: "English", locale: "en-US" }];

Object.assign(TEXT.es, {
  metaTitle: "Museo Casa Amado Nervo · Una vida entre versos, Tepic, Nayarit",
  metaDesc: "Guía cultural independiente sobre la Casa Museo Amado Nervo, en Tepic, Nayarit: la casa natal del poeta, sus cuatro salas, su colección, su obra y la información para visitar.",
  langGroup: "Idioma", projectBadge: "Proyecto académico independiente",
  navMuseum: "El museo", navNervo: "Amado Nervo", navRooms: "Salas", navGallery: "Galería", navVideo: "Video", navVisit: "Tu visita", navContact: "Contacto", navCollection: "Colección",
  subHistory: "Historia de la casa", subServices: "Actividades y servicios", subBio: "Biografía y línea del tiempo", subWorks: "Obras", subCurious: "Datos curiosos",
  subPhotos: "Fotografías", subVideo: "Video del recorrido", subPlan: "Planear mi recorrido", subHours: "Horarios y costo", subHow: "Cómo llegar",
  subWrite: "Escribir al museo", subFacebook: "Facebook del museo", subCall: "Llamar por teléfono",
  idxMuseum: "La casa natal del poeta, sus datos esenciales y las actividades que acoge.",
  idxNervo: "Biografía, línea del tiempo, lugares, obras y curiosidades del escritor.",
  idxRooms: "Un recorrido esquemático por las cuatro salas y las etapas de su vida.",
  idxCollection: "Fotografías, manuscritos y mobiliario: lo documentado y lo observado.",
  idxGallery: "Un archivo fotográfico con visor ampliado.",
  idxVideo: "El museo en movimiento: el video del recorrido.",
  idxVisit: "Horarios, costo, mapa y un generador de recorridos temáticos.",
  idxContact: "Teléfono, correo y un mensaje listo para enviar.",
  idxSources: "De dónde sale cada dato y cómo leer las etiquetas.",
  tourTitle: "Recorrer el museo en video", tourSub: "Un breve recorrido en video por la Casa Museo Amado Nervo.",

  heroH1a: "Una vida entre versos.", heroH1b: "Una historia que permanece.",
  heroDesc: "Descubre la casa, la memoria y el legado de Amado Nervo en el corazón de Tepic.",
  ctaMuseum: "Explorar el museo", ctaNervo: "Conocer a Amado Nervo", heroTour: "Recorrer el museo en video", heroScroll: "Desplázate",
  heroCaption: "Amado Nervo, hacia 1900. Reproducción exhibida en el museo.",

  introEyebrow: "El museo", introTitle: "Hay lugares que conservan más que recuerdos.",
  introP1: "En el centro de Tepic se encuentra la casa donde nació Amado Nervo el 27 de agosto de 1870. Hoy es la Casa Museo que lleva su nombre: un espacio dedicado a la memoria histórica y literaria de uno de los escritores nayaritas más reconocidos.",
  introP2: "A través de cuatro salas, fotografías, manuscritos y mobiliario, el recorrido sigue su vida desde la infancia hasta su muerte en Montevideo, en 1919.",
  introLink: "Leer la historia de la casa",
  stat1T: "Nace Amado Nervo en Tepic, el 27 de agosto.", stat2T: "Se funda la Casa Museo, cien años después, el mismo día.", stat3T: "Salas que siguen las etapas de su vida.",
  capTepic: "Tepic a finales del siglo XIX o principios del XX (fecha por confirmar). Fotografía exhibida en el museo.",
  altVitrina: "Dos vitrinas de acrílico con libros antiguos y, debajo, un panel rojo con texto museográfico.",
  altMonument: "Escultura dorada del poeta sobre una base de piedra con una placa conmemorativa, bajo un cielo con nubes.",

  altHall: "Pasillo con piso de madera, tragaluz y pinturas enmarcadas a ambos lados.", capHall: "Pasillo de exposición con obras en los muros. Ubicación dentro del museo por confirmar.",
  colIntroHome: "El registro del museo menciona fotografías, manuscritos y mobiliario original de la sala entre los objetos de su colección.",
  persEyebrow: "El personaje", persTitle: "El hombre detrás de los versos.",
  persName: "Nombre completo", persBorn: "Nace", persDied: "Muere",
  persBornV: "27 de agosto de 1870 · Tepic, Nayarit", persDiedV: "24 de mayo de 1919 · Montevideo, Uruguay",
  persIntro: "Poeta, narrador, cronista y diplomático. Su obra se relaciona con el modernismo hispanoamericano.",
  persPath: "Trayectoria literaria", persModern: "Modernismo hispanoamericano",
  persModernV: "Las fuentes consultadas relacionan su obra con esta corriente literaria.",
  ctaBio: "Leer su biografía completa", ctaWorks: "Explorar su obra literaria",

  roomsHomeEyebrow: "Las salas", roomsHomeTitle: "Cuatro capítulos de una vida.",
  roomsHomeIntro: "Cada sala sigue una etapa de su vida, como los capítulos de un libro.",
  roomLabel: "Sala", roomLink: "Explorar la sala", roomsAll: "Explorar las cuatro salas",
  edNote: "Recurso editorial · no es una fotografía del museo",
  edPlaces2: "Jacona · Zamora · Mazatlán", edPlaces4: "España · Argentina · Uruguay",
  roomT1: "Los primeros años del poeta, hasta los 13 años de edad.",
  roomT2: "Jacona, Zamora, el regreso a Tepic, los primeros pasos literarios y Mazatlán.",
  roomT3: "La astronomía, México, la primera estancia en Europa, Rubén Darío y Ana Cecilia Daillez.",
  roomT4: "España, la pérdida de su madre y su pareja, La amada inmóvil y la diplomacia en Argentina y Uruguay.",
  capRoom1: "Panel sobre la infancia del poeta. Fotografía aportada por el proyecto.", capRoom3: "«El sueño anhelado: París». Panel museográfico. Fotografía aportada por el proyecto.",

  colTitle: "Los objetos también cuentan historias.",
  colRegTitle: "En el registro del museo", colObsTitle: "Observado en las fotografías del proyecto",
  colNote: "Lo observado en fotografías no equivale a un inventario ni confirma qué piezas siguen en exhibición.",
  collectionEyebrow: "Memoria material", ctaCollection: "Explorar la colección",
  capVitrina: "Vitrina con ediciones antiguas y el texto «En busca de la serenidad». Fotografía aportada por el proyecto.",

  worksEyebrow: "Obra literaria", worksTitle: "Una obra para leer despacio",
  worksIntro: "Recorre su obra por orden cronológico. Los libros con ficha propia permiten leer un fragmento de sus versos.",
  worksBook: "Libro con ficha", workRead: "Ver ficha y fragmento", worksNoPage: "Sin ficha por ahora",
  worksNote: "Selección de obras; los años y géneros se muestran solo cuando las fuentes consultadas los respaldan.",
  openWork: "Leer un fragmento de", worksSoon: "Sin ficha",

  versesEyebrow: "Fragmentos", versesTitle: "Una pausa entre versos.",
  versesNext: "Descubrir otro fragmento", versesRead: "Ver la ficha de la obra", versesFrom: "Amado Nervo, de", versesCount: "de",
  versesNote: "Fragmentos breves de obras en dominio público, cotejados con ediciones digitales.",

  galEyebrow: "Archivo", galTitle: "Un archivo fotográfico.", galIntro: "Fotografías aportadas por el equipo del proyecto: paneles, reproducciones y vistas relacionadas con el museo y con Tepic.",
  ctaGallery: "Entrar al archivo fotográfico", galleryNote: "Las autorías y los permisos de uso de las fotografías están por confirmar.",
  credit: "Crédito", creditText: "Aportada por el equipo del proyecto · autoría por confirmar",
  lbClose: "Cerrar visor", lbPrev: "Imagen anterior", lbNext: "Imagen siguiente", lbOf: "de", lbOpen: "Ampliar imagen", lbDialog: "Visor de imágenes",

  invEyebrow: "Visítanos", invTitle: "La historia también se puede recorrer.",
  invText: "Zacatecas 284 Norte, en el centro de Tepic. Antes de ir, confirma horarios y costo: provienen de un registro público que puede haber cambiado.",
  ctaFind: "Encontrar el museo", ctaVisitInfo: "Información para visitantes", capMonument: "Monumento a Amado Nervo en Tepic, con placa del CXXV aniversario de su natalicio.",
  locBtn: "Cómo llegar", quickEyebrow: "Visítanos",
  locTitle: "Ubicación", phoneTitle: "Teléfono", mailTitle: "Correo", fbTitle: "Facebook", locCity: "Tepic, Nayarit",

  tlEyebrow: "Cronología", tlTitle: "Una vida en fechas.", tlIntro: "Selecciona un año para leer qué ocurrió y de qué fuente proviene.",
  tlPrev: "Año anterior", tlNext: "Año siguiente", tlRail: "Años de la línea del tiempo",
  jEyebrow: "Trayectoria", jTitle: "Los lugares de su vida.", jIntro: "Seis etapas, de Tepic a Montevideo, tal como las cuenta el recorrido del museo.",
  jRoom: "Se cuenta en la sala", persQuoteSrc: "Verso final de «En paz», de Elevación.",
  curiositiesTitle: "Datos curiosos", curiositiesEyebrow: "Para saber más",
  quoteNote: "Verso final del poema «En paz». Se recomienda verificar la edición consultada.",

  museumEyebrow: "Patrimonio cultural de Tepic", museumTitle: "La casa donde nació el poeta.", museumFactsTitle: "Datos del museo",
  actEyebrow: "Actividades y servicios", actTitle: "Un espacio para aprender y reunirse.", servicesIntro: "El museo también funciona como un espacio de aprendizaje y encuentro cultural mediante actividades para distintos públicos. Los servicios provienen del registro público; confirma su disponibilidad con el museo.",

  nervoEyebrow: "Escritor nayarita", nervoTitle: "Amado Nervo",
  roomsEyebrow: "Recorrido esquemático", roomsTitle: "Cuatro salas para conocer una vida.",
  roomsIntro: "Según el Sistema de Información Cultural de la Secretaría de Cultura, las salas siguen distintas etapas de la vida de Amado Nervo. Selecciona una para ver su descripción y contexto.",
  roomsNote: "Este esquema es una guía editorial, no un plano del museo. La descripción de las salas se basa en el registro público; la disposición o el contenido exhibido puede cambiar, así que consulta al personal durante tu visita.",
  schemaLabel: "Esquema del recorrido (no es un plano)", roomContext: "Contexto", roomTimeline: "Ver su etapa en la línea del tiempo", roomPlan: "Crear un recorrido con este tema",
  roomPick: "Elige una sala",

  collectionTitle: "Objetos que cuentan historias.", collectionIntro: "El registro del museo menciona fotografías, manuscritos y mobiliario original de la sala entre los objetos de su colección. Esta página distingue lo que dice el registro de lo que se observa en las fotografías del proyecto.",
  collectionKinds: "Cómo leer esta sección",
  kindReg: "Registro institucional", kindObs: "Observado en fotografías",
  kindRegText: "Objeto o conjunto mencionado en el registro público del museo.", kindObsText: "Elemento visible en una fotografía aportada por el equipo; no equivale a un inventario.",
  collectionObsTitle: "Lo que muestran las fotografías del proyecto",
  obs3D: "Un panel titulado «El sueño anhelado: París» reúne una fotografía de gran formato y piezas enmarcadas cuyo contenido no se puede identificar con certeza en la imagen.",

  galleryEyebrow: "Archivo fotográfico", galleryTitle: "Fotografías del museo y de Tepic.",
  videoMissing: "El video del recorrido aún no está disponible.", videoUnsupported: "Tu navegador no puede reproducir este video.",

  visitEyebrow: "Organiza tu recorrido", visitTitle: "Planea tu visita.",
  agendaEyebrow: "Horarios", agendaTitle: "Horarios y costo.", agendaIntro: "El horario corresponde al registro público del Sistema de Información Cultural; confirma por teléfono antes de ir.",
  agendaCostTitle: "Entrada", agendaGuidedTitle: "Visitas guiadas y grupos", agendaEventsTitle: "Actividades",
  closesAt: "cierra a las", opensAt: "abre a las", opensTomorrow: "abre mañana a las", opensDay: "abre el", at: "a las",
  closedNow: "Cerrado ahora", openNow: "Abierto ahora", closedToday: "Hoy el museo está cerrado", today: "Hoy", closedDay: "Cerrado",
  llegarEyebrow: "Cómo llegar", llegarTitle: "Encontrar el museo.", infoTitle: "Información para visitantes", infoEyebrow: "Antes de llegar",
  infoIntro: "Los siguientes datos provienen del registro público del Sistema de Información Cultural. Como pueden cambiar, confírmalos antes de acudir.",
  mapButton: "Abrir el mapa en Google Maps", mapHelp: "Se abre en una pestaña nueva.",
  routeIntro: "Sugerencia temática generada a partir de la información de este sitio.",
  generateButton: "Crear mi recorrido",

  contactEyebrow: "Contacto", contactTitle: "Escribe o llama al museo.",
  contactIntro: "Resuelven dudas sobre horarios, visitas guiadas y grupos escolares. El mensaje se abre en tu aplicación de correo, listo para enviar.",
  fSend: "Preparar mi correo", contactChannels: "Otras vías", fbBtn: "Abrir la página de Facebook", phoneBtn: "Llamar ahora", mailBtn: "Escribir un correo",
  socialPending: "Solo se enlaza el perfil de Facebook del museo. Otros perfiles oficiales no se muestran hasta confirmarlos.",
  sourcesEyebrow: "Procedencia de la información", sourcesTitle2: "De dónde sale cada dato.",

  /* Cierre de cada página */
  clMuseoH: "Después de la casa, el recorrido.", clMuseoB: "Explorar las cuatro salas",
  clNervoH: "Su vida está contada en cuatro salas.", clNervoB: "Recorrer las salas del museo",
  clSalasH: "Cada sala guarda objetos por mirar de cerca.", clSalasB: "Explorar la colección",
  clColH: "Las piezas también se miran en fotografías.", clColB: "Entrar al archivo fotográfico",
  clGalH: "Ahora, el museo en movimiento.", clGalB: "Recorrer el museo en video",
  clVideoH: "¿Te quedaste con ganas de verlo en persona?", clVideoB: "Planear mi visita",
  clVisitH: "¿Queda alguna duda antes de ir?", clVisitB: "Escribir al museo",
  clContactH: "¿Quieres saber de dónde viene cada dato?", clContactB: "Consultar las fuentes",
  clSourcesH: "Gracias por recorrer esta guía.", clSourcesB: "Volver al inicio",
  nextUp: "Siguiente parada",

  footAbout: "Guía cultural digital y bilingüe sobre la casa natal de Amado Nervo, en Tepic, Nayarit.",
  footNav: "Explorar", footVisit: "Visita", footInst: "Información del proyecto",
  footHours: "Mar–sáb 10:00–17:00 · Dom 10:00–14:00 (por confirmar)",
  footIndep: "Proyecto académico independiente. No es el sitio oficial del museo ni está afiliado a INBAL, CECAN ni a ninguna dependencia.",
  footDev: "Diseño y desarrollo: proyecto educativo (equipo por confirmar).",
  backTop: "Volver al inicio de la página", footSocialFb: "Facebook del museo",
  noscript: "Este sitio necesita JavaScript para mostrar su contenido. Actívalo o visita la página de Facebook del museo.",
  legalMetaTitle: "Créditos y aviso legal · Museo Casa Amado Nervo (guía independiente)"
});

Object.assign(TEXT.en, {
  metaTitle: "Amado Nervo House Museum · A life in verse, Tepic, Nayarit",
  metaDesc: "Independent cultural guide to the Amado Nervo House Museum in Tepic, Nayarit: the poet's birth house, its four rooms, its collection, his work and visitor information.",
  langGroup: "Language", projectBadge: "Independent academic project",
  navMuseum: "The museum", navNervo: "Amado Nervo", navRooms: "Rooms", navGallery: "Gallery", navVideo: "Video", navVisit: "Your visit", navContact: "Contact", navCollection: "Collection",
  subHistory: "History of the house", subServices: "Activities and services", subBio: "Biography and timeline", subWorks: "Works", subCurious: "Curiosities",
  subPhotos: "Photographs", subVideo: "Tour video", subPlan: "Plan my route", subHours: "Hours and admission", subHow: "How to get here",
  subWrite: "Write to the museum", subFacebook: "Museum Facebook", subCall: "Call by phone",
  idxMuseum: "The poet's birth house, its essential facts and the activities it hosts.",
  idxNervo: "Biography, timeline, places, works and curiosities about the writer.",
  idxRooms: "A schematic walk through the four rooms and the stages of his life.",
  idxCollection: "Photographs, manuscripts and furniture: what is documented and what is observed.",
  idxGallery: "A photographic archive with an enlarged viewer.",
  idxVideo: "The museum in motion: the tour video.",
  idxVisit: "Hours, admission, map and a thematic route planner.",
  idxContact: "Phone, email and a message ready to send.",
  idxSources: "Where each fact comes from and how to read the labels.",
  tourTitle: "Tour the museum on video", tourSub: "A short video tour of the Amado Nervo House Museum.",

  heroH1a: "A life in verse.", heroH1b: "A story that endures.",
  heroDesc: "Discover the house, the memory and the legacy of Amado Nervo in the heart of Tepic.",
  ctaMuseum: "Explore the museum", ctaNervo: "Meet Amado Nervo", heroTour: "Tour the museum on video", heroScroll: "Scroll",
  heroCaption: "Amado Nervo, c. 1900. Reproduction displayed at the museum.",

  introEyebrow: "The museum", introTitle: "Some places keep more than memories.",
  introP1: "In downtown Tepic stands the house where Amado Nervo was born on August 27, 1870. Today it is the House Museum that bears his name: a space devoted to the historical and literary memory of one of Nayarit's best-known writers.",
  introP2: "Through four rooms, photographs, manuscripts and furniture, the tour follows his life from childhood to his death in Montevideo in 1919.",
  introLink: "Read the history of the house",
  stat1T: "Amado Nervo is born in Tepic on August 27.", stat2T: "The House Museum is founded a hundred years later, on the same day.", stat3T: "Rooms that follow the stages of his life.",
  capTepic: "Tepic in the late 19th or early 20th century (date to be confirmed). Photograph displayed at the museum.",
  altVitrina: "Two acrylic display cases with old books and a red museum text panel below.",
  altMonument: "Golden sculpture of the poet on a stone base with a commemorative plaque, under a cloudy sky.",

  altHall: "Hallway with a wooden floor, skylight and framed paintings on both sides.", capHall: "Exhibition hallway with works on the walls. Location within the museum to be confirmed.",
  colIntroHome: "The museum's listing mentions photographs, manuscripts and original living-room furniture among the objects in its collection.",
  persEyebrow: "The writer", persTitle: "The man behind the verses.",
  persName: "Full name", persBorn: "Born", persDied: "Died",
  persBornV: "August 27, 1870 · Tepic, Nayarit", persDiedV: "May 24, 1919 · Montevideo, Uruguay",
  persIntro: "Poet, writer, journalist and diplomat. His work is associated with Hispanic American modernism.",
  persPath: "Literary career", persModern: "Hispanic American modernism",
  persModernV: "The consulted sources associate his work with this literary movement.",
  ctaBio: "Read his full biography", ctaWorks: "Explore his literary work",

  roomsHomeEyebrow: "The rooms", roomsHomeTitle: "Four chapters of a life.",
  roomsHomeIntro: "Each room follows a stage of his life, like the chapters of a book.",
  roomLabel: "Room", roomLink: "Explore the room", roomsAll: "Explore all four rooms",
  edNote: "Editorial illustration · not a photograph of the museum",
  edPlaces2: "Jacona · Zamora · Mazatlán", edPlaces4: "Spain · Argentina · Uruguay",
  roomT1: "The poet's early years, up to the age of 13.",
  roomT2: "Jacona, Zamora, the return to Tepic, his first literary steps and Mazatlán.",
  roomT3: "Astronomy, Mexico City, his first stay in Europe, Rubén Darío and Ana Cecilia Daillez.",
  roomT4: "Spain, the loss of his mother and his partner, La amada inmóvil and diplomacy in Argentina and Uruguay.",
  capRoom1: "Panel on the poet's childhood. Photograph provided by the project.", capRoom3: "“El sueño anhelado: París”. Exhibition panel. Photograph provided by the project.",

  colTitle: "Objects tell stories too.",
  colRegTitle: "In the museum's listing", colObsTitle: "Observed in the project's photographs",
  colNote: "What is seen in photographs is not an inventory and does not confirm which pieces are still on display.",
  collectionEyebrow: "Material memory", ctaCollection: "Explore the collection",
  capVitrina: "Display case with early editions and the text “En busca de la serenidad”. Photograph provided by the project.",

  worksEyebrow: "Literary work", worksTitle: "Writing to read slowly",
  worksIntro: "Follow his work in chronological order. Books with their own page let you read an excerpt of his verse.",
  worksBook: "Book with its own page", workRead: "See page and excerpt", worksNoPage: "No page yet",
  worksNote: "A selection of works; dates and genres are shown only when supported by the consulted sources.",
  openWork: "Read an excerpt from", worksSoon: "No page",

  versesEyebrow: "Excerpts", versesTitle: "A pause between verses.",
  versesNext: "Discover another excerpt", versesRead: "See the work's page", versesFrom: "Amado Nervo, from", versesCount: "of",
  versesNote: "Short excerpts from public-domain works, checked against digital editions.",

  galEyebrow: "Archive", galTitle: "A photographic archive.", galIntro: "Photographs provided by the project team: panels, reproductions and views related to the museum and to Tepic.",
  ctaGallery: "Enter the photo archive", galleryNote: "Photographer credits and usage permissions are still to be confirmed.",
  credit: "Credit", creditText: "Provided by the project team · author to be confirmed",
  lbClose: "Close viewer", lbPrev: "Previous image", lbNext: "Next image", lbOf: "of", lbOpen: "Enlarge image", lbDialog: "Image viewer",

  invEyebrow: "Visit us", invTitle: "History can be walked through, too.",
  invText: "Zacatecas 284 Norte, in downtown Tepic. Before you go, confirm hours and admission: they come from a public listing that may have changed.",
  ctaFind: "Find the museum", ctaVisitInfo: "Visitor information", capMonument: "Monument to Amado Nervo in Tepic, with a plaque for the 125th anniversary of his birth.",
  locBtn: "Get directions", quickEyebrow: "Visit us",
  locTitle: "Location", phoneTitle: "Phone", mailTitle: "Email", fbTitle: "Facebook", locCity: "Tepic, Nayarit",

  tlEyebrow: "Chronology", tlTitle: "A life in dates.", tlIntro: "Select a year to read what happened and which source documents it.",
  tlPrev: "Previous year", tlNext: "Next year", tlRail: "Timeline years",
  jEyebrow: "Journey", jTitle: "The places of his life.", jIntro: "Six stages, from Tepic to Montevideo, as the museum's tour tells them.",
  jRoom: "Told in room", persQuoteSrc: "Final line of “En paz”, from Elevación.",
  curiositiesTitle: "Curiosities", curiositiesEyebrow: "To know more",
  quoteNote: "Final line of the poem “En paz”. Check the edition used.",

  museumEyebrow: "Cultural heritage of Tepic", museumTitle: "The house where the poet was born.", museumFactsTitle: "Museum facts",
  actEyebrow: "Activities and services", actTitle: "A place to learn and gather.", servicesIntro: "The museum is also a place for learning and cultural exchange through activities for different audiences. The services come from the public listing; confirm availability with the museum.",

  nervoEyebrow: "Writer from Nayarit", nervoTitle: "Amado Nervo",
  roomsEyebrow: "Schematic tour", roomsTitle: "Four rooms to know a life.",
  roomsIntro: "According to the Ministry of Culture's Cultural Information System, the rooms follow different stages of Amado Nervo's life. Select one to see its description and context.",
  roomsNote: "This diagram is an editorial guide, not a floor plan of the museum. Room descriptions are based on the public listing; layouts or displays may change, so ask the staff during your visit.",
  schemaLabel: "Tour diagram (not a floor plan)", roomContext: "Context", roomTimeline: "See this stage on the timeline", roomPlan: "Create a route on this theme",
  roomPick: "Choose a room",

  collectionTitle: "Objects that tell stories.", collectionIntro: "The museum's listing mentions photographs, manuscripts and original living-room furniture among the objects in its collection. This page separates what the listing says from what can be observed in the project's photographs.",
  collectionKinds: "How to read this section",
  kindReg: "Institutional record", kindObs: "Observed in photographs",
  kindRegText: "Object or group mentioned in the museum's public listing.", kindObsText: "Element visible in a photograph provided by the team; it is not an inventory.",
  collectionObsTitle: "What the project's photographs show",
  obs3D: "A panel titled “El sueño anhelado: París” brings together a large-format photograph and framed pieces whose content cannot be identified with certainty in the image.",

  galleryEyebrow: "Photo archive", galleryTitle: "Photographs of the museum and Tepic.",
  videoMissing: "The tour video is not available yet.", videoUnsupported: "Your browser cannot play this video.",

  visitEyebrow: "Organize your tour", visitTitle: "Plan your visit.",
  agendaEyebrow: "Hours", agendaTitle: "Hours and admission.", agendaIntro: "The schedule comes from the public Cultural Information System listing; please confirm by phone before you go.",
  agendaCostTitle: "Admission", agendaGuidedTitle: "Guided tours and groups", agendaEventsTitle: "Activities",
  closesAt: "closes at", opensAt: "opens at", opensTomorrow: "opens tomorrow at", opensDay: "opens on", at: "at",
  closedNow: "Closed now", openNow: "Open now", closedToday: "The museum is closed today", today: "Today", closedDay: "Closed",
  llegarEyebrow: "Getting here", llegarTitle: "Find the museum.", infoTitle: "Visitor information", infoEyebrow: "Before you arrive",
  infoIntro: "The following details come from the public Cultural Information System listing. Since they may change, confirm them before you go.",
  mapButton: "Open the map in Google Maps", mapHelp: "Opens in a new tab.",
  routeIntro: "Suggested thematic route generated from the information on this site.",
  generateButton: "Create my route",

  contactEyebrow: "Contact", contactTitle: "Write to or call the museum.",
  contactIntro: "They answer questions about hours, guided tours and school groups. The message opens in your email app, ready to send.",
  fSend: "Prepare my email", contactChannels: "Other ways to reach them", fbBtn: "Open the Facebook page", phoneBtn: "Call now", mailBtn: "Write an email",
  socialPending: "Only the museum's Facebook profile is linked. Other official profiles are not shown until confirmed.",
  sourcesEyebrow: "Where the information comes from", sourcesTitle2: "Where each fact comes from.",

  clMuseoH: "After the house, the tour.", clMuseoB: "Explore the four rooms",
  clNervoH: "His life is told in four rooms.", clNervoB: "Walk through the museum's rooms",
  clSalasH: "Each room keeps objects worth a closer look.", clSalasB: "Explore the collection",
  clColH: "The pieces can be seen in photographs, too.", clColB: "Enter the photo archive",
  clGalH: "Now, the museum in motion.", clGalB: "Tour the museum on video",
  clVideoH: "Want to see it in person?", clVideoB: "Plan my visit",
  clVisitH: "Any questions before you go?", clVisitB: "Write to the museum",
  clContactH: "Curious where each fact comes from?", clContactB: "See the sources",
  clSourcesH: "Thank you for exploring this guide.", clSourcesB: "Back to the start",
  nextUp: "Next stop",

  footAbout: "A bilingual digital cultural guide to the birth house of Amado Nervo, in Tepic, Nayarit.",
  footNav: "Explore", footVisit: "Visit", footInst: "About this project",
  footHours: "Tue–Sat 10:00 a.m.–5:00 p.m. · Sun 10:00 a.m.–2:00 p.m. (to be confirmed)",
  footIndep: "Independent academic project. It is not the museum's official website and is not affiliated with INBAL, CECAN or any government agency.",
  footDev: "Design and development: educational project (team to be confirmed).",
  backTop: "Back to the top of the page", footSocialFb: "Museum Facebook",
  noscript: "This site needs JavaScript to display its content. Please enable it or visit the museum's Facebook page.",
  legalMetaTitle: "Credits and legal notice · Amado Nervo House Museum (independent guide)"
});

/* Obras en orden cronológico. Año y género solo cuando las fuentes del proyecto los respaldan. */
const WORKS_INDEX = [
  { t: "El bachiller", year: "1895", slug: "el-bachiller", kindEs: "Novela corta", kindEn: "Short novel" },
  { t: "Perlas negras", year: "1898", slug: "perlas-negras", kindEs: "Poemario", kindEn: "Poetry collection" },
  { t: "Místicas", year: "1898", slug: "misticas", kindEs: "Poemario", kindEn: "Poetry collection" },
  { t: "El éxodo y las flores del camino", year: "1902", slug: "el-exodo-y-las-flores-del-camino" },
  { t: "Lira heroica", year: "1902", slug: "lira-heroica" },
  { t: "Los jardines interiores", year: "1905", slug: "los-jardines-interiores" },
  { t: "Serenidad", year: "1914", slug: "serenidad" },
  { t: "Elevación", year: "1917", slug: "elevacion" },
  { t: "La amada inmóvil", year: "Póstuma", yearEn: "Posthumous", slug: "la-amada-inmovil" }
];

/* Lugares de su vida: solo etapas que el museo y las fuentes del proyecto describen. */
const JOURNEY = [
  { place: "Tepic, Nayarit", year: "1870", room: "1",
    es: "Nace el 27 de agosto. Sus primeros años, hasta los 13 años de edad, se presentan en la sala 1.",
    en: "He is born on August 27. His early years, up to the age of 13, are shown in room 1." },
  { place: "Jacona y Zamora, Michoacán", year: "1883", room: "2",
    es: "Tras la muerte de su padre, la familia se traslada a Michoacán para continuar la educación de los hijos. Después regresa a Tepic y se inicia en las letras.",
    en: "After his father's death, the family moves to Michoacán so the children can continue their education. He later returns to Tepic and takes his first steps in literature." },
  { place: "Mazatlán", year: "1892", room: "2",
    es: "Vive en Mazatlán y colabora en El Correo de la Tarde, donde usó seudónimos como Román y El Duque Juan.",
    en: "He lives in Mazatlán and writes for El Correo de la Tarde, where he used pen names such as Román and El Duque Juan." },
  { place: "Ciudad de México", year: "", room: "3",
    es: "Reside en la Ciudad de México, convive con escritores y artistas de su época y colabora en periódicos y revistas literarias. En esta etapa también se muestra su afición por la astronomía.",
    en: "He lives in Mexico City, mixes with the writers and artists of his time and contributes to literary newspapers and magazines. This stage also shows his love of astronomy." },
  { place: "Europa y España", year: "1905", room: "3",
    es: "En su primera estancia en Europa conoce a Rubén Darío y a Ana Cecilia Daillez. En 1905 inicia su carrera diplomática y reside en Europa como representante de México. En España vive la pérdida de su madre y de su pareja, y escribe La amada inmóvil.",
    en: "During his first stay in Europe he meets Rubén Darío and Ana Cecilia Daillez. In 1905 he begins his diplomatic career and lives in Europe as a representative of Mexico. In Spain he suffers the loss of his mother and his partner, and writes La amada inmóvil." },
  { place: "Argentina y Uruguay", year: "1919", room: "4",
    es: "Es Ministro Plenipotenciario en Argentina y Uruguay. Muere en Montevideo el 24 de mayo de 1919.",
    en: "He serves as Minister Plenipotentiary to Argentina and Uruguay. He dies in Montevideo on May 24, 1919." }
];

Object.assign(TEXT.es, { navWorks: "Obras", idxWorks: "Los libros de Amado Nervo y fragmentos de sus versos.", clObrasH: "Sus versos nacen de una vida que se recorre en cuatro salas.", clObrasB: "Recorrer las salas del museo" });
Object.assign(TEXT.en, { navWorks: "Works", idxWorks: "Amado Nervo's books and excerpts from his verse.", clObrasH: "His verse comes from a life told in four rooms.", clObrasB: "Walk through the museum's rooms" });

Object.assign(TEXT.es, { exploreTitle: "Sigue explorando" });
Object.assign(TEXT.en, { exploreTitle: "Keep exploring" });

Object.assign(TEXT.es, { noPoem: "Esta ficha presenta la obra y su lugar en la trayectoria del poeta. Los fragmentos de versos se incluyen solo cuando han sido cotejados con una edición digital." });
Object.assign(TEXT.en, { noPoem: "This page presents the work and its place in the poet's career. Verse excerpts are included only when they have been checked against a digital edition." });
