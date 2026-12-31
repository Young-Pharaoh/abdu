export type Lang = "en" | "es" | "ar";

export const site = {
  name: "Abdu Tarek",
  fullName: "Abdelrahman Tarek",
  email: "contact@abdu.online",
  github: "https://github.com/Young-Pharaoh",
  linkedin: "https://www.linkedin.com/in/abdu-tarek/",
  repo: "https://github.com/Young-Pharaoh/abdu",
  // Final CVs on Cloudflare R2. While a language is null, its download button is not shown.
  cv: { 
      en: null,
      es: null,
      ar: null,
  } as Record<Lang, string | null>,
  // Site token from Cloudflare Web Analytics. It is public. While null, visits are not counted.
  analyticsToken: "5fd43c59ef2a47ba98893c068b7cd699" as string | null,
};
