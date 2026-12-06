import assert from 'node:assert/strict';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { build, copyFixture, listFiles } from './helpers.ts';

const noindex = /<meta\b(?=[^>]*\bname="robots")(?=[^>]*\bcontent="noindex")[^>]*>/g;

function buildContent(dir: string): string {
  const { ok, log, outDir } = build(join(import.meta.dirname, '../..', dir));
  assert.equal(ok, true, log);
  return outDir;
}

let full: string;
let real: string;
before(() => {
  real = buildContent('content');
  full = buildContent('tests/fixtures/full');
});

// AC15
test('mock app pages ask not to be indexed, exactly once', () => {
  for (const page of ['index.html', 'pay.html']) {
    const html = readFileSync(join(full, 'portfolios/zoo-tickets/app', page), 'utf8');
    assert.equal(html.match(noindex)?.length, 1, page);
  }
});

test('mock app and media files are published unchanged', () => {
  const source = join(import.meta.dirname, '../fixtures/full/portfolios/zoo-tickets');
  const output = join(full, 'portfolios/zoo-tickets');
  for (const file of ['app/css/app.css', 'app/pay.html', 'media/clip.webm', 'media/second screen.png']) {
    assert.ok(listFiles(output).includes(file), `${file} is missing`);
    assert.ok(readFileSync(join(output, file)).equals(readFileSync(join(source, file))), file);
  }
});

test('every page asks not to be indexed', () => {
  for (const site of [full, real]) {
    const pages = listFiles(site).filter((file) => /\.html?$/i.test(file));
    assert.ok(pages.includes('index.html') && pages.includes('404.html'), pages.join(', '));
    for (const page of pages) {
      assert.match(readFileSync(join(site, page), 'utf8'), new RegExp(noindex.source), page);
    }
  }
});

// AC13. Invented addresses in mock apps must end in example.com, example.org or example.net.
function findEmails(text: string): string[] {
  const email = /[\w.+-]+(?:@|%40|&#64;|&#x40;)(?:[a-z0-9-]+\.)+[a-z]{2,}/gi;
  const allowed = /(?:@|%40|&#64;|&#x40;)(?:[a-z0-9-]+\.)*example\.(?:com|org|net)$/i;
  const imageName = /@\d+x\.(?:png|jpe?g|webp|avif|gif|svg)$/i;
  return (text.match(email) ?? []).filter((match) => !allowed.test(match) && !imageName.test(match));
}

/** Email addresses in all text files below a folder, whatever their extension. */
function emailsIn(dir: string): string[] {
  return listFiles(dir).flatMap((file) => {
    const content = readFileSync(join(dir, file));
    // Images, videos and fonts contain zero bytes, text files don't.
    if (content.includes(0)) return [];
    return findEmails(content.toString('utf8')).map((email) => `${file}: ${email}`);
  });
}

test('the email check finds addresses in any text file', () => {
  assert.deepEqual(findEmails('a@example.com logo@2x.png b.c@mail.test d%40mail.test'), ['b.c@mail.test', 'd%40mail.test']);

  const dir = copyFixture('minimal');
  assert.deepEqual(emailsIn(dir), []);
  writeFileSync(join(dir, 'data.csv'), 'name,b.c@mail.test');
  assert.deepEqual(emailsIn(dir), ['data.csv: b.c@mail.test']);
});

test('the published files contain no email address', () => {
  assert.deepEqual(emailsIn(real), []);
});

test('the website is smaller than the 1 GB limit of GitHub Pages', () => {
  const bytes = listFiles(real).reduce((sum, file) => sum + statSync(join(real, file)).size, 0);
  assert.ok(bytes < 1_000_000_000, `${bytes} bytes`);
});
