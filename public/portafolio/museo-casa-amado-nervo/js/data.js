const MUSEUM_DATA = {
      address: "Zacatecas 284 Norte, Centro, C.P. 63000, Tepic, Nayarit, México",
      map: "https://www.google.com/maps/search/?api=1&query=Casa+Museo+Amado+Nervo+Zacatecas+284+Tepic+Nayarit",

      facts: [
        {
          es: "La Casa Museo Amado Nervo es la casa donde nació el poeta el 27 de agosto de 1870.",
          en: "The Amado Nervo House Museum is the house where the poet was born on August 27, 1870.",
          statusEs: "Dato del Sistema de Información Cultural",
          statusEn: "Information from the Cultural Information System"
        },
        {
          es: "El registro público indica como fecha de fundación del museo el 27 de agosto de 1970, exactamente cien años después del nacimiento del escritor.",
          en: "The public record lists August 27, 1970 as the museum's founding date, exactly one hundred years after the writer's birth.",
          statusEs: "Registro institucional",
          statusEn: "Institutional record"
        },
        {
          es: "La colección incluye fotografías, manuscritos y mobiliario original de la sala.",
          en: "The collection includes photographs, manuscripts and original furniture from the living room.",
          statusEs: "Colección descrita en el registro oficial",
          statusEn: "Collection described in the official listing"
        },
        {
          es: "El recorrido biográfico está organizado en cuatro salas y presenta distintas etapas de la vida del poeta.",
          en: "The biographical route is organized into four rooms and presents different stages of the poet's life.",
          statusEs: "Descripción institucional de las salas",
          statusEn: "Institutional description of the rooms"
        }
      ],

      timeline: [
        {
          year: "1870",
          es: "El 27 de agosto nace Amado Nervo en Tepic, Nayarit.",
          en: "Amado Nervo is born in Tepic, Nayarit, on August 27.",
          statusEs: "Documentado por INBAL e INEHRM",
          statusEn: "Documented by INBAL and INEHRM"
        },
        {
          year: "1883",
          es: "Fallece su padre; la familia se traslada a Michoacán para continuar la educación de los hijos.",
          en: "His father dies; the family moves to Michoacán so the children can continue their education.",
          statusEs: "Dato biográfico",
          statusEn: "Biographical information"
        },
        {
          year: "1892",
          es: "Comienza a colaborar en el periódico El Correo de la Tarde, en Mazatlán.",
          en: "He begins contributing to the newspaper El Correo de la Tarde in Mazatlán.",
          statusEs: "Documentado por INEHRM y UNAM",
          statusEn: "Documented by INEHRM and UNAM"
        },
        {
          year: "1895",
          es: "Publica la novela corta El bachiller.",
          en: "He publishes the short novel El bachiller.",
          statusEs: "Documentado por INBAL",
          statusEn: "Documented by INBAL"
        },
        {
          year: "1898",
          es: "Publica los poemarios Perlas negras y Místicas.",
          en: "He publishes the poetry collections Perlas negras and Místicas.",
          statusEs: "Documentado por INBAL",
          statusEn: "Documented by INBAL"
        },
        {
          year: "1905",
          es: "Inicia su carrera diplomática y reside en Europa como representante de México.",
          en: "He begins his diplomatic career and lives in Europe as a representative of Mexico.",
          statusEs: "Dato biográfico",
          statusEn: "Biographical information"
        },
        {
          year: "1919",
          es: "Muere en Montevideo, Uruguay, el 24 de mayo.",
          en: "He dies in Montevideo, Uruguay, on May 24.",
          statusEs: "Documentado por INBAL y UNAM",
          statusEn: "Documented by INBAL and UNAM"
        },
        {
          year: "1970",
          es: "Se funda la Casa Museo Amado Nervo el 27 de agosto.",
          en: "The Amado Nervo House Museum is founded on August 27.",
          statusEs: "Registro del Sistema de Información Cultural",
          statusEn: "Cultural Information System record"
        }
      ],

      works: [
        "El bachiller (1895)",
        "Perlas negras (1898)",
        "Místicas (1898)",
        "El éxodo y las flores del camino (1902)",
        "Lira heroica (1902)",
        "Serenidad (1914)",
        "Elevación (1917)",
        "La amada inmóvil (póstuma)"
      ],

      rooms: [
        {
          number: "1",
          titleEs: "Infancia y primeros años",
          titleEn: "Childhood and early years",
          descEs: "Muestra los primeros años de vida del poeta hasta sus 13 años.",
          descEn: "Shows the poet's early years, up to the age of 13.",
          purposeEs: "Finalidad: comprender el origen del escritor y el ambiente que marcó sus primeros años.",
          purposeEn: "Purpose: understand the writer's origins and the environment that shaped his early years."
        },
        {
          number: "2",
          titleEs: "Educación y primeros pasos literarios",
          titleEn: "Education and first literary steps",
          descEs: "Describe su paso por Jacona y Zamora en Michoacán, su regreso a Tepic y su incursión en las letras, así como el tiempo que vivió en Mazatlán y su colaboración para el periódico El Correo de la Tarde.",
          descEn: "Describes his time in Jacona and Zamora in Michoacán, his return to Tepic and his first steps in literature, as well as the time he lived in Mazatlán and his work for the newspaper El Correo de la Tarde.",
          purposeEs: "Finalidad: mostrar cómo sus estudios, experiencias y primeros trabajos periodísticos impulsaron su vocación.",
          purposeEn: "Purpose: show how his studies, experiences and first journalistic work encouraged his vocation."
        },
        {
          number: "3",
          titleEs: "Ciencia, literatura y viajes",
          titleEn: "Science, literature and travel",
          descEs: "Muestra su afición por la astronomía, su residencia en México y su interacción con escritores y artistas de la época, su colaboración con diversos periódicos y revistas de corte literario y su primera estancia en Europa, donde conoce al poeta nicaragüense Rubén Darío y a Ana Cecilia Daillez, quien posteriormente se convirtió en su pareja sentimental.",
          descEn: "Shows his love of astronomy, his residence in Mexico City and his interaction with writers and artists of the time, his work for various literary newspapers and magazines, and his first stay in Europe, where he met the Nicaraguan poet Rubén Darío and Ana Cecilia Daillez, who later became his romantic partner.",
          purposeEs: "Finalidad: explicar las influencias intelectuales y personales que ampliaron su visión del mundo.",
          purposeEn: "Purpose: explain the intellectual and personal influences that broadened his view of the world."
        },
        {
          number: "4",
          titleEs: "Madurez, diplomacia y últimos años",
          titleEn: "Maturity, diplomacy and final years",
          descEs: "Continúa con la narración de su vida, esta vez en España, la pérdida de su madre y su pareja, momento en el que escribe La amada inmóvil, pasajes de su vida diplomática y su encomienda como Ministro Plenipotenciario en Argentina y Uruguay, donde muere el 24 de mayo de 1919.",
          descEn: "Continues the story of his life, this time in Spain: the loss of his mother and his partner, the moment when he writes La amada inmóvil, episodes from his diplomatic life and his appointment as Minister Plenipotentiary to Argentina and Uruguay, where he dies on May 24, 1919.",
          purposeEs: "Finalidad: conocer la etapa final de su vida y la dimensión internacional de su trayectoria.",
          purposeEn: "Purpose: learn about the final stage of his life and the international dimension of his career."
        }
      ],

      collection: [
        {
          titleEs: "Fotografías",
          titleEn: "Photographs",
          descEs: "Imágenes que ayudan a reconocer al escritor, su época y algunos momentos de su trayectoria.",
          descEn: "Images that help visitors recognize the writer, his era and moments from his career.",
          purposeEs: "Finalidad: acercar visualmente al visitante a la persona y al contexto histórico.",
          purposeEn: "Purpose: visually connect visitors with the person and his historical context."
        },
        {
          titleEs: "Manuscritos",
          titleEn: "Manuscripts",
          descEs: "Documentos manuscritos relacionados con el legado del poeta, de acuerdo con el inventario descriptivo del museo.",
          descEn: "Handwritten documents related to the poet's legacy, according to the museum's descriptive record.",
          purposeEs: "Finalidad: valorar los documentos como testimonios del trabajo intelectual y literario.",
          purposeEn: "Purpose: value documents as evidence of intellectual and literary work."
        },
        {
          titleEs: "Mobiliario original",
          titleEn: "Original furniture",
          descEs: "El registro institucional menciona mobiliario original de la sala entre los objetos conservados.",
          descEn: "The institutional record mentions original living-room furniture among the preserved objects.",
          purposeEs: "Finalidad: mostrar elementos materiales vinculados con la historia de la casa.",
          purposeEn: "Purpose: present material objects connected with the history of the house."
        }
      ],

      services: [
        {
          titleEs: "Visitas guiadas",
          titleEn: "Guided tours",
          descEs: "Permiten recorrer el museo con orientación y contexto sobre las salas y sus contenidos.",
          descEn: "Allow visitors to explore the museum with guidance and context about the rooms and their contents."
        },
        {
          titleEs: "Grupos escolares",
          titleEn: "School groups",
          descEs: "Acercan a estudiantes a la historia local, la lectura y el patrimonio cultural.",
          descEn: "Introduce students to local history, reading and cultural heritage."
        },
        {
          titleEs: "Exposiciones y charlas",
          titleEn: "Exhibitions and talks",
          descEs: "Promueven el diálogo y el aprendizaje sobre literatura, historia y cultura.",
          descEn: "Encourage discussion and learning about literature, history and culture."
        },
        {
          titleEs: "Presentaciones y recitales",
          titleEn: "Presentations and recitals",
          descEs: "El registro también menciona presentaciones editoriales y artísticas, recitales y celebraciones.",
          descEn: "The listing also mentions book and artistic presentations, recitals and celebrations."
        }
      ],

      curiosities: [
        {
          titleEs: "Un nombre elegido",
          titleEn: "A chosen name",
          descEs: "El INEHRM explica que su padre acortó el apellido Ruiz de Nervo y quedó el nombre literario Amado Nervo.",
          descEn: "INEHRM explains that his father shortened the surname Ruiz de Nervo, resulting in the literary name Amado Nervo."
        },
        {
          titleEs: "También usó seudónimos",
          titleEn: "He also used pen names",
          descEs: "La UNAM registra que en sus primeras colaboraciones en El Correo de la Tarde utilizó nombres como Román y El Duque Juan.",
          descEn: "UNAM records that in his early contributions to El Correo de la Tarde he used names such as Román and El Duque Juan."
        },
        {
          titleEs: "Interés por la astronomía",
          titleEn: "Interest in astronomy",
          descEs: "La tercera sala del museo menciona su afición por la astronomía, una faceta menos conocida de su vida.",
          descEn: "The museum's third room mentions his interest in astronomy, a lesser-known aspect of his life."
        },
        {
          titleEs: "Una fecha significativa",
          titleEn: "A meaningful date",
          descEs: "El museo fue fundado el 27 de agosto de 1970, la misma fecha del nacimiento de Nervo, ocurrido cien años antes.",
          descEn: "The museum was founded on August 27, 1970, the same date as Nervo's birth one hundred years earlier."
        }
      ],

      themes: [
        {
          id: "house",
          es: "La casa natal",
          en: "The birth house",
          tags: ["general", "historica"],
          textEs: "Observa el inmueble y conoce su relación con el nacimiento de Amado Nervo en Tepic.",
          textEn: "Observe the building and learn about its connection to Amado Nervo's birth in Tepic."
        },
        {
          id: "early",
          es: "Infancia y educación",
          en: "Childhood and education",
          tags: ["historica", "educativa", "general"],
          textEs: "Conoce su infancia en Tepic y sus estudios en Michoacán.",
          textEn: "Learn about his childhood in Tepic and his studies in Michoacán."
        },
        {
          id: "journalism",
          es: "Inicios en el periodismo",
          en: "Early journalism",
          tags: ["historica", "literaria", "general"],
          textEs: "Descubre sus primeros trabajos en Mazatlán y su colaboración con El Correo de la Tarde.",
          textEn: "Discover his first jobs in Mazatlán and his work for El Correo de la Tarde."
        },
        {
          id: "literature",
          es: "Literatura y modernismo",
          en: "Literature and modernism",
          tags: ["literaria", "educativa", "general"],
          textEs: "Acércate a sus libros, poemas, cuentos y vínculos con el modernismo.",
          textEn: "Explore his books, poems, stories and links to modernism."
        },
        {
          id: "diplomacy",
          es: "Diplomacia y últimos años",
          en: "Diplomacy and final years",
          tags: ["historica", "educativa", "general"],
          textEs: "Conoce su labor diplomática y los últimos años de su vida.",
          textEn: "Learn about his diplomatic work and the final years of his life."
        }
      ],

      visit: {
        hours: {
          es: "Según el registro del Sistema de Información Cultural: martes a sábado de 10:00 a 17:00 h y domingo de 10:00 a 14:00 h. El registro fue actualizado en septiembre de 2024; confirma el horario antes de acudir.",
          en: "According to the Cultural Information System listing: Tuesday to Saturday, 10:00 a.m. to 5:00 p.m., and Sunday, 10:00 a.m. to 2:00 p.m. The listing was updated in September 2024; confirm the hours before visiting."
        },
        cost: {
          es: "Entrada libre, según el registro del Sistema de Información Cultural. Confirma si existe algún cambio.",
          en: "Free admission, according to the Cultural Information System listing. Confirm in case of changes."
        },
        contact: {
          es: "Teléfono: 311 217 22 20. Correo: museoamadonervo.cecan@nayarit.gob.mx.",
          en: "Phone: +52 311 217 22 20. Email: museoamadonervo.cecan@nayarit.gob.mx."
        },
        access: {
          es: "El registro consultado no detalla condiciones de accesibilidad. Se recomienda llamar antes para consultar necesidades específicas.",
          en: "The consulted listing does not detail accessibility conditions. Call ahead to ask about specific needs."
        }
      },

      sources: [
        {
          es: "Sistema de Información Cultural, Secretaría de Cultura: Casa Museo Amado Nervo.",
          en: "Cultural Information System, Ministry of Culture: Amado Nervo House Museum.",
          url: "https://sic.gob.mx/ficha.php?disciplina=&table=museo&table_id=271"
        },
        {
          es: "Instituto Nacional de Bellas Artes y Literatura: Amado Nervo también fue un narrador de lo fantástico.",
          en: "National Institute of Fine Arts and Literature: Amado Nervo was also a writer of fantastic literature.",
          url: "https://inba.gob.mx/prensa/12873/efiartes2023"
        },
        {
          es: "Universidad Nacional Autónoma de México: Amado Nervo, Crónicas Periodísticas del Siglo XIX.",
          en: "National Autonomous University of Mexico: Amado Nervo, 19th-Century Journalistic Chronicles.",
          url: "https://sigloxix.iib.unam.mx/amado-nervo/"
        },
        {
          es: "Instituto Nacional de Estudios Históricos de las Revoluciones de México: El hombre a quien jamás le sucedió cosa alguna: Amado Nervo.",
          en: "National Institute of Historical Studies of the Revolutions of Mexico: The man to whom nothing ever happened: Amado Nervo.",
          url: "https://www.inehrm.gob.mx/es/inehrm/El_Hombre_AmadoNervo"
        }
      ]
    };

    /* =========================================================
       2. TEXTOS DE INTERFAZ EN ESPAÑOL E INGLÉS
    ========================================================= */
    const TEXT = {
      es: {
        brand: "Museo Amado Nervo",
        navProject: "Proyecto",
        navMuseum: "El museo",
        navNervo: "Amado Nervo",
        navRooms: "Salas",
        navGallery: "Galería",
        navVideo: "Video",
        navCollection: "Colección",
        navVisit: "Tu visita",
        navInfo: "Información",
        heroEyebrow: "Una visita cultural en Tepic",
        heroDescription: "Conoce la casa natal del poeta nayarita y descubre parte de la historia literaria y cultural de Tepic.",
        heroButton: "Conocer el museo",
        heroVisitButton: "Planear mi visita",
        photoPending: "Fotografía pendiente",
        captionFacade: "Museo Casa Amado Nervo",
        captionInterior: "Interior del museo",
        museumEyebrow: "Patrimonio cultural de Tepic",
        museumTitle: "Descubre el museo",
        museumText: "En el centro de Tepic se encuentra la casa donde nació Amado Nervo el 27 de agosto de 1870. El inmueble conserva una memoria histórica y literaria vinculada con uno de los escritores nayaritas más reconocidos.",
        museumText2: "La Casa Museo permite conocer etapas de su vida mediante salas temáticas y objetos relacionados con su trayectoria. Su finalidad es conservar y compartir una parte importante del patrimonio cultural de Nayarit.",
        nervoEyebrow: "Escritor nayarita",
        nervoTitle: "Conoce a Amado Nervo",
        nervoBio: "Amado Ruiz de Nervo Ordaz y Núñez, conocido como Amado Nervo, nació en Tepic el 27 de agosto de 1870 y murió en Montevideo, Uruguay, el 24 de mayo de 1919. Fue poeta, narrador, cronista y diplomático. Su obra se relaciona con el modernismo hispanoamericano.",
        quoteNote: "Verso final del poema «En paz». Se recomienda verificar la edición consultada.",
        timelineTitle: "Línea del tiempo",
        worksTitle: "Obras literarias destacadas",
        worksNote: "Selección de obras; los años se muestran cuando están respaldados por las fuentes consultadas.",
        galleryEyebrow: "Un vistazo al espacio",
        galleryTitle: "Galería del museo",
        galleryIntro: "Esta galería está preparada para mostrar fotografías de la fachada, los espacios interiores, documentos y la ciudad de Tepic. Utiliza imágenes propias o autorizadas y agrega sus créditos.",
        captionPortrait: "Amado Nervo",
        captionDocuments: "Documentos y manuscritos",
        captionTepic: "Tepic, Nayarit",
        captionFacadeDetail: "Detalle de la fachada",
        projectEyebrow: "Presentación del proyecto",
        projectTitle: "Una guía digital para conocer nuestra historia",
        projectIntro: "Este sitio web es un proyecto educativo que reúne información histórica, literaria y turística del Museo Casa Amado Nervo para facilitar su conocimiento y motivar a más personas a visitar y valorar este espacio.",
        generalObjectiveTitle: "Objetivo general",
        generalObjective: "Crear una guía digital bilingüe, clara y accesible que informe a estudiantes, habitantes y turistas sobre el Museo Casa Amado Nervo, su historia, sus salas, su colección y la importancia cultural del escritor para Tepic y Nayarit.",
        specificObjectivesTitle: "Objetivos específicos",
        specificObjectives: "Difundir datos confiables; explicar la vida y obra de Amado Nervo; presentar las cuatro salas; orientar al visitante con datos útiles; e integrar fotografías y video como recursos de aprendizaje.",
        audienceTitle: "¿A quién está dirigido?",
        audienceText: "A estudiantes, docentes, familias, turistas y personas interesadas en la historia local, la literatura mexicana y el patrimonio cultural de Nayarit.",
        purposeTitle: "Finalidad cultural",
        purposeText: "Promover el interés por el patrimonio de Tepic, facilitar el acceso a información cultural y despertar el deseo de conocer el museo de manera presencial.",
        projectDisclaimer: "Proyecto escolar e informativo independiente. No es una página oficial del museo; los datos de visita deben confirmarse con la institución.",
        roomsEyebrow: "El recorrido interior",
        roomsTitle: "Cuatro salas para conocer una vida",
        roomsIntro: "De acuerdo con el Sistema de Información Cultural de la Secretaría de Cultura, las salas siguen distintas etapas de la vida de Amado Nervo: desde su infancia en Tepic hasta su trayectoria literaria y diplomática.",
        roomsNote: "La descripción de las salas se basa en el registro público del Sistema de Información Cultural. La disposición o el contenido exhibido puede cambiar; consulta al personal durante tu visita.",
        videoEyebrow: "Recurso audiovisual",
        videoTitle: "Conoce el museo en video",
        videoIntro: "Este espacio está preparado para incluir un video de presentación, recorrido o entrevista relacionada con el Museo Casa Amado Nervo.",
        videoPendingTitle: "Video pendiente de agregar",
        videoPendingText: "Coloca tu archivo MP4 en la carpeta videos y nómbralo recorrido-museo.mp4.",
        videoHelp: "Recomendación: prepara un video de 1 a 3 minutos con tomas de la fachada, las salas, fotografías del poeta y una breve narración. Utiliza imágenes propias o con permiso de uso.",
        videoUnsupported: "Tu navegador no puede reproducir este video.",
        collectionEyebrow: "Memoria material",
        collectionTitle: "Objetos que cuentan historias",
        collectionIntro: "El registro del museo menciona fotografías, manuscritos y mobiliario original de la sala entre los objetos de su colección.",
        servicesTitle: "Actividades y servicios culturales",
        servicesIntro: "El museo también funciona como un espacio de aprendizaje y encuentro cultural mediante actividades para distintos públicos.",
        curiositiesEyebrow: "Datos interesantes",
        curiositiesTitle: "Curiosidades de Amado Nervo",
        visitEyebrow: "Organiza tu recorrido",
        visitTitle: "Planea tu visita",
        visitIntro: "Selecciona cuánto tiempo tienes y el tipo de recorrido que te interesa. La ruta es una sugerencia temática, no un itinerario oficial del museo.",
        durationLabel: "Duración aproximada",
        typeLabel: "Tipo de recorrido",
        generateButton: "Crear recorrido",
        routeNote: "Recorrido temático sugerido. La distribución y disponibilidad de las salas deben confirmarse directamente con el museo.",
        routeEmpty: "No hay temas disponibles para esta selección.",
        minutes: "minutos",
        types: {
          general: "General",
          historica: "Histórico",
          literaria: "Literario",
          educativa: "Educativo"
        },
        infoEyebrow: "Antes de llegar",
        infoTitle: "Información para visitantes",
        infoIntro: "Los siguientes datos provienen del registro público del Sistema de Información Cultural. Como los horarios pueden cambiar, confirma la información antes de acudir.",
        address: "Dirección",
        hours: "Horarios",
        cost: "Costo de entrada",
        contact: "Contacto",
        access: "Accesibilidad",
        mapButton: "Ver ubicación en Google Maps",
        sourcesTitle: "Fuentes de consulta",
        footerText: "Guía turística independiente con fines informativos. No es un sitio oficial ni está afiliado con el museo.",
        photoCredits: "Créditos fotográficos: agrega el nombre del autor o la fuente de cada imagen utilizada."
      },

      en: {
        brand: "Amado Nervo Museum",
        navProject: "Project",
        navMuseum: "The museum",
        navNervo: "Amado Nervo",
        navRooms: "Rooms",
        navGallery: "Gallery",
        navVideo: "Video",
        navCollection: "Collection",
        navVisit: "Your visit",
        navInfo: "Information",
        heroEyebrow: "A cultural visit in Tepic",
        heroDescription: "Discover the birthplace of the Nayarit poet and explore part of Tepic's literary and cultural history.",
        heroButton: "Discover the museum",
        heroVisitButton: "Plan your visit",
        photoPending: "Photo pending",
        captionFacade: "Amado Nervo House Museum",
        captionInterior: "Museum interior",
        museumEyebrow: "Cultural heritage of Tepic",
        museumTitle: "Discover the museum",
        museumText: "In downtown Tepic stands the house where Amado Nervo was born on August 27, 1870. The building preserves a historical and literary memory connected with one of Nayarit's best-known writers.",
        museumText2: "The House Museum presents stages of his life through themed rooms and objects related to his career. Its purpose is to preserve and share an important part of Nayarit's cultural heritage.",
        nervoEyebrow: "Writer from Nayarit",
        nervoTitle: "Meet Amado Nervo",
        nervoBio: "Amado Ruiz de Nervo Ordaz y Núñez, known as Amado Nervo, was born in Tepic on August 27, 1870, and died in Montevideo, Uruguay, on May 24, 1919. He was a poet, writer, journalist and diplomat. His work is associated with Hispanic American modernism.",
        quoteNote: "Final line of the poem “En paz”. Check the edition used.",
        timelineTitle: "Timeline",
        worksTitle: "Selected literary works",
        worksNote: "A selection of works; dates are shown when supported by the consulted sources.",
        galleryEyebrow: "A look inside",
        galleryTitle: "Museum gallery",
        galleryIntro: "This gallery is prepared to show photographs of the facade, interior spaces, documents and the city of Tepic. Use your own or authorized images and add their credits.",
        captionPortrait: "Amado Nervo",
        captionDocuments: "Documents and manuscripts",
        captionTepic: "Tepic, Nayarit",
        captionFacadeDetail: "Facade detail",
        projectEyebrow: "Project presentation",
        projectTitle: "A digital guide to discover our history",
        projectIntro: "This website is an educational project that brings together historical, literary and travel information about the Amado Nervo House Museum to make it easier to learn about the place and encourage people to visit and appreciate it.",
        generalObjectiveTitle: "General objective",
        generalObjective: "To create a clear and accessible bilingual digital guide that informs students, residents and tourists about the Amado Nervo House Museum, its history, rooms, collection and the writer's cultural importance to Tepic and Nayarit.",
        specificObjectivesTitle: "Specific objectives",
        specificObjectives: "Share reliable information; explain Amado Nervo's life and work; introduce the four museum rooms; provide useful visitor information; and include photographs and video as learning resources.",
        audienceTitle: "Who is it for?",
        audienceText: "Students, teachers, families, tourists and anyone interested in local history, Mexican literature and the cultural heritage of Nayarit.",
        purposeTitle: "Cultural purpose",
        purposeText: "Encourage interest in Tepic's heritage, make cultural information easier to access and inspire people to visit the museum in person.",
        projectDisclaimer: "Independent educational project. This is not the museum's official website; visitor information should be confirmed with the institution.",
        roomsEyebrow: "Inside the museum",
        roomsTitle: "Four rooms that tell a life story",
        roomsIntro: "According to the Ministry of Culture's Cultural Information System, the rooms follow different stages of Amado Nervo's life, from his childhood in Tepic to his literary and diplomatic career.",
        roomsNote: "The room descriptions are based on the public Cultural Information System listing. Room layouts or displays may change; ask the staff during your visit.",
        videoEyebrow: "Audiovisual resource",
        videoTitle: "Discover the museum on video",
        videoIntro: "This space is ready for a presentation video, a virtual tour or an interview related to the Amado Nervo House Museum.",
        videoPendingTitle: "Video to be added",
        videoPendingText: "Place your MP4 file in the videos folder and name it recorrido-museo.mp4.",
        videoHelp: "Suggestion: prepare a 1–3 minute video showing the facade, rooms, photographs of the poet and a short narration. Use your own images or images you have permission to use.",
        videoUnsupported: "Your browser cannot play this video.",
        collectionEyebrow: "Material memory",
        collectionTitle: "Objects that tell stories",
        collectionIntro: "The museum listing mentions photographs, manuscripts and original living-room furniture among the objects in its collection.",
        servicesTitle: "Cultural activities and services",
        servicesIntro: "The museum is also a place for learning and cultural exchange through activities for different audiences.",
        curiositiesEyebrow: "Interesting facts",
        curiositiesTitle: "Curiosities about Amado Nervo",
        visitEyebrow: "Organize your tour",
        visitTitle: "Plan your visit",
        visitIntro: "Choose how much time you have and the type of tour you are interested in. This is a suggested thematic route, not an official museum itinerary.",
        durationLabel: "Approximate duration",
        typeLabel: "Tour type",
        generateButton: "Create route",
        routeNote: "Suggested thematic route. Room layout and availability should be confirmed directly with the museum.",
        routeEmpty: "There are no topics available for this selection.",
        minutes: "minutes",
        types: {
          general: "General",
          historica: "Historical",
          literaria: "Literary",
          educativa: "Educational"
        },
        infoEyebrow: "Before you go",
        infoTitle: "Visitor information",
        infoIntro: "The following details come from the public Cultural Information System listing. Since opening hours may change, confirm the information before visiting.",
        address: "Address",
        hours: "Opening hours",
        cost: "Admission",
        contact: "Contact",
        access: "Accessibility",
        mapButton: "View location on Google Maps",
        sourcesTitle: "Sources",
        footerText: "Independent visitor guide for informational purposes. This is not an official website and is not affiliated with the museum.",
        photoCredits: "Photo credits: add the author or source of each image used."
      }
    };

/* =========================================================
   AMPLIACIÓN DEL REDISEÑO
   Todo lo anterior proviene del proyecto original sin cambios.
   Lo siguiente añade textos de interfaz, galería y tipos de dato.
========================================================= */
Object.assign(TEXT.es, {
  metaTitle: "Museo Casa Amado Nervo · Guía cultural bilingüe, Tepic, Nayarit",
  metaDesc: "Guía cultural digital e independiente sobre la Casa Museo Amado Nervo, en Tepic, Nayarit: historia, salas, colección, galería y planeación de la visita.",
  skip: "Saltar al contenido", menu: "Menú", menuOpen: "Abrir menú", menuClose: "Cerrar menú", navMain: "Navegación principal",
  heroT1: "Museo Casa", heroT2: "Amado Nervo", heroPlace: "Tepic, Nayarit · México",
  heroLine: "La casa donde nació un poeta.",
  heroCaption: "Amado Nervo, hacia 1900. Reproducción exhibida en el museo.",
  heroPending: "Fotografía de la fachada pendiente de proporcionar.",
  projectShort: "Proyecto educativo independiente",
  museumFactsTitle: "Datos del museo", servicesInMuseum: "Actividades y servicios culturales",
  roomLabel: "Sala", roomNoPhoto: "Fotografía de esta sala pendiente de asignar.",
  collectionKinds: "Cómo leer esta sección",
  kindReg: "Registro institucional", kindObs: "Observado en fotografías del proyecto", kindGen: "Descripción general",
  kindRegText: "Objeto o conjunto mencionado en el registro público del museo.",
  kindObsText: "Elemento visible en una fotografía aportada por el equipo; no equivale a un inventario.",
  collectionObsTitle: "Lo que muestran las fotografías del proyecto",
  obs1T: "Ediciones antiguas de obras de Amado Nervo", obs1D: "Una vitrina presenta ejemplares de libros del autor; en la imagen se leen títulos como Origène, Poemas y Lira heroica. Acompaña un texto museográfico titulado «En busca de la serenidad».",
  obs2T: "Fotografías históricas", obs2D: "Paneles con retratos del poeta y vistas antiguas de Tepic, entre ellos un retrato fechado «hacia 1900».",
  obs3T: "Paneles museográficos", obs3D: "Un panel titulado «El sueño anhelado: París» reúne una fotografía de gran formato y piezas enmarcadas cuyo contenido no se puede identificar con certeza en la imagen.",
  tagDoc: "Documentado", tagDir: "Directorio público", tagEdit: "Contenido editorial", tagPend: "Por confirmar",
  curiosityNote: "Basado en las fuentes consultadas.",
  interestsLabel: "Intereses", interestsHint: "Opcional. Elige los temas que quieres priorizar.",
  intHouse: "La casa natal", intEarly: "Infancia y educación", intJournalism: "Periodismo", intLiterature: "Literatura", intDiplomacy: "Diplomacia",
  routeTitle: "Tu recorrido temático", routeRoom: "Relacionado con la sala", routeTotal: "Duración total aproximada",
  routeIntro: "Sugerencia temática generada a partir de la información de este sitio.",
  routeNoteStrong: "No es un itinerario oficial del museo.",
  infoHoursPending: "Horario por confirmar con el museo.", mapHelp: "Abre Google Maps en una pestaña nueva.",
  phoneLabel: "Teléfono", emailLabel: "Correo",
  sourcesEyebrow: "Procedencia de la información", sourcesTitle2: "Fuentes documentales",
  sourcesIntro: "La información de este sitio procede de las fuentes siguientes. Cada una se indica con lo que respalda; ninguna dato se atribuye a una fuente que no lo contiene.",
  supports: "Respalda",
  src0: "Datos del museo: fundación, colección, salas, horarios y costo.",
  src1: "Nacimiento (1870), obras (1895, 1898) y fallecimiento (1919).",
  src2: "Colaboraciones en El Correo de la Tarde (1892), seudónimos y fallecimiento (1919).",
  src3: "Nacimiento (1870), origen del nombre y colaboración periodística (1892).",
  legendTitle: "Tipos de información",
  legDoc: "Dato respaldado por una fuente institucional o académica listada abajo.",
  legDir: "Dato tomado de un directorio público; puede haber cambiado.",
  legEdit: "Texto redactado por el proyecto para orientar la visita.",
  legPend: "Dato sin fuente específica o que necesita verificación.",
  galleryNote: "Fotografías aportadas por el equipo del proyecto. Las autorías y permisos de uso están por confirmar.",
  credit: "Crédito", creditText: "Aportada por el equipo del proyecto · autoría por confirmar",
  lbClose: "Cerrar visor", lbPrev: "Imagen anterior", lbNext: "Imagen siguiente", lbOf: "de", lbOpen: "Ampliar imagen",
  videoPlay: "Reproducir video", videoMissing: "El video del recorrido aún no está disponible.",
  videoMissingHelp: "Para activarlo, coloca el archivo en assets/video/recorrido-museo.mp4.",
  backTop: "Volver al inicio", langAria: "Cambiar idioma a inglés",
  footAbout: "Guía cultural digital bilingüe sobre la casa natal de Amado Nervo, en Tepic, Nayarit.",
  footNav: "Explorar", footVisit: "Visita", footInst: "Institucional", footSocial: "Redes sociales", footAffil: "Identidad institucional",
  footHours: "Mar–sáb 10:00–17:00 · Dom 10:00–14:00 (por confirmar)",
  socialPending: "Perfiles oficiales por confirmar. No se muestran enlaces hasta contar con ellos.",
  affilPending: "Espacio reservado para identificar a las instituciones responsables, si se confirma su participación.",
  linkLegal: "Créditos y aviso legal", linkPrivacy: "Aviso de privacidad", linkSources: "Fuentes documentales", linkPhotos: "Créditos fotográficos", linkAccess: "Accesibilidad: consultar al museo",
  footDev: "Diseño y desarrollo: proyecto educativo (equipo por confirmar).",
  footIndep: "Proyecto educativo independiente. No es el sitio oficial del museo ni está afiliado a INBAL, CECAN ni a ninguna dependencia.",
  legalMetaTitle: "Créditos y aviso legal · Museo Casa Amado Nervo (guía independiente)",
  legalEyebrow: "Información institucional", legalTitle: "Créditos y aviso legal",
  legalBack: "Volver al sitio",
  l1T: "Naturaleza del proyecto", l1: "Este sitio es un proyecto educativo e informativo independiente. No es la página oficial del Museo Casa Amado Nervo ni representa a INBAL, CECAN, la Secretaría de Cultura ni a ninguna otra dependencia. No existe convenio ni afiliación con dichas instituciones.",
  l2T: "Créditos del proyecto", l2: "Diseño, desarrollo y contenido editorial: equipo del proyecto educativo (nombres por confirmar). Los datos del museo proceden del proyecto original y de las fuentes documentales indicadas en el sitio.",
  l3T: "Créditos fotográficos", l3: "Las fotografías fueron aportadas por el equipo del proyecto. Varias muestran reproducciones, paneles y objetos exhibidos en espacios museísticos; la autoría y los permisos de uso de cada imagen están por confirmar y deben completarse antes de una publicación pública.",
  l4T: "Aviso de privacidad", l4: "Este sitio no tiene formularios, cuentas ni cookies de seguimiento, y no recopila datos personales. Solo guarda en tu navegador la preferencia de idioma. El enlace a Google Maps abre un servicio externo con sus propias políticas.",
  l5T: "Uso de la información", l5: "Los datos de horarios, costo y contacto provienen de un directorio público y pueden cambiar. Confírmalos con el museo antes de tu visita. Las citas y fechas deben verificarse en las fuentes originales.",
  l6T: "Identidad institucional", l6: "Pendiente de confirmar la participación de instituciones responsables. No se incluyen logotipos ni afiliaciones sin autorización."
});
Object.assign(TEXT.en, {
  metaTitle: "Amado Nervo House Museum · Bilingual cultural guide, Tepic, Nayarit",
  metaDesc: "Independent bilingual cultural guide to the Amado Nervo House Museum in Tepic, Nayarit: history, rooms, collection, gallery and visit planning.",
  skip: "Skip to content", menu: "Menu", menuOpen: "Open menu", menuClose: "Close menu", navMain: "Main navigation",
  heroT1: "House Museum", heroT2: "Amado Nervo", heroPlace: "Tepic, Nayarit · Mexico",
  heroLine: "The house where a poet was born.",
  heroCaption: "Amado Nervo, c. 1900. Reproduction displayed at the museum.",
  heroPending: "Facade photograph still to be provided.",
  projectShort: "Independent educational project",
  museumFactsTitle: "Museum facts", servicesInMuseum: "Cultural activities and services",
  roomLabel: "Room", roomNoPhoto: "Photograph of this room still to be assigned.",
  collectionKinds: "How to read this section",
  kindReg: "Institutional record", kindObs: "Seen in project photographs", kindGen: "General description",
  kindRegText: "Object or group mentioned in the museum's public listing.",
  kindObsText: "Element visible in a photograph supplied by the team; not an inventory.",
  collectionObsTitle: "What the project photographs show",
  obs1T: "Early editions of Amado Nervo's works", obs1D: "A display case holds copies of the author's books; titles such as Origène, Poemas and Lira heroica can be read in the image. A museum text titled “En busca de la serenidad” accompanies it.",
  obs2T: "Historical photographs", obs2D: "Panels with portraits of the poet and old views of Tepic, including a portrait dated “hacia 1900” (around 1900).",
  obs3T: "Exhibition panels", obs3D: "A panel titled “El sueño anhelado: París” combines a large-format photograph with framed pieces whose content cannot be identified with certainty from the image.",
  tagDoc: "Documented", tagDir: "Public directory", tagEdit: "Editorial content", tagPend: "To be confirmed",
  curiosityNote: "Based on the consulted sources.",
  interestsLabel: "Interests", interestsHint: "Optional. Pick the topics you want to prioritize.",
  intHouse: "The birth house", intEarly: "Childhood and education", intJournalism: "Journalism", intLiterature: "Literature", intDiplomacy: "Diplomacy",
  routeTitle: "Your thematic route", routeRoom: "Related to room", routeTotal: "Approximate total time",
  routeIntro: "Thematic suggestion generated from the information on this site.",
  routeNoteStrong: "This is not an official museum itinerary.",
  infoHoursPending: "Hours to be confirmed with the museum.", mapHelp: "Opens Google Maps in a new tab.",
  phoneLabel: "Phone", emailLabel: "Email",
  sourcesEyebrow: "Where the information comes from", sourcesTitle2: "Documentary sources",
  sourcesIntro: "The information on this site comes from the sources below. Each one lists what it supports; no data is attributed to a source that does not contain it.",
  supports: "Supports",
  src0: "Museum data: founding, collection, rooms, hours and admission.",
  src1: "Birth (1870), works (1895, 1898) and death (1919).",
  src2: "Contributions to El Correo de la Tarde (1892), pen names and death (1919).",
  src3: "Birth (1870), origin of the name and journalism (1892).",
  legendTitle: "Types of information",
  legDoc: "Supported by an institutional or academic source listed below.",
  legDir: "Taken from a public directory; it may have changed.",
  legEdit: "Text written by the project to guide the visit.",
  legPend: "No specific source, or needs verification.",
  galleryNote: "Photographs supplied by the project team. Authorship and usage permissions are to be confirmed.",
  credit: "Credit", creditText: "Supplied by the project team · authorship to be confirmed",
  lbClose: "Close viewer", lbPrev: "Previous image", lbNext: "Next image", lbOf: "of", lbOpen: "Enlarge image",
  videoPlay: "Play video", videoMissing: "The tour video is not available yet.",
  videoMissingHelp: "To enable it, place the file at assets/video/recorrido-museo.mp4.",
  backTop: "Back to top", langAria: "Cambiar idioma a español",
  footAbout: "Bilingual digital cultural guide to Amado Nervo's birthplace in Tepic, Nayarit.",
  footNav: "Explore", footVisit: "Visit", footInst: "Institutional", footSocial: "Social media", footAffil: "Institutional identity",
  footHours: "Tue–Sat 10:00–17:00 · Sun 10:00–14:00 (to be confirmed)",
  socialPending: "Official profiles to be confirmed. No links are shown until they are available.",
  affilPending: "Space reserved to identify the responsible institutions, if their participation is confirmed.",
  linkLegal: "Credits and legal notice", linkPrivacy: "Privacy notice", linkSources: "Documentary sources", linkPhotos: "Photo credits", linkAccess: "Accessibility: ask the museum",
  footDev: "Design and development: educational project (team to be confirmed).",
  footIndep: "Independent educational project. It is not the museum's official website and is not affiliated with INBAL, CECAN or any government body.",
  legalMetaTitle: "Credits and legal notice · Amado Nervo House Museum (independent guide)",
  legalEyebrow: "Institutional information", legalTitle: "Credits and legal notice",
  legalBack: "Back to the site",
  l1T: "Nature of the project", l1: "This site is an independent educational and informational project. It is not the official website of the Amado Nervo House Museum and does not represent INBAL, CECAN, the Ministry of Culture or any other body. There is no agreement or affiliation with these institutions.",
  l2T: "Project credits", l2: "Design, development and editorial content: educational project team (names to be confirmed). Museum data comes from the original project and the documentary sources listed on the site.",
  l3T: "Photo credits", l3: "The photographs were supplied by the project team. Several show reproductions, panels and objects displayed in museum spaces; authorship and usage permissions for each image are to be confirmed and must be completed before any public release.",
  l4T: "Privacy notice", l4: "This site has no forms, accounts or tracking cookies and collects no personal data. It only stores your language preference in your browser. The Google Maps link opens an external service with its own policies.",
  l5T: "Use of the information", l5: "Opening hours, admission and contact details come from a public directory and may change. Confirm them with the museum before visiting. Quotes and dates should be checked against the original sources.",
  l6T: "Institutional identity", l6: "Participation of responsible institutions is yet to be confirmed. No logos or affiliations are included without authorization."
});
Object.assign(TEXT.es, {sourcesIntro: "La información de este sitio procede de las fuentes siguientes. Cada una indica lo que respalda; ningún dato se atribuye a una fuente que no lo contiene."});
TEXT.es.types.general = "General"; 
const SOURCE_SUPPORT = ["src0", "src1", "src2", "src3"];
const THEME_ROOM = { early: "1", journalism: "2", literature: "3", diplomacy: "4" };
const INTEREST_THEME = { house: "house", early: "early", journalism: "journalism", literature: "literature", diplomacy: "diplomacy" };
const INTEREST_KEY = { house: "intHouse", early: "intEarly", journalism: "intJournalism", literature: "intLiterature", diplomacy: "intDiplomacy" };

const GALLERY = [
  { file: "panel-infancia-jacona.jpg", w: 822, h: 1096,
    es: "Panel sobre la infancia del poeta, con fotografías antiguas de Tepic.", en: "Panel on the poet's childhood, with old photographs of Tepic.",
    altEs: "Panel museográfico con la imagen a gran escala de un niño de traje oscuro y fotografías antiguas de calles de Tepic.", altEn: "Exhibition panel with a large-scale image of a boy in a dark suit and old photographs of Tepic streets." },
  { file: "retrato-nervo-1900.jpg", w: 822, h: 1096,
    es: "Amado Nervo, hacia 1900. Reproducción enmarcada.", en: "Amado Nervo, c. 1900. Framed reproduction.",
    altEs: "Retrato enmarcado en tonos sepia de Amado Nervo, con la leyenda «Amado Nervo, hacia 1900».", altEn: "Sepia framed portrait of Amado Nervo captioned “Amado Nervo, hacia 1900”." },
  { file: "vitrina-ediciones.jpg", w: 822, h: 1461,
    es: "Vitrina con ediciones antiguas y el texto «En busca de la serenidad».", en: "Display case with early editions and the text “En busca de la serenidad”.",
    altEs: "Dos vitrinas de acrílico con libros antiguos y, debajo, un panel rojo con texto museográfico.", altEn: "Two acrylic display cases with old books and a red museum text panel below." },
  { file: "panel-paris.jpg", w: 822, h: 462,
    es: "«El sueño anhelado: París». Panel museográfico.", en: "“El sueño anhelado: París”. Exhibition panel.",
    altEs: "Muro con la frase «El sueño anhelado: París», una fotografía de la Torre Eiffel y varias piezas enmarcadas.", altEn: "Wall with the phrase “El sueño anhelado: París”, a photograph of the Eiffel Tower and several framed pieces." },
  { file: "tepic-antiguo.jpg", w: 822, h: 616,
    es: "Vista antigua de una calle con portales y toldos en Tepic.", en: "Old view of an arcaded street with awnings in Tepic.",
    altEs: "Fotografía antigua en sepia de una calle con portales, toldos y personas, con cerros al fondo.", altEn: "Old sepia photograph of an arcaded street with awnings and people, with hills behind." },
  { file: "monumento-nervo.jpg", w: 822, h: 1096,
    es: "Monumento a Amado Nervo con placa del CXXV aniversario de su natalicio.", en: "Monument to Amado Nervo with a plaque for the 125th anniversary of his birth.",
    altEs: "Escultura dorada del poeta sobre una base de piedra con una placa conmemorativa, bajo un cielo con nubes.", altEn: "Golden sculpture of the poet on a stone base with a commemorative plaque, under a cloudy sky." },
  { file: "pasillo-exposicion.jpg", w: 736, h: 1308,
    es: "Pasillo de exposición con obras en los muros. Ubicación por confirmar.", en: "Exhibition hallway with works on the walls. Location to be confirmed.",
    altEs: "Pasillo con piso de madera, tragaluz y pinturas enmarcadas a ambos lados.", altEn: "Hallway with a wooden floor, skylight and framed paintings on both sides." },
  { file: "sala-vitrinas-retratos.jpg", w: 736, h: 981,
    es: "Sala con vitrinas y retratos enmarcados. Ubicación por confirmar.", en: "Room with display cases and framed portraits. Location to be confirmed.",
    altEs: "Sala con techo de madera, retratos enmarcados en los muros y vitrinas con documentos.", altEn: "Room with a wooden ceiling, framed portraits on the walls and display cases with documents." }
];

Object.assign(TEXT.es, {
  altPortrait: "Retrato en tonos sepia de Amado Nervo, con bigote y barba, vestido con saco; la leyenda dice «Amado Nervo, hacia 1900».",
  altTepic: "Fotografía antigua en sepia de una calle de Tepic con portales, toldos y personas.",
  capTepic: "Tepic a finales del siglo XIX o principios del XX (fecha por confirmar). Fotografía exhibida en el museo."
});
Object.assign(TEXT.en, {
  altPortrait: "Sepia portrait of Amado Nervo, with a moustache and beard, wearing a jacket; the caption reads “Amado Nervo, hacia 1900”.",
  altTepic: "Old sepia photograph of a Tepic street with arcades, awnings and people.",
  capTepic: "Tepic in the late 19th or early 20th century (date to be confirmed). Photograph displayed at the museum."
});

Object.assign(TEXT.es, {
  navHome: "Inicio", navVideo: "Video", tourTitle: "Video del recorrido", tourSub: "Conoce el Museo Casa Amado Nervo en un breve recorrido en video.", tourBtn: "▶ Ver video del recorrido", navSources: "Fuentes", pagerPrev: "Anterior", pagerNext: "Siguiente", crumbAria: "Ruta de navegación",
  idxEyebrow: "Índice", idxTitle: "Explora la guía", idxIntro: "Cada tema tiene su propia página. Elige por dónde empezar.",
  idxMuseum: "Historia de la casa natal, datos del museo y actividades.",
  idxNervo: "Biografía, línea del tiempo, obras y curiosidades del escritor.",
  idxRooms: "Las cuatro salas del recorrido y las etapas de su vida.",
  idxCollection: "Fotografías, manuscritos y mobiliario; lo documentado y lo observado.",
  idxGallery: "Galería fotográfica y espacio para el video del recorrido.",
  idxVisit: "Planea un recorrido temático y consulta horarios, costo, contacto y mapa.",
  idxSources: "De dónde proviene cada dato y cómo leer las etiquetas."
});
Object.assign(TEXT.en, {
  navHome: "Home", navVideo: "Video", tourTitle: "Museum tour video", tourSub: "Discover the Amado Nervo House Museum in a short video tour.", tourBtn: "▶ Watch the tour video", navSources: "Sources", pagerPrev: "Previous", pagerNext: "Next", crumbAria: "Breadcrumb",
  idxEyebrow: "Index", idxTitle: "Explore the guide", idxIntro: "Each topic has its own page. Choose where to start.",
  idxMuseum: "History of the birth house, museum facts and activities.",
  idxNervo: "Biography, timeline, works and curiosities about the writer.",
  idxRooms: "The four rooms of the tour and the stages of his life.",
  idxCollection: "Photographs, manuscripts and furniture; what is documented and what is observed.",
  idxGallery: "Photo gallery and space for the tour video.",
  idxVisit: "Plan a thematic route and check hours, admission, contact and map.",
  idxSources: "Where each piece of information comes from and how to read the labels."
});
const PAGE_TITLE_KEY = { museo: "navMuseum", nervo: "navNervo", salas: "navRooms", coleccion: "navCollection", galeria: "navGallery", recorrido: "navVideo", visita: "navVisit", fuentes: "navSources" };
