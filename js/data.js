// Todo el contenido del portafolio vive aquí. Añadir un trabajo = añadir un objeto a PROJECTS.
// pillar: juegos | web | software  (decide el color del hilo y la sección).
// img: ruta en /img, o null para que se teja una portada a partir del id
// gallery: más capturas ('shots/x' = img/shots/x.webp, o una URL) y vídeos ({ src, poster }) para la ficha
// links: { play, live, repo, itch }
// role (en es/en): qué hice y cuál fue el reto técnico; sale en la tarjeta y en la ficha
// stats (en es/en): cifras medidas, [número, etiqueta]
// lab: true → sin capturas todavía; va al grupo plegado "Lab / En curso" al final de su sección, no como tarjeta
// featured: true → la tarjeta ocupa dos columnas

window.PILLARS = [
  { id: 'juegos', color: 'var(--cochinilla)',
    es: { name: 'Juegos', blurb: 'Proyectos en C# y Unity: juegos 2D, sistemas de juego y herramientas de editor desarrollados durante mi formación académica y proyectos personales.' },
    en: { name: 'Games', blurb: 'C# and Unity projects: 2D games, gameplay systems and editor tools developed during my academic training and personal projects.' } },
  { id: 'web', color: 'var(--maiz)',
    es: { name: 'Web', blurb: 'Sitios y landing pages con movimiento con propósito: física sobre el scroll, modelos 3D en el navegador y fondos calculados en la GPU.' },
    en: { name: 'Web', blurb: 'Sites and landing pages where motion has a reason: physics on scroll, 3D in the browser and GPU-computed backgrounds.' } },
  { id: 'software', color: 'var(--chilca)',
    es: { name: 'Software', blurb: 'Herramientas y utilidades de software: scripts, procesamiento de datos y soluciones a problemas técnicos concretos.' },
    en: { name: 'Software', blurb: 'Software tools and utilities: scripts, data processing and solutions to concrete technical problems.' } },
];

// ───────────── HABILIDADES (desde Datos_Cv.txt) ─────────────
window.SKILLS = {
  es: {
    title: 'Habilidades técnicas',
    subtitle: 'Nivel Junior — en crecimiento constante',
    list: ['Unity development', 'Unreal Engine (introductorio)', 'Lógica de programación', 'C#', 'C++'],
    strengths: {
      title: 'Fortalezas clave',
      items: [
        'Ideas creativas e innovadoras de gameplay',
        'Aprendizaje rápido',
        'Alta adaptabilidad',
        'Liderazgo',
        'Colaboración en equipo',
      ],
    },
  },
  en: {
    title: 'Technical Skills',
    subtitle: 'Junior level — constantly growing',
    list: ['Unity development', 'Introductory Unreal Engine', 'Programming logic', 'C#', 'C++'],
    strengths: {
      title: 'Key Strengths',
      items: [
        'Creative & innovative gameplay ideas',
        'Fast learner',
        'High adaptability',
        'Leadership',
        'Strong team collaboration',
      ],
    },
  },
};

window.PROJECTS = [
  // ───────────── JUEGOS ─────────────
  { id: 'protocolo-alfa', pillar: 'juegos', featured: true, year: '2026',
    video: { loop: 'protocolo-alfa', poster: 'img/protocolo-alfa.png', alternate: true },
    img: 'protocolo-alfa.png',
    tags: ['C#', 'Unity', '2D', 'Game Design'],
    links: { repo: 'https://github.com/TamaringoExpress/PROTOCOLO_ALFA_FRACMENTADO' },
    es: { title: 'PROTOCOLO_ALFA_FRACMENTADO', status: 'Proyecto final',
      text: 'Intento de juego basado en Kingdom 2D desarrollado como proyecto final del segundo ciclo. Gestión de reino, construcción y estrategia en tiempo real.',
      role: 'Diseño y código completo. El reto: equilibrar la economía del reino con la expansión territorial y los eventos aleatorios.' },
    en: { title: 'PROTOCOLO_ALFA_FRACMENTADO', status: 'Final project',
      text: 'Kingdom 2D-inspired game developed as a final project for the second academic cycle. Kingdom management, building and real-time strategy.',
      role: 'Full design and code. The challenge: balancing kingdom economy with territorial expansion and random events.' } },

  { id: 'yoru-ga-chikazuiteimasu', pillar: 'juegos', year: '2026',
    img: 'yoru-gameplay.png',
    gallery: ['yoru-menu.png'],
    tags: ['Construct 3', '2D', 'Plataformas'],
    links: { play: 'https://www.construct.net/en/free-online-games/yoru-fa-chikazuiteimasu-81985/play' },
    es: { title: 'Yoru ga Chikazuiteimasu', status: 'Primer intento',
      text: '¡Bienvenidos a mi jueguito fachero facherín! Se hizo para una tareíta, así que es uno de mis primeros intentos. Espero que si no les gusta, encuentran fallos o tienen ideas para mejorar, me avisen y con gusto lo puedo mejorar. ¡Muchas gracias, fieras!' },
    en: { title: 'Yoru ga Chikazuiteimasu', status: 'First attempt',
      text: 'Welcome to my cool little game! It was made for a small assignment, so it is one of my first attempts. If you do not like it, find bugs or have ideas to improve it, let me know and I will gladly make it better. Thanks a lot, friends!' } },

  // ───────────── SOFTWARE ─────────────
  { id: 'tarea-basedatos', pillar: 'software', year: '2026',
    img: null, motif: 'db',
    tags: ['Wolfram Language', 'Base de Datos'],
    links: { repo: 'https://github.com/TamaringoExpress/Tarea_BaseDatos' },
    customColor: '#E8366E',
    es: { title: 'Tarea_BaseDatos', status: 'Entregado',
      text: 'Tarea de bases de datos desarrollada en Wolfram Language. Consultas, manipulación de datos y visualización.',
      role: 'Diseño de consultas y procesamiento de datos en Wolfram Language.' },
    en: { title: 'Tarea_BaseDatos', status: 'Delivered',
      text: 'Database assignment developed in Wolfram Language. Queries, data manipulation and visualization.',
      role: 'Query design and data processing in Wolfram Language.' } },
];

// ───────────── IA LOCAL ─────────────
window.AI_BLOCK = {
  es: {
    lead: 'Enfoque en desarrollo de videojuegos y software, con énfasis en la creatividad y el trabajo en equipo. Cada proyecto es una oportunidad para prototipar mecánicas innovadoras y llevar ideas creativas a juegos reales.',
    why: [
      ['Creatividad', 'Ideas innovadoras de gameplay y mecánicas únicas que destacan.'],
      ['Aprendizaje rápido', 'Me adapto fácilmente a nuevas tecnologías y demandas del proyecto.'],
      ['Trabajo en equipo', 'Colaboración fluida y liderazgo cuando el equipo necesita dirección.'],
    ],
    stackTitle: 'Tecnologías principales',
    flowsTitle: 'Flujo de desarrollo',
    hw: 'Estación de desarrollo local con Unity Hub, Visual Studio y Git.',
  },
  en: {
    lead: 'Focus on game and software development, with an emphasis on creativity and teamwork. Every project is an opportunity to prototype innovative mechanics and bring creative ideas to real games.',
    why: [
      ['Creativity', 'Innovative gameplay ideas and unique mechanics that stand out.'],
      ['Fast learning', 'I adapt easily to new technologies and project demands.'],
      ['Teamwork', 'Smooth collaboration and leadership when the team needs direction.'],
    ],
    stackTitle: 'Main technologies',
    flowsTitle: 'Development flow',
    hw: 'Local development workstation with Unity Hub, Visual Studio and Git.',
  },
  stack: [
    { es: 'Videojuegos', en: 'Games', items: ['Unity', 'Unreal Engine (intro)', 'C#', 'C++', 'Git'] },
    { es: 'Software', en: 'Software', items: ['C#', 'Lógica de programación', 'GitHub', 'Visual Studio'] },
    { es: 'Creatividad', en: 'Creativity', items: ['Diseño de gameplay', 'Pitching de ideas', 'Prototipado', 'Liderazgo de equipo'] },
  ],
  flows: [
    {
      id: 'plan',
      es: { title: 'Planificar', proof: ['1 issue', '= 1 tarea'],
        text: 'Cada funcionalidad parte de un issue en GitHub con criterios de aceptación claros antes de escribir código.',
        steps: [['Issue', 'GitHub', 'criterios'], ['Rama', 'git checkout -b', 'código'], ['Commit', 'mensaje claro', 'historial']] },
      en: { title: 'Plan', proof: ['1 issue', '= 1 task'],
        text: 'Every feature starts from a GitHub issue with clear acceptance criteria before writing code.',
        steps: [['Issue', 'GitHub', 'criteria'], ['Branch', 'git checkout -b', 'code'], ['Commit', 'clear message', 'history']] } },
    {
      id: 'build',
      es: { title: 'Construir', proof: ['Compilación', 'sin errores'],
        text: 'Desarrollo incremental: escribo, compilo y pruebo en ciclos cortos para detectar problemas temprano.',
        steps: [['Escribir', 'C# / Unity', 'código'], ['Compilar', 'dotnet / Unity', 'build'], ['Probar', 'Play mode / tests', 'verificación']] },
      en: { title: 'Build', proof: ['Build', 'no errors'],
        text: 'Incremental development: write, compile and test in short cycles to catch problems early.',
        steps: [['Write', 'C# / Unity', 'code'], ['Compile', 'dotnet / Unity', 'build'], ['Test', 'Play mode / tests', 'verification']] } },
    {
      id: 'ship',
      es: { title: 'Entregar', proof: ['Merge', 'a main'],
        text: 'Revisión de cambios, pull request y merge a la rama principal una vez verificados los tests.',
        steps: [['Revisar', 'diff + pruebas', 'revisión'], ['Pull Request', 'GitHub', 'aprobación'], ['Merge', 'rama principal', 'release']] },
      en: { title: 'Ship', proof: ['Merge', 'to main'],
        text: 'Change review, pull request and merge to main once tests are verified.',
        steps: [['Review', 'diff + tests', 'review'], ['Pull Request', 'GitHub', 'approval'], ['Merge', 'main branch', 'release']] } },
  ],
};

// Canales de contacto. Los vacíos no se muestran.
window.CONTACT = [
  { label: 'GitHub', href: 'https://github.com/TamaringoExpress' },
  { label: 'Email', href: 'mailto:tamaringoexpress@example.com' },
];

// CV en PDF dentro de cv/. Vacío: el botón no se muestra en la portada ni en el pie.
window.CV = '';

// ───────────── EXPERIENCIA ─────────────
// De lo más reciente a lo más antiguo. `when` vacío no se muestra.
window.EXPERIENCE = [
  { org: 'Formación propia', when: { es: 'Actualidad', en: 'Present' },
    es: { role: 'Desarrollador C# / Unity (autodidacta)',
      text: 'Desarrollo de videojuegos 2D y herramientas de software en C# y Unity. Proyectos académicos y personales publicados en GitHub.' },
    en: { role: 'C# / Unity Developer (self-taught)',
      text: '2D game development and software tools in C# and Unity. Academic and personal projects published on GitHub.' } },
  { org: 'Universidad / Instituto', when: { es: '4to semestre', en: '4th semester' },
    es: { role: 'Estudiante de Game and Simulator Design & Development',
      text: 'Curso en diseño y desarrollo de videojuegos y simuladores, con formación en Ciencias de la Computación. Actualmente expando mis habilidades hacia Unreal Engine y C++.' },
    en: { role: 'Game and Simulator Design & Development Student',
      text: 'Coursework in game and simulator design and development, with background in Computer Science. Currently expanding skills into Unreal Engine and C++.' } },
];

window.UI = {
  es: {
    'nav.juegos': 'Juegos', 'nav.web': 'Web', 'nav.software': 'Software', 'nav.exp': 'Experiencia', 'nav.method': 'Método',
    'nav.desktop': 'Escritorio', 'nav.contact': 'Contacto',
    'desk.projects': '~/desktop/proyectos', 'desk.about': 'perfil', 'desk.skills': 'skills',
    'desk.strengths': 'fortalezas', 'desk.contact': 'contacto', 'desk.shortcut': 'acceso directo',
    'task.home': '▸ inicio', 'task.projects': '▸ proyectos', 'task.contact': '▸ contacto',
    'win.close': 'cerrar', 'win.open': 'abrir', 'win.min': 'minimizar',
    'curtain.desktop': 'CARGANDO ~/escritorio', 'curtain.hero': 'VOLVIENDO A ~/hero',
    'pug.woof': '> ¡guau!',
    'hero.cv': 'Descargar CV', 'exp.title': 'Experiencia',
    'card.role': 'Mi parte', 'lab.title': 'Lab / En curso', 'lab.note': 'prototipos sin capturas todavía',
    'hero.role': 'TamaringoExpress · Game & Creative Developer',
    'hero.lead': 'TamaringoExpress — Desarrollador de videojuegos y software creativo. Unity y Unreal Engine, C# y C++. Enfoque en mecánicas innovadoras y trabajo en equipo.',
    'hero.cta': 'Ver trabajos',
    'hero.typewriter': ['Unity & C#', 'Unreal Engine & C++', 'Prototipado de mecánicas', 'Software creativo'],
    'skills.title': 'Habilidades técnicas',
    'skills.subtitle': 'Nivel Junior — en crecimiento constante',
    'skills.strengths.title': 'Fortalezas clave',
    'loom.label': 'Tejido nº',
    'loom.note': 'Se teje con código a partir de la fecha de hoy.',
    'loom.again': 'Tejer otro',
    'threads.title': 'Tres hilos',
    'threads.projects': 'proyectos', 'threads.flows': 'flujos',
    'link.play': 'Jugar', 'link.live': 'Ver en vivo', 'link.repo': 'Código', 'link.itch': 'itch.io',
    'link.video': 'Ver tráiler', 'player.close': 'Cerrar',
    'card.private': 'Código privado', 'card.media': 'capturas y vídeos',
    'detail.prev': 'Anterior', 'detail.next': 'Siguiente',
    'hero.stream': 'ID de flujo',
    'hero.stream.note': 'Flujo de datos en tiempo real',
    'hero.reboot': 'Reiniciar flujo',
    'error.overload': 'SOBRECARGA DEL SISTEMA // CORRUPCIÓN DE DATOS CRÍTICA',
    'error.rebooting': 'REINICIANDO SISTEMA...',
    'method.title': 'Cómo trabajo',
    'method.build.h': 'Construir con propósito',
    'method.build.p': 'Cada funcionalidad nace de un issue con criterios claros. Desarrollo en ciclos cortos: escribo, compilo y pruebo para detectar problemas temprano.',
    'method.test.h': 'Verificar antes de entregar',
    'method.test.p': 'No subo código sin probarlo primero. Cada cambio pasa por compilación, ejecución y revisión antes de hacer merge a la rama principal.',
    'method.share.h': 'Compartir el conocimiento',
    'method.share.p': 'Todo el código está en GitHub, documentado y versionado. Creo en el software abierto y en aprender construyendo en público.',
    'footer.title': 'Hablemos',
    'footer.p': '¿Un juego en Unity o Unreal, una herramienta en C# o un proyecto creativo? Escríbeme por cualquiera de estos canales.',
    'footer.made': 'Hecho a mano, sin plantillas. El tejido de arriba cambia cada día.',
  },
  en: {
    'nav.juegos': 'Games', 'nav.web': 'Web', 'nav.software': 'Software', 'nav.exp': 'Experience', 'nav.method': 'Method',
    'nav.desktop': 'Desktop', 'nav.contact': 'Contact',
    'desk.projects': '~/desktop/projects', 'desk.about': 'profile', 'desk.skills': 'skills',
    'desk.strengths': 'strengths', 'desk.contact': 'contact', 'desk.shortcut': 'shortcut',
    'task.home': '▸ home', 'task.projects': '▸ projects', 'task.contact': '▸ contact',
    'win.close': 'close', 'win.open': 'open', 'win.min': 'minimize',
    'curtain.desktop': 'LOADING ~/desktop', 'curtain.hero': 'RETURNING TO ~/hero',
    'pug.woof': '> woof!',
    'hero.cv': 'Download CV', 'exp.title': 'Experience',
    'card.role': 'My part', 'lab.title': 'Lab / In progress', 'lab.note': 'prototypes, no footage yet',
    'hero.role': 'TamaringoExpress · Game & Creative Developer',
    'hero.lead': "TamaringoExpress — Game and creative software developer. Unity and Unreal Engine, C# and C++. Focus on innovative mechanics and teamwork.",
    'hero.cta': 'See the work',
    'hero.typewriter': ['Unity & C#', 'Unreal Engine & C++', 'Gameplay prototyping', 'Creative software'],
    'skills.title': 'Technical Skills',
    'skills.subtitle': 'Junior level — constantly growing',
    'skills.strengths.title': 'Key Strengths',
    'loom.label': 'Weave no.',
    'loom.note': 'Woven by code from today\'s date.',
    'loom.again': 'Weave another',
    'threads.title': 'Three threads',
    'threads.projects': 'projects', 'threads.flows': 'flows',
    'link.play': 'Play', 'link.live': 'Live', 'link.repo': 'Code', 'link.itch': 'itch.io',
    'link.video': 'Watch trailer', 'player.close': 'Close',
    'card.private': 'Private code', 'card.media': 'shots & videos',
    'detail.prev': 'Previous', 'detail.next': 'Next',
    'hero.stream': 'Stream ID',
    'hero.stream.note': 'Real-time data stream',
    'hero.reboot': 'Reboot stream',
    'error.overload': 'SYSTEM OVERLOAD // CRITICAL_DATA_CORRUPTION',
    'error.rebooting': 'REBOOTING SYSTEM...',
    'method.title': 'How I work',
    'method.build.h': 'Build with purpose',
    'method.build.p': 'Every feature starts from an issue with clear criteria. Incremental development in short cycles: write, compile, test to catch problems early.',
    'method.test.h': 'Verify before shipping',
    'method.test.p': 'I never push code without testing it first. Every change goes through compilation, execution and review before merging to main.',
    'method.share.h': 'Share knowledge',
    'method.share.p': 'All code is on GitHub, documented and versioned. I believe in open source and learning by building in public.',
    'footer.title': 'Let\'s talk',
    'footer.p': 'A Unity or Unreal game, a C# tool or a creative project? Reach me on any of these channels.',
    'footer.made': 'Handmade, no templates. The weave up top changes every day.',
  },
};
