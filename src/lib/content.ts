/**
 * The only place pages read content collections (rule from the earlier build).
 * Drafts never reach a page. Unconfirmed quotes are dropped here, so a page can't show one by mistake.
 */
import { getCollection, getEntry, type CollectionEntry } from "astro:content";

export type Work = CollectionEntry<"work">;
export type Service = CollectionEntry<"services">;

const warned = new Set<string>();
function warnOnce(key: string, msg: string) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[content] ${msg}`);
}

function clean(w: Work): Work {
  if (!w.data.cover) warnOnce(`cover:${w.id}`, `work/${w.id} has no cover image yet: a plain panel is shown instead.`);
  return { ...w, data: { ...w.data, quote: w.data.quote?.confirmed ? w.data.quote : null } };
}

export async function publishedWork(): Promise<Work[]> {
  const all = await getCollection("work", (w) => !w.data.draft);
  return all.sort((a, b) => a.data.order - b.data.order).map(clean);
}

export async function allServices(): Promise<Service[]> {
  const all = await getCollection("services");
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** A service's proof case study, only if it is published. */
export async function proofFor(s: Service): Promise<Work | null> {
  if (!s.data.proof) return null;
  const w = await getEntry(s.data.proof);
  return w && !w.data.draft ? clean(w) : null;
}

/** "Dean Gera: reframing a beauty brand…" -> "Reframing a beauty brand…" (the client name sits in the breadcrumb). */
export function headline(w: Work) {
  const h = w.data.heading.replace(new RegExp(`^${w.data.client}\\s*:\\s*`, "i"), "");
  return h.charAt(0).toUpperCase() + h.slice(1);
}

/** Split a heading so its last words can take the Calm serif italic accent: ["Branding agency", "in Malta"]. */
export function accentSplit(text: string, words = 2): [string, string] {
  const parts = text.trim().split(/\s+/);
  if (parts.length <= words) return ["", text];
  return [parts.slice(0, -words).join(" ") + " ", parts.slice(-words).join(" ")];
}

/* ---------- projects imported from the old site ---------- */
export type Project = CollectionEntry<"projects">;

export async function allProjects(): Promise<Project[]> {
  const all = await getCollection("projects", (p) => !p.data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Filter groups on the Work page, in the old site's order. */
export const SERVICE_TYPES = ["Brand Development", "Social Media", "Web"];
export const CLIENT_TYPES = ["Personal Care", "Home & Leisure", "Financial & Business", "Food & Beverages"];

export interface WorkCard {
  href: string;
  title: string;
  client: string;
  summary: string;
  cover: ImageMetadata | null;
  coverAlt: string;
  serviceType: string[];
  clientType: string[];
  caseStudy: boolean;
}

/** Everything on the Work page: the written-up case studies first, then every project, newest first. */
export async function workCards(): Promise<WorkCard[]> {
  const cases = (await publishedWork()).map((w) => ({
    href: `/work/${w.id}/`, title: headline(w), client: w.data.client, summary: w.data.summary,
    cover: w.data.cover?.src ?? null, coverAlt: w.data.cover?.alt ?? "", serviceType: w.data.serviceType, clientType: w.data.clientType, caseStudy: true,
  }));
  const projects = (await allProjects()).map((p) => ({
    href: `/work/${p.id}/`, title: p.data.title, client: p.data.client, summary: p.data.summary,
    cover: p.data.cover, coverAlt: p.data.coverAlt, serviceType: p.data.serviceType, clientType: p.data.clientType, caseStudy: false,
  }));
  return [...cases, ...projects];
}
