import { resolve } from 'node:path';

/** The folder with everything that is edited to change the website. Tests set CONTENT_DIR. */
export const contentDir = resolve(process.env.CONTENT_DIR ?? 'content');
