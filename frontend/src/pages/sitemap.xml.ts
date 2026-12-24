import type { APIRoute } from "astro";
import { projects } from "../data/projects";
import { path } from "../i18n";

export const GET: APIRoute = ({ site }) => {
  const pages = ["", ...projects.filter((p) => p.featured).map((p) => `projects/${p.slug}/`)];
  const urls = pages.flatMap((page) => (["en", "es"] as const).map((lang) => `<url><loc>${new URL(path(lang, page), site)}</loc></url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>\n`, { headers: { "content-type": "application/xml" } });
};
