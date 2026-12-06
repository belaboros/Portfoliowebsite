import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { contentDir } from './content-dir';

export interface Portfolio {
  slug: string;
  data: CollectionEntry<'portfolios'>['data'];
  entry: CollectionEntry<'portfolios'>;
  /** The folder on disk. */
  dir: string;
  /** Published files in `app/` and `media/`, relative to the folder. */
  files: string[];
}

const MAX_VIDEO_BYTES = 25_000_000;
const VIDEO_FILE = /\.(mp4|m4v|webm|mov|ogv|avi|mkv|wmv|mpe?g)$/i;

/** All portfolios in the order of the home page. Throws if one has a problem. */
export async function getPortfolios(): Promise<Portfolio[]> {
  const root = join(contentDir, 'portfolios');
  if (!existsSync(root)) return [];

  const entries = new Map((await getCollection('portfolios')).map((entry) => [entry.id, entry]));
  return readdirSync(root, { withFileTypes: true })
    .filter((item) => item.isDirectory() && !item.name.startsWith('.'))
    .map((item) => checkPortfolio(item.name, join(root, item.name), entries.get(item.name)))
    .sort((a, b) => a.data.order - b.data.order || (a.slug < b.slug ? -1 : 1));
}

function checkPortfolio(
  slug: string,
  dir: string,
  entry: CollectionEntry<'portfolios'> | undefined,
): Portfolio {
  const fail = (problem: string): never => {
    throw new Error(`Portfolio "${slug}": ${problem}`);
  };

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    fail('the folder name may only contain lowercase letters, digits and single hyphens.');
  }
  if (!entry) return fail('index.md is missing.');
  if (!entry.body?.trim()) fail('the long description is missing (the text below the fields in index.md).');

  const files = ['app', 'media'].flatMap((folder) => listFiles(join(dir, folder), dir));
  if (!files.includes('app/index.html')) fail('the mock app is missing (app/index.html).');

  const { data } = entry;
  const references = [
    data.cover.src,
    data.preview,
    ...data.screenshots.map((shot) => shot.src),
    ...data.videos.flatMap((video) => [video.src, video.poster]),
  ].filter((path) => path != null);
  for (const path of references) {
    if (!files.includes(path)) {
      fail(`the file ${path} does not exist. Files must be in media/ and spelled the same, including capital letters.`);
    }
  }

  // The whole folder, because videos outside app/ and media/ also end up in the repo.
  for (const file of listFiles(dir, dir)) {
    if (VIDEO_FILE.test(file) && statSync(join(dir, file)).size > MAX_VIDEO_BYTES) {
      fail(`the video ${file} is larger than the limit of 25 MB.`);
    }
  }

  return { slug, data, entry, dir, files };
}

/** Files below a folder, without hidden ones such as .DS_Store. */
function listFiles(folder: string, root: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((item) => !item.name.startsWith('.'))
    .flatMap((item) => {
      const path = join(folder, item.name);
      return item.isDirectory() ? listFiles(path, root) : [relative(root, path)];
    });
}
