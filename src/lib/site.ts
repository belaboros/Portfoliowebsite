import { getEntry } from 'astro:content';

/** The texts and links of the website from `site.yaml`. */
export async function getSite() {
  const entry = await getEntry('site', 'site');
  if (!entry) throw new Error('The content folder has no site.yaml.');
  return entry.data;
}

/** An address on this website, for a path without a leading slash. */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.split('/').map(encodeURIComponent).join('/')}`;
}
