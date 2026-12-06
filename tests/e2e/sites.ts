import { existsSync, readdirSync } from 'node:fs';
import { sep } from 'node:path';

/** The websites that Playwright builds and serves: the real content and the fixtures. */
export const sites = {
  real: { content: 'content', port: 4401 },
  full: { content: 'tests/fixtures/full', port: 4402 },
  minimal: { content: 'tests/fixtures/minimal', port: 4403 },
  empty: { content: 'tests/fixtures/empty', port: 4404 },
};

/** The address of a page on one of the websites. */
export function at(site: keyof typeof sites, path = ''): string {
  return `http://localhost:${sites[site].port}/Portfoliowebsite/${path}`;
}

/** The paths of all details pages of a website, from its content folder. */
export function portfolioPaths(site: keyof typeof sites): string[] {
  const dir = `${sites[site].content}/portfolios`;
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .map((item) => `portfolios/${item.name}/`);
}

/** The paths of all HTML files of all mock apps of a website, from its content folder. */
export function mockAppPaths(site: keyof typeof sites): string[] {
  return portfolioPaths(site).flatMap((path) =>
    readdirSync(`${sites[site].content}/${path}app`, { recursive: true, encoding: 'utf8' })
      .map((file) => file.split(sep))
      // Hidden files are not published.
      .filter((parts) => /\.html?$/i.test(parts.at(-1)!) && !parts.some((part) => part.startsWith('.')))
      .map((parts) => `${path}app/${parts.map(encodeURIComponent).join('/')}`),
  );
}
