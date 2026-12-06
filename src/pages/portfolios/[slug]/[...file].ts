// Publishes the files in the app/ and media/ folders of each portfolio.
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import type { APIRoute, InferGetStaticPropsType } from 'astro';
import { getPortfolios } from '../../../lib/portfolios';

// The dev server needs these. GitHub Pages sets its own.
const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

export async function getStaticPaths() {
  const portfolios = await getPortfolios();
  return portfolios.flatMap(({ slug, dir, files }) =>
    files.map((file) => ({ params: { slug, file }, props: { slug, dir, file } })),
  );
}

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props: { slug, dir, file } }) => {
  const type = contentTypes[extname(file).toLowerCase()] ?? 'application/octet-stream';
  let body: Buffer = await readFile(join(dir, file));
  if (type.startsWith('text/html')) {
    const html = withNoindex(body);
    if (!html) throw new Error(`Portfolio "${slug}": ${file} has no <head> tag.`);
    body = html;
  }
  return new Response(new Uint8Array(body), { headers: { 'Content-Type': type } });
};

/** Asks search engines not to index a page. Returns null if the page has no <head>. */
function withNoindex(page: Buffer): Buffer | null {
  // latin1 maps each byte to one character, so any encoding survives unchanged.
  const html = page.toString('latin1');
  const head = /<head(\s[^>]*)?>/i.exec(html);
  if (!head) return null;

  const metaTags = html.match(/<meta\s[^>]*>/gi) ?? [];
  if (metaTags.some((tag) => /name=["']?robots\b/i.test(tag) && /noindex/i.test(tag))) return page;

  const end = head.index + head[0].length;
  return Buffer.from(`${html.slice(0, end)}<meta name="robots" content="noindex">${html.slice(end)}`, 'latin1');
}
