import type { Lang } from "../data/site";
import { ar } from "./ar";
import { en, type Copy } from "./en";
import { es } from "./es";

export const copy = { en, es, ar } satisfies Record<Lang, Copy>;
export const langs = Object.keys(copy) as Lang[];
/** Path of a page in a language: English at the root, the others under their code, such as /es/. */
export const path = (lang: Lang, page = "") => `${lang === "en" ? "" : `/${lang}`}/${page}`;
