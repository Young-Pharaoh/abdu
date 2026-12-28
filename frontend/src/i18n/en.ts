import type { Slug } from "../data/projects";

export interface Copy {
  htmlLang: string;
  dir: "ltr" | "rtl";
  name: string;
  /** What separates the items of a list inside a line. */
  comma: string;
  title: string;
  description: string;
  skip: string;
  nav: { projects: string; skills: string; experience: string; certifications: string; contact: string; cv: string; home: string };
  /** The link that other languages show to this one. */
  switchLang: { label: string; aria: string };
  theme: { toLight: string; toDark: string };
  clock: string;
  intro: { skip: string; skipTouch: string };
  /** Commands shown in the terminal windows. `projects` is a folder name. */
  cmd: { who: string; about: string; projects: string; experience: string; skills: string; certifications: string; learning: string; me: string; contact: string };
  portrait: { alt: string; flip: string; back: string; title: string; rows: [string, string][] };
  facts: [string, string][];
  about: { title: string; role: string; intro: string; open: string };
  experience: { title: string; before: string; after: string; result: string; body: string; dates: string };
  certifications: { title: string; items: [string, string][] };
  projects: { title: string; detail: string; list: string; keys: string; caseStudy: string; source: string; live: string; items: Record<Slug, { what: string; mine: string }> };
  skills: { title: string; head: [string, string, string]; rows: [string, string, string][] };
  me: { title: string; why: string; learningTitle: string; learning: string[]; outside: string };
  contact: { title: string; body: string };
  caseStudy: { back: string; stack: string; links: string; next: string };
  footer: { rights: string; source: string };
  notFound: { title: string; body: string; home: string };
}

export const en: Copy = {
  htmlLang: "en",
  dir: "ltr",
  name: "Abdu Tarek",
  comma: ", ",
  title: "Abdu Tarek, Software Engineer (Backend & Cloud)",
  description: "Software engineering student in Quito who builds backend systems in Java and Python and automates work that used to take days.",
  skip: "Skip to content",
  nav: { projects: "Projects", skills: "Skills", experience: "Experience", certifications: "Certifications", contact: "Contact", cv: "Download CV", home: "Home" },
  switchLang: { label: "English", aria: "View this page in English" },
  theme: { toLight: "Light mode", toDark: "Dark mode" },
  clock: "Quito",
  intro: { skip: "Click or press any key to skip", skipTouch: "Tap to skip" },
  cmd: { who: "neofetch", about: "cat about.md", projects: "projects/", experience: "cat experience/iqvia.md", skills: "column -t skills.txt", certifications: "ls certifications/", learning: "ls learning/", me: "cat why.md", contact: "cat contact.txt" },
  portrait: {
    alt: "ASCII portrait of Abdu Tarek, wearing glasses and a beard",
    flip: "Show how this site runs",
    back: "Show the portrait",
    title: "How this site runs",
    rows: [["Pages", "Astro, static"], ["Hosting", "Amazon S3 and CloudFront"], ["DNS, CV files", "Cloudflare"], ["Infrastructure", "Terraform"], ["Deploys", "GitHub Actions"]],
  },
  facts: [["Role", "Software Engineer, Backend & Cloud"], ["Full name", "Abdelrahman Tarek"], ["Education", "Software Engineering, EPN"], ["Graduating", "Late 2027 or early 2028"], ["Location", "Quito, Ecuador (UTC−5)"], ["Languages", "Arabic, English, Spanish"], ["Certified", "AWS Cloud Practitioner, AWS AI Practitioner, PCAP"], ["Stack", "Java, Jakarta Servlets, Python, FastAPI, PostgreSQL, Docker, Azure DevOps"]],
  about: {
    title: "About",
    role: "Software Engineer, Backend & Cloud",
    intro: "I'm a software engineering student in Quito. I build backend systems and automate the tedious parts of other people's work, mostly in Java and Python.",
    open: "", //"Open to full-time backend and cloud roles, remote or in Quito."
  },
  experience: {
    title: "Experience at IQVIA",
    before: "days", after: "minutes", result: "10,000+ records,",
    body: "As a data verification and automation intern, I built the Python geospatial tool that automated checks on the company's national database.",
    dates: "April to September 2026",
  },
  certifications: {
    title: "Certifications",
    items: [["AI Practitioner", "AWS Certified"], ["Cloud Practitioner", "AWS Certified"], ["PCAP, Python", "OpenEDG Python Institute"], ["English C2", "EF SET, 73/100"]],
  },
  projects: {
    title: "Projects", detail: "Project details", list: "Projects", keys: "j / k to move",
    caseStudy: "Read the case study", source: "Source code", live: "Live app (in Spanish)",
    items: {
      skillswap: { what: "A web platform where people list the skills they can teach and the ones they want to learn, then find each other.", mine: "Team project. I set up the Azure DevOps pipeline that tests and deploys it, connected it to its database, and built the skills data model." },
      braillescript: { what: "Turns Spanish text into Braille you can see on screen, export as PNG or PDF, or print in reverse to punch by hand.", mine: "Team coursework. I designed and built the API, the interface and the container setup." },
      inventory: { what: "A desktop inventory and sales app for a small family shop, in Spanish and Arabic with a full right-to-left layout.", mine: "Solo project, with more than 100 tests that run against real databases." },
      vinyl: { what: "An online store for browsing and buying vinyl records.", mine: "University project built with servlets and JSP on an MVC architecture, with products and orders stored through JPA." },
      hellocode: { what: "A gamified desktop app for learning programming languages, inspired by Duolingo and Mimo.", mine: "Team project with 14 contributors. I designed and developed the JavaFX interface." },
      sigprovent: { what: "A system for managing production and sales.", mine: "I built the entire backend: the REST API, the data model, validation and error handling." },
    },
  },
  skills: {
    title: "Skills",
    head: ["Area", "Tools", "Where I used them"],
    rows: [
      ["Backend", "Java, Jakarta Servlets, Hibernate, FastAPI, Node.js", "SkillSwap, BrailleScript, SIGPROVENT"],
      ["Data", "PostgreSQL, MySQL, SQLite, MongoDB", "SkillSwap, Vinyl Web Store, Inventory System, SIGPROVENT"],
      ["Delivery", "Azure DevOps, Docker, Docker Compose, nginx", "SkillSwap, BrailleScript"],
      ["Automation", "Python, geospatial visualization, pytest", "IQVIA, Inventory System"],
      ["Cloud", "Azure App Service, AWS", "SkillSwap, two AWS certifications, this site"],
    ],
  },
  me: {
    title: "Why I do this",
    why: "I like the logical side of things, and I like solving business problems with code. Owning servers has become very expensive, so knowing how to host something and let it scale is one of the most useful things I can offer.",
    learningTitle: "Learning now",
    learning: ["Go", "Terraform", "Kubernetes", "Cloud, in more depth", "AI and ML, and where LLMs help with real work"],
    outside: "Away from the keyboard I play chess, read books and watch movies",
  },
  contact: { title: "Contact", body: "Email is the quickest way to reach me. I reply in English, Spanish or Arabic." },
  caseStudy: { back: "All projects", stack: "Stack", links: "Links", next: "Next project" },
  footer: { rights: "All rights reserved.", source: "How this site is built" },
  notFound: { title: "Page not found", body: "There's nothing at this address. It may have moved.", home: "Go to the home page" },
};
