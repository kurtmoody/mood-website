/**
 * Content collections. Services and case studies are Markdown files in src/content/, so a light CMS
 * (e.g. Keystatic or Decap, writing the same files to Git) can be added later without changing pages.
 * Rules carried over from the earlier build: never invent copy; unconfirmed claims stay out (YAML comments
 * mark where they go); drafts never appear on the site.
 */
import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const services = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/services" }),
  schema: z.object({
    name: z.string(),
    order: z.number(),
    tag: z.string(),
    heading: z.string(),
    metaTitle: z.string(),
    metaDescription: z.string(),
    summary: z.string(),
    lead: z.string(),
    included: z.array(z.string()).default([]),
    process: z.string(),
    steps: z.array(z.string()).default([]),
    proof: reference("work").nullable().default(null),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    todo: z.array(z.string()).default([]),
  }),
});

const work = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/work" }),
  schema: ({ image }) =>
    z.object({
      client: z.string(),
      order: z.number(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(true),
      services: z.array(z.string()).default([]),
      heading: z.string(),
      metaTitle: z.string(),
      metaDescription: z.string(),
      summary: z.string(),
      result: z.object({ figure: z.string(), line: z.string() }).nullable().default(null),
      quote: z.object({ text: z.string(), name: z.string(), role: z.string(), confirmed: z.boolean().default(false) }).nullable().default(null),
      cover: z.object({ src: image(), alt: z.string() }).optional(),
      gallery: z.array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() })).default([]),
      todo: z.array(z.string()).default([]),
    }),
});

export const collections = { services, work };
