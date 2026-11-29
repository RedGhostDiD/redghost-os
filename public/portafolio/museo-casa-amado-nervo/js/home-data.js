/* Museo Casa Amado Nervo · datos de la portada: menú, agenda, obras y contacto.
   Se carga después de data.js y antes de main.js. */
const CONTACT = {
  phoneDisplay: "311 217 2220",
  phoneHref: "tel:+523112172220",
  email: "museoamadonervo.cecan@nayarit.gob.mx",
  facebook: "https://www.facebook.com/MuseoAmadoNervoCECAN/",
  tz: "America/Mazatlan"
};

/* Horario semanal (0 = domingo). Mismos datos del registro del Sistema de Información Cultural. */
const SCHEDULE = [
  { day: 0, open: "10:00", close: "14:00" },
  { day: 1, open: null, close: null },
  { day: 2, open: "10:00", close: "17:00" },
  { day: 3, open: "10:00", close: "17:00" },
  { day: 4, open: "10:00", close: "17:00" },
  { day: 5, open: "10:00", close: "17:00" },
  { day: 6, open: "10:00", close: "17:00" }
];

/* Obras de Amado Nervo (carrusel y páginas de obra). Las portadas son tipográficas, no reproducen ediciones reales.
   Los versos son fragmentos de obras en dominio público, cotejados con ediciones digitales. */
const BOOKS = [
  { slug: "el-bachiller", year: "1895", t: "El bachiller", kindEs: "Novela corta", kindEn: "Short novel",
    es: "Una de sus primeras obras en prosa, publicada en 1895, cuando Amado Nervo comenzaba a darse a conocer en la vida literaria de México.",
    en: "One of his first works in prose, published in 1895, when Amado Nervo was beginning to make a name for himself in Mexico's literary life." },
  { slug: "perlas-negras", year: "1898", t: "Perlas negras", kindEs: "Poemario", kindEn: "Poetry collection",
    es: "Uno de sus primeros libros de poesía, publicado en 1898, en la etapa en que Nervo colaboraba en periódicos y revistas literarias de la capital.",
    en: "One of his first books of poetry, published in 1898, when Nervo was writing for newspapers and literary magazines in the capital." },
  { slug: "misticas", year: "1898", t: "Místicas", kindEs: "Poemario", kindEn: "Poetry collection",
    es: "Poemario publicado en 1898, el mismo año que Perlas negras, con versos de tono espiritual y religioso.",
    en: "A poetry collection published in 1898, the same year as Perlas negras, with verses of a spiritual and religious tone." },
  { slug: "el-exodo-y-las-flores-del-camino", year: "1902", t: "El éxodo y las flores del camino", kindEs: "Poemario", kindEn: "Poetry collection",
    es: "Libro de poemas publicado en 1902, cuando Nervo ya se había consolidado como una de las voces del modernismo mexicano.",
    en: "A book of poems published in 1902, when Nervo had become one of the voices of Mexican modernism." },
  { slug: "lira-heroica", year: "1902", t: "Lira heroica", kindEs: "Poemario", kindEn: "Poetry collection",
    es: "Poemario publicado en 1902, el mismo año que El éxodo y las flores del camino.",
    en: "A poetry collection published in 1902, the same year as El éxodo y las flores del camino." },
  { slug: "los-jardines-interiores", year: "1905", t: "Los jardines interiores", kindEs: "Poemario", kindEn: "Poetry collection",
    es: "Poesía de recogimiento y mirada interior, escrita al inicio de su vida diplomática. El libro se organiza en tres partes e incluye la serie «Damiana».",
    en: "Poetry of introspection and inner life, written at the start of his diplomatic career. The book is organized in three parts and includes the «Damiana» series.",
    poem: { title: "Mi verso",
      lines: ["Querría que mi verso, de guijarro,", "en gema se trocase y en joyero;", "que fuera entre mis manos como el barro", "en la mano genial del alfarero."],
      noteEs: "Primer poema de la primera parte del libro, después del prólogo en verso.", noteEn: "First poem of the book's first part, after the verse prologue." } },
  { slug: "serenidad", year: "1914", t: "Serenidad", kindEs: "Poemario", kindEn: "Poetry collection",
    es: "Uno de sus libros más conocidos; el título resume la búsqueda de paz interior que atraviesa su poesía madura.",
    en: "One of his best-known books; the title sums up the search for inner peace that runs through his mature poetry.",
    poem: { title: "Optimismo",
      lines: ["No sé si es bueno el mundo… No sé si el mundo es malo;", "pero sé que es la forma y expresión de Dios mismo.", "Por eso, ya al influjo de azote o de Tántalo,", "nada en el fondo extingue mi tenaz optimismo."],
      noteEs: "Pertenece al Libro I, «Apaciblemente».", noteEn: "Part of Book I, «Apaciblemente»." } },
  { slug: "elevacion", year: "1917", t: "Elevación", kindEs: "Poemario", kindEn: "Poetry collection",
    es: "Poemas de su etapa final, centrados en la reflexión espiritual. Aquí aparece «En paz», uno de sus textos más citados.",
    en: "Poems from his final period, centered on spiritual reflection. It includes «En paz», one of his most quoted texts.",
    poem: { title: "En paz",
      lines: ["Muy cerca de mi ocaso, yo te bendigo, Vida,", "porque nunca me diste ni esperanza fallida,", "ni trabajos injustos, ni pena inmerecida;", "porque veo al final de mi rudo camino…", "[…]", "Amé, fui amado, el sol acarició mi faz.", "¡Vida, nada me debes! ¡Vida, estamos en paz!"],
      noteEs: "Fragmento: el comienzo y los dos últimos versos.", noteEn: "Excerpt: the opening and the final two lines." } },
  { slug: "la-amada-inmovil", year: "Póstuma", yearEn: "Posthumous", t: "La amada inmóvil", kindEs: "Poemario", kindEn: "Poetry collection",
    es: "Escrito tras la muerte de Ana Cecilia Daillez, su pareja, en 1912; se publicó después de la muerte del poeta.",
    en: "Written after the death of Ana Cecilia Daillez, his partner, in 1912; it was published after the poet's death.",
    poem: { title: "Ofertorio",
      lines: ["Dios mío, yo te ofrezco mi dolor:", "¡es todo lo que puedo ya ofrecerte!", "Tú me diste un amor, un solo amor,", "¡un gran amor!"],
      noteEs: "Primer poema del libro.", noteEn: "First poem of the book." } }
];

Object.assign(TEXT.es, {
  navContact: "Contacto", poemKicker: "Fragmento", backToWorks: "Volver a las obras", poemBy: "Amado Nervo, de", openWork: "Leer un fragmento de",
  subHistory: "Historia de la casa", subServices: "Actividades y servicios",
  subBio: "Biografía y línea del tiempo", subWorks: "Obras", subCurious: "Datos curiosos",
  subRoom1: "Sala 1 · Infancia", subRoom2: "Sala 2 · Jacona, Zamora y Mazatlán", subRoom3: "Sala 3 · Astronomía y Europa", subRoom4: "Sala 4 · Diplomacia y últimos años",
  subPhotos: "Fotografías", subVideo: "Video del recorrido",
  subPlan: "Planear mi recorrido", subHours: "Horarios y costo", subHow: "Cómo llegar",
  subWrite: "Escríbenos", subFacebook: "Facebook del museo", subCall: "Llamar por teléfono",
  subToggle: "Mostrar submenú de",
  heroScroll: "Desplázate",
  videoPause: "Pausar video", videoPlay: "Reproducir video", videoSound: "Activar sonido", videoMute: "Silenciar",

  quickEyebrow: "Visítanos",
  locTitle: "Ubicación", locCity: "Tepic, Nayarit", locBtn: "Cómo llegar",
  phoneTitle: "Teléfono", phoneBtn: "Llamar ahora",
  mailTitle: "Correo", mailBtn: "Escribir un correo",
  fbTitle: "Facebook", fbBtn: "Visitar página",
  curiousKicker: "¿Sabías que…?", curiousNext: "Otro dato curioso", curiousCount: "de",

  agendaEyebrow: "Agenda", agendaTitle: "Horarios de visita",
  agendaIntro: "Consulta cuándo está abierto el museo. El horario corresponde al registro público del Sistema de Información Cultural; confirma por teléfono antes de venir.",
  open: "Abierto", closedNow: "Cerrado", openNow: "Abierto ahora", closedToday: "Hoy el museo está cerrado",
  closesAt: "Cierra a las", opensAt: "Abre a las", opensTomorrow: "Abre mañana a las", opensDay: "Abre el", today: "Hoy",
  closedDay: "Cerrado", hoursSuffix: "h",
  agendaCostTitle: "Entrada", agendaCost: "Entrada libre, según el registro del Sistema de Información Cultural.",
  agendaGuidedTitle: "Visitas guiadas y grupos", agendaGuided: "Para grupos escolares o visitas guiadas, llama o escribe con anticipación.",
  agendaEventsTitle: "Actividades", agendaEvents: "Exposiciones, charlas, presentaciones y recitales: sigue la página de Facebook del museo para conocer las próximas fechas.",

  worksEyebrow: "Obras de Amado Nervo", worksTitle: "Una obra para leer despacio",
  worksIntro: "Desliza hacia la derecha para recorrer sus libros, o hacia la izquierda para volver. Toca uno para leer un fragmento de sus versos.",
  carPrev: "Obra anterior", carNext: "Obra siguiente", carAria: "Carrusel de obras",
  homeRoomsEyebrow: "Las salas", homeRoomsTitle: "Cuatro salas, una vida", homeRoomsBtn: "Ver todas las salas",
  roomShort1: "Infancia", roomShort2: "Jacona, Zamora y Mazatlán", roomShort3: "Astronomía, México y Europa", roomShort4: "España, diplomacia y últimos años",

  aboutEyebrow: "El museo", aboutTitle: "La casa donde nació el poeta",
  aboutText: "La Casa Museo Amado Nervo conserva la casa natal del poeta nayarita, nacido en Tepic el 27 de agosto de 1870. A través de cuatro salas, fotografías, manuscritos y mobiliario, recorre su vida desde la infancia hasta su muerte en Montevideo en 1919.",
  aboutBtn: "Conocer el museo", aboutCollection: "Ver la colección",

  contactEyebrow: "Contacto", contactTitle: "Escríbenos o llámanos",
  contactIntro: "Resolvemos dudas sobre horarios, visitas guiadas y grupos escolares. El mensaje se abre en tu aplicación de correo, listo para enviar.",
  fName: "Tu nombre", fEmail: "Tu correo (opcional)", fSubject: "Asunto", fMessage: "Mensaje", fSend: "Enviar correo",
  fSubj1: "Pregunta sobre horarios", fSubj2: "Visita guiada", fSubj3: "Grupo escolar", fSubj4: "Otro tema",
  fHint: "Se abrirá tu aplicación de correo con el mensaje listo. Si no se abre, escribe directamente a",
  fMsgIntro: "Hola, me comunico desde el sitio web del Museo Casa Amado Nervo.",
  fMsgName: "Nombre", fMsgReply: "Mi correo", fRequired: "Escribe un mensaje para continuar.",
  footSocialFb: "Síguenos en Facebook"
});
Object.assign(TEXT.en, {
  navContact: "Contact", poemKicker: "Excerpt", backToWorks: "Back to the works", poemBy: "Amado Nervo, from", openWork: "Read an excerpt from",
  subHistory: "History of the house", subServices: "Activities and services",
  subBio: "Biography and timeline", subWorks: "Works", subCurious: "Curiosities",
  subRoom1: "Room 1 · Childhood", subRoom2: "Room 2 · Jacona, Zamora and Mazatlán", subRoom3: "Room 3 · Astronomy and Europe", subRoom4: "Room 4 · Diplomacy and final years",
  subPhotos: "Photographs", subVideo: "Tour video",
  subPlan: "Plan my route", subHours: "Hours and admission", subHow: "How to get here",
  subWrite: "Write to us", subFacebook: "Museum Facebook", subCall: "Call by phone",
  subToggle: "Show submenu for",
  heroScroll: "Scroll",
  videoPause: "Pause video", videoPlay: "Play video", videoSound: "Turn sound on", videoMute: "Mute",

  quickEyebrow: "Visit us",
  locTitle: "Location", locCity: "Tepic, Nayarit", locBtn: "Get directions",
  phoneTitle: "Phone", phoneBtn: "Call now",
  mailTitle: "Email", mailBtn: "Write an email",
  fbTitle: "Facebook", fbBtn: "Visit page",
  curiousKicker: "Did you know…?", curiousNext: "Another curiosity", curiousCount: "of",

  agendaEyebrow: "Schedule", agendaTitle: "Opening hours",
  agendaIntro: "Check when the museum is open. The schedule comes from the public Cultural Information System listing; please confirm by phone before you come.",
  open: "Open", closedNow: "Closed", openNow: "Open now", closedToday: "The museum is closed today",
  closesAt: "Closes at", opensAt: "Opens at", opensTomorrow: "Opens tomorrow at", opensDay: "Opens on", today: "Today",
  closedDay: "Closed", hoursSuffix: "",
  agendaCostTitle: "Admission", agendaCost: "Free admission, according to the Cultural Information System listing.",
  agendaGuidedTitle: "Guided tours and groups", agendaGuided: "For school groups or guided tours, call or write in advance.",
  agendaEventsTitle: "Activities", agendaEvents: "Exhibitions, talks, presentations and recitals: follow the museum's Facebook page for upcoming dates.",

  worksEyebrow: "Works by Amado Nervo", worksTitle: "Writing to read slowly",
  worksIntro: "Swipe right to browse his books, or left to go back. Tap one to read an excerpt of his verse.",
  carPrev: "Previous work", carNext: "Next work", carAria: "Works carousel",
  homeRoomsEyebrow: "The rooms", homeRoomsTitle: "Four rooms, one life", homeRoomsBtn: "See all rooms",
  roomShort1: "Childhood", roomShort2: "Jacona, Zamora and Mazatlán", roomShort3: "Astronomy, Mexico City and Europe", roomShort4: "Spain, diplomacy and final years",

  aboutEyebrow: "The museum", aboutTitle: "The house where the poet was born",
  aboutText: "The Amado Nervo House Museum preserves the birth house of the poet from Nayarit, born in Tepic on August 27, 1870. Through four rooms, photographs, manuscripts and furniture, it traces his life from childhood to his death in Montevideo in 1919.",
  aboutBtn: "Discover the museum", aboutCollection: "See the collection",

  contactEyebrow: "Contact", contactTitle: "Write or call us",
  contactIntro: "We answer questions about hours, guided tours and school groups. The message opens in your email app, ready to send.",
  fName: "Your name", fEmail: "Your email (optional)", fSubject: "Subject", fMessage: "Message", fSend: "Send email",
  fSubj1: "Question about hours", fSubj2: "Guided tour", fSubj3: "School group", fSubj4: "Other",
  fHint: "Your email app will open with the message ready. If it does not, write directly to",
  fMsgIntro: "Hello, I am writing from the Museo Casa Amado Nervo website.",
  fMsgName: "Name", fMsgReply: "My email", fRequired: "Please write a message to continue.",
  footSocialFb: "Follow us on Facebook"
});
