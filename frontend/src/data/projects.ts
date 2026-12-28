// Language-neutral facts. tests/profile.test.mjs checks them against abdu-profile.md:
// `heading` must start a project section there, and every `stack` entry must appear in it.
export interface Project {
  slug: string;
  heading: string;
  name: string;
  stack: string[];
  featured: boolean;
  /** What the characters become beside it. See scripts/figures.ts. */
  figure: string;
  source?: string;
  live?: string;
}

export const projects = [
  {
    slug: "skillswap", heading: "SkillSwap", name: "SkillSwap", featured: true, figure: "swap",
    stack: ["Java", "Jakarta Servlets", "Hibernate", "PostgreSQL", "Azure DevOps"],
    live: "https://skillswap-ejhyceeyg8d8b9gy.brazilsouth-01.azurewebsites.net/skillswap-1.0-SNAPSHOT/",
  },
  {
    slug: "braillescript", heading: "BrailleScript", name: "BrailleScript", featured: true, figure: "braille",
    stack: ["Python", "FastAPI", "React", "Docker", "nginx"],
    source: "https://github.com/Young-Pharaoh/braillescript",
  },
  {
    slug: "inventory", heading: "Inventory System", name: "Inventory System", featured: true, figure: "crates",
    stack: ["Python", "PySide6", "SQLAlchemy", "SQLite", "pytest"],
    source: "https://github.com/Young-Pharaoh/pos",
  },
  { slug: "vinyl", heading: "Vinyl Web Store", name: "Vinyl Web Store", featured: false, figure: "record", stack: ["Java", "JSP", "JPA", "MySQL", "Docker"] },
  { slug: "hellocode", heading: "HelloCode", name: "HelloCode", featured: false, figure: "heart", stack: ["Java", "JavaFX", "Scene Builder", "Apache Maven"] },
  { slug: "sigprovent", heading: "SIGPROVENT", name: "SIGPROVENT", featured: false, figure: "bars", stack: ["JavaScript", "Node.js", "Express.js", "MongoDB"] },
] as const satisfies readonly Project[];

export type Slug = (typeof projects)[number]["slug"];
