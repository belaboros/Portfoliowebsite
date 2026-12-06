import assert from 'node:assert/strict';
import { cpSync, existsSync, readFileSync, renameSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, copyFixture } from './helpers.ts';

const slug = 'parcel-desk';

/** Builds the minimal fixture after a change and returns the failed build's log. */
function failedBuild(change: (portfolioDir: string, contentDir: string) => void): string {
  const content = copyFixture('minimal');
  change(join(content, 'portfolios', slug), content);
  const { ok, log } = build(content);
  assert.equal(ok, false, `The build should fail, but passed:\n${log}`);
  return log;
}

function editIndex(dir: string, edit: (text: string) => string) {
  const file = join(dir, 'index.md');
  const before = readFileSync(file, 'utf8');
  const after = edit(before);
  assert.notEqual(after, before, 'The edit changed nothing');
  writeFileSync(file, after);
}

// AC19
for (const field of ['title', 'domain', 'summary', 'cover']) {
  test(`a portfolio without ${field} fails the build`, () => {
    const pattern = new RegExp(`^${field}:.*\\n(  .*\\n)*`, 'm');
    const log = failedBuild((dir) => editIndex(dir, (text) => text.replace(pattern, '')));
    assert.match(log, new RegExp(slug));
    assert.match(log, new RegExp(`${field}.*is missing`));
  });
}

test('an empty title counts as missing', () => {
  const log = failedBuild((dir) => editIndex(dir, (text) => text.replace(/^title:.*/m, 'title:')));
  assert.match(log, new RegExp(slug));
  assert.match(log, /title.*is missing/);
});

test('a portfolio without a long description fails the build', () => {
  const log = failedBuild((dir) =>
    editIndex(dir, (text) => text.slice(0, text.lastIndexOf('---') + 4)),
  );
  assert.match(log, new RegExp(`${slug}.*long description`));
});

test('a portfolio without a mock app fails the build', () => {
  const log = failedBuild((dir) => rmSync(join(dir, 'app'), { recursive: true }));
  assert.match(log, new RegExp(`${slug}.*app/index\\.html`));
});

test('a portfolio without index.md fails the build', () => {
  const log = failedBuild((dir) => rmSync(join(dir, 'index.md')));
  assert.match(log, new RegExp(`${slug}.*index\\.md`));
});

test('a missing cover file fails the build', () => {
  const log = failedBuild((dir) => rmSync(join(dir, 'media/cover.png')));
  assert.match(log, new RegExp(`${slug}.*media/cover\\.png`));
});

test('a misspelled field fails the build', () => {
  const log = failedBuild((dir) =>
    editIndex(dir, (text) => text.replace('order: 1', 'order: 1\nscreenshot: []')),
  );
  assert.match(log, new RegExp(slug));
  assert.match(log, /"screenshot"/);
});

test('an invalid folder name fails the build', () => {
  const log = failedBuild((dir) => renameSync(dir, join(dir, '../Parcel Desk')));
  assert.match(log, /Parcel Desk.*lowercase/);
});

test('a mock app page without <head> fails the build', () => {
  const log = failedBuild((dir) => writeFileSync(join(dir, 'app/other.html'), '<p>No head</p>'));
  assert.match(log, new RegExp(`${slug}.*app/other\\.html.*<head>`));
});

test('a website without a name fails the build', () => {
  const log = failedBuild((_, content) =>
    writeFileSync(join(content, 'site.yaml'), 'headline: A\nintro: B\n'),
  );
  assert.match(log, /site/);
  assert.match(log, /name.*is missing/);
});

// AC20
test('a video over 25 MB fails the build, one of exactly 25 MB passes', () => {
  const content = copyFixture('minimal');
  const video = join(content, 'portfolios', slug, 'media/big.mp4');
  writeFileSync(video, '');

  truncateSync(video, 25_000_001);
  const tooLarge = build(content);
  assert.equal(tooLarge.ok, false);
  assert.match(tooLarge.log, new RegExp(`${slug}.*media/big\\.mp4.*25 MB`));

  truncateSync(video, 25_000_000);
  const largest = build(content);
  assert.equal(largest.ok, true, largest.log);
});

for (const file of ['app/big.MOV', 'app/big.m4v', 'big.mp4']) {
  test(`the size limit covers ${file}`, () => {
    const log = failedBuild((dir) => {
      writeFileSync(join(dir, file), '');
      truncateSync(join(dir, file), 25_000_001);
    });
    assert.ok(log.includes(`Portfolio "${slug}": the video ${file} is larger than the limit of 25 MB.`), log);
  });
}

// AC18
test('a new portfolio folder is enough to publish a portfolio', () => {
  const content = copyFixture('full');
  const added = join(content, 'portfolios/new-one');
  cpSync(join(copyFixture('minimal'), 'portfolios', slug), added, { recursive: true });
  editIndex(added, (text) => text.replace('title: Parcel desk', 'title: The new one'));

  const { ok, log, outDir } = build(content);
  assert.equal(ok, true, log);
  const page = (path: string) => readFileSync(join(outDir, path), 'utf8');
  assert.match(page('index.html'), /href="\/Portfoliowebsite\/portfolios\/new-one\/"[^>]*>The new one</);
  assert.match(page('portfolios/new-one/index.html'), /The new one/);
  assert.match(page('portfolios/new-one/demo/index.html'), /src="\/Portfoliowebsite\/portfolios\/new-one\/app\/index\.html"/);
  assert.match(page('portfolios/new-one/app/index.html'), /App start page/);
  assert.ok(existsSync(join(outDir, 'portfolios/new-one/media/cover.png')));
});
