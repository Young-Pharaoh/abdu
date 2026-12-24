import type { Lang } from "../data/site";
import { en } from "./en";
import { es } from "./es";

export const copy = { en, es } satisfies Record<Lang, unknown>;
export const other = (lang: Lang): Lang => (lang === "en" ? "es" : "en");
/** Path of a page in a language: English at the root, Spanish under /es/. */
export const path = (lang: Lang, page = "") => `${lang === "es" ? "/es" : ""}/${page}`;
