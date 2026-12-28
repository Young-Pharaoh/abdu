import type { Copy } from "./en";

export const es: Copy = {
  htmlLang: "es",
  title: "Abdu Tarek, Ingeniero de Software (Backend y Cloud)",
  description: "Estudiante de Ingeniería de Software en Quito. Construyo sistemas backend en Java y Python y automatizo trabajo que antes tomaba días.",
  skip: "Ir al contenido",
  nav: { projects: "Proyectos", skills: "Habilidades", experience: "Experiencia", certifications: "Certificaciones", contact: "Contacto", cv: "Descargar CV", home: "Inicio" },
  switchLang: { label: "English", aria: "View this page in English" },
  theme: { toLight: "Modo claro", toDark: "Modo oscuro" },
  clock: "Quito",
  intro: { skip: "Haz clic o presiona una tecla para saltar", skipTouch: "Toca para saltar" },
  cmd: { who: "neofetch", about: "cat sobre-mi.md", projects: "proyectos/", experience: "cat experiencia/iqvia.md", skills: "column -t habilidades.txt", certifications: "ls certificaciones/", learning: "ls aprendiendo/", me: "cat por-que.md", contact: "cat contacto.txt" },
  portrait: {
    alt: "Retrato ASCII de Abdu Tarek, con lentes y barba",
    flip: "Ver cómo funciona este sitio",
    back: "Ver el retrato",
    title: "Cómo funciona este sitio",
    rows: [["Páginas", "Astro, estáticas"], ["Hosting", "Amazon S3 y CloudFront"], ["DNS y CV", "Cloudflare"], ["Infraestructura", "Terraform"], ["Despliegues", "GitHub Actions"]],
  },
  facts: [["Rol", "Ingeniero de Software, Backend y Cloud"], ["Nombre", "Abdelrahman Tarek"], ["Educación", "Ingeniería de Software, EPN"], ["Graduación", "Fines de 2027 o inicios de 2028"], ["Ubicación", "Quito, Ecuador (UTC−5)"], ["Idiomas", "Árabe, inglés, español"], ["Certificados", "AWS Cloud Practitioner, AWS AI Practitioner, PCAP"], ["Tecnologías", "Java, Jakarta Servlets, Python, FastAPI, PostgreSQL, Docker, Azure DevOps"]],
  about: {
    title: "Sobre mí",
    role: "Ingeniero de Software, Backend y Cloud",
    intro: "Estudio Ingeniería de Software en Quito. Construyo sistemas backend y automatizo las partes tediosas del trabajo de otras personas, sobre todo en Java y Python.",
    open: "", // "Busco un puesto de tiempo completo en backend o cloud, remoto o en Quito."
  },
  experience: {
    title: "Experiencia en IQVIA",
    before: "días", after: "minutos", result: "Más de 10.000 registros,",
    body: "Como pasante de verificación y automatización de datos, desarrollé la herramienta geoespacial en Python que automatizó la revisión de la base de datos nacional de la empresa.",
    dates: "Abril a septiembre de 2026",
  },
  certifications: {
    title: "Certificaciones",
    items: [["AI Practitioner", "AWS Certified"], ["Cloud Practitioner", "AWS Certified"], ["PCAP, Python", "OpenEDG Python Institute"], ["Inglés C2", "EF SET, 73/100"]],
  },
  projects: {
    title: "Proyectos", detail: "Detalles del proyecto", list: "Proyectos", keys: "j / k para moverse",
    caseStudy: "Leer el caso de estudio", source: "Código fuente", live: "Aplicación en línea",
    items: {
      skillswap: { what: "Una plataforma web donde las personas registran las habilidades que pueden enseñar y las que quieren aprender, y se encuentran entre sí.", mine: "Proyecto en equipo. Configuré el pipeline de Azure DevOps que la prueba y la despliega, la conecté a su base de datos y construí el modelo de datos de habilidades." },
      braillescript: { what: "Convierte texto en español a Braille para verlo en pantalla, exportarlo como PNG o PDF, o imprimirlo en espejo y perforarlo a mano.", mine: "Trabajo universitario en equipo. Diseñé y construí la API, la interfaz y la configuración de contenedores." },
      inventory: { what: "Una aplicación de escritorio de inventario y ventas para una pequeña tienda familiar, en español y árabe, con diseño completo de derecha a izquierda.", mine: "Proyecto individual, con más de 100 pruebas que se ejecutan sobre bases de datos reales." },
      vinyl: { what: "Una tienda en línea para explorar y comprar discos de vinilo.", mine: "Proyecto universitario hecho con servlets y JSP sobre una arquitectura MVC, con productos y pedidos guardados mediante JPA." },
      hellocode: { what: "Una aplicación de escritorio gamificada para aprender lenguajes de programación, inspirada en Duolingo y Mimo.", mine: "Proyecto en equipo con 14 contribuyentes. Diseñé y desarrollé la interfaz en JavaFX." },
      sigprovent: { what: "Un sistema para gestionar la producción y las ventas.", mine: "Construí todo el backend: la API REST, el modelo de datos, la validación y el manejo de errores." },
    },
  },
  skills: {
    title: "Habilidades",
    head: ["Área", "Herramientas", "Dónde las usé"],
    rows: [
      ["Backend", "Java, Jakarta Servlets, Hibernate, FastAPI, Node.js", "SkillSwap, BrailleScript, SIGPROVENT"],
      ["Datos", "PostgreSQL, MySQL, SQLite, MongoDB", "SkillSwap, Vinyl Web Store, Inventory System, SIGPROVENT"],
      ["Entrega", "Azure DevOps, Docker, Docker Compose, nginx", "SkillSwap, BrailleScript"],
      ["Automatización", "Python, visualización geoespacial, pytest", "IQVIA, Inventory System"],
      ["Cloud", "Azure App Service, AWS", "SkillSwap, dos certificaciones de AWS, este sitio"],
    ],
  },
  me: {
    title: "Por qué hago esto",
    why: "Me gusta el lado lógico de las cosas y resolver problemas de negocio con código. Tener servidores propios se ha vuelto muy caro, así que saber alojar algo y hacer que escale es una de las cosas más útiles que puedo ofrecer.",
    learningTitle: "Aprendiendo ahora",
    learning: ["Go", "Terraform", "Kubernetes", "Cloud, con más profundidad", "IA y ML, y dónde los LLM ayudan en el trabajo real"],
    outside: "Fuera del teclado juego ajedrez, leo libros y ver películas.",
  },
  contact: { title: "Contacto", body: "El correo es la forma más rápida de escribirme. Respondo en español, inglés o árabe." },
  caseStudy: { back: "Todos los proyectos", stack: "Tecnologías", links: "Enlaces", next: "Siguiente proyecto" },
  footer: { rights: "Todos los derechos reservados.", source: "Cómo está hecho este sitio" },
  notFound: { title: "Página no encontrada", body: "No hay nada en esta dirección. Puede que se haya movido.", home: "Ir al inicio" },
};
