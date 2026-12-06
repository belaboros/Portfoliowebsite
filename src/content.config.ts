import { posix } from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { contentDir } from './lib/content-dir';

const error = (issue: { input?: unknown }) => (issue.input == null ? 'is missing' : undefined);

const text = z.string({ error }).trim().min(1, 'is missing');
const file = text.transform((path) => posix.normalize(path));
const video = file.refine((path) => /\.(mp4|webm)$/i.test(path), 'must be an .mp4 or .webm file');

const site = defineCollection({
  loader: glob({ base: contentDir, pattern: 'site.yaml' }),
  schema: z.strictObject({
    name: text,
    headline: text,
    intro: text,
    linkedin: z
      .url({ protocol: /^https$/, hostname: /(^|\.)linkedin\.com$/, error: 'must be an https://www.linkedin.com/ address' })
      .nullish(),
  }),
});

const portfolios = defineCollection({
  loader: glob({
    base: `${contentDir}/portfolios`,
    pattern: '*/index.md',
    generateId: ({ entry }) => posix.dirname(entry),
  }),
  schema: z.strictObject({
    title: text,
    domain: text,
    summary: text,
    order: z.number({ error }),
    cover: z.strictObject({ src: file, alt: text }, { error }),
    preview: video.nullish(),
    screenshots: z
      .array(z.strictObject({ src: file, alt: text, caption: text }))
      .nullish()
      .transform((list) => list ?? []),
    videos: z
      .array(z.strictObject({ src: video, caption: text, poster: file.nullish() }))
      .nullish()
      .transform((list) => list ?? []),
  }),
});

export const collections = { site, portfolios };
