import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const collections = {
  cases: defineCollection({
    loader: glob({ pattern: "*/*.md", base: "./src/content/cases" }),
    schema: ({ image }) =>
      z.object({
        summary: z.string(),
        images: z.array(z.object({ src: image(), alt: z.string(), caption: z.string() })),
      }),
  }),
};
