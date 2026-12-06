# Plan 0001: Portfolio website

Status: Approved <!-- Draft | Approved | Done -->
Spec: [spec.md](spec.md)

## Approach

An Astro site reads everything Bela edits from `content/` and builds static files into `dist/`. A GitHub Actions workflow builds, tests and publishes each push to `main`. The look and the sample mock app come from the [prototype](prototype/), which stays in the repo as a reference and is not published.

### Content

```
content/
  site.yaml                  name, headline, intro, linkedin (optional)
  portfolios/
    lamp-shop/               folder name = address; lowercase letters, digits, hyphens
      index.md               fields below; the Markdown text is the long description
      media/                 images and videos
      app/index.html         start page of the mock app, plus any other files it needs
```

Fields of `index.md`. Media paths are relative to the portfolio folder.

| Field | Required | Content |
|-------|----------|---------|
| `title`, `domain`, `summary` | yes | Texts; `summary` is the short description |
| `order` | yes | Number; lower comes first, equal numbers sort by folder name |
| `cover` | yes | `src`, `alt` |
| `preview` | no | Path of the preview video |
| `screenshots` | no | List of `src`, `alt`, `caption` |
| `videos` | no | List of `src`, `caption`, optional `poster` |

### Addresses, below `/Portfoliowebsite/`

| Address | Source in `src/pages/` |
|---------|------------------------|
| `/` | `index.astro` |
| `/portfolios/<slug>/` | `portfolios/[slug]/index.astro` |
| `/portfolios/<slug>/demo/` | `portfolios/[slug]/demo.astro`: bar plus iframe |
| `/portfolios/<slug>/app/…`, `/media/…` | `portfolios/[slug]/[...file].ts`: passes the files through |
| `404.html` | `404.astro` |

### Other files

- `astro.config.mjs`: `site`, `base: '/Portfoliowebsite'`, and output and cache folders that tests can override.
- `src/lib/content-dir.ts`: the content folder, `content` unless `CONTENT_DIR` is set.
- `src/content.config.ts`: the `portfolios` and `site` collections with their schemas. Unknown fields fail the build, so a misspelled optional field is noticed.
- `src/lib/portfolios.ts`: `getPortfolios()` returns the checked, sorted portfolios. All pages use it. Checks the schema can't do are here: every folder has an `index.md`, a valid name, a long description and `app/index.html`; every referenced file exists; no video in the folder is over 25 MB.
- `src/lib/site.ts`: returns the content of `site.yaml` and builds addresses below the subfolder.
- `src/components/Head.astro` (head with `noindex`, also used by the mock app page), `src/layouts/Page.astro` (menu, footer), `src/components/Tile.astro`, `public/favicon.svg`, `src/styles/global.css` (from the prototype).
- `tests/build/*.test.ts` (Node's test runner), `tests/e2e/*.spec.ts` (Playwright), `tests/fixtures/`.
- `.github/workflows/publish.yml`, `playwright.config.ts`, `package.json`, `tsconfig.json`, `.nvmrc`, `README.md`, `CLAUDE.md`, `.gitignore`.

### Details to get right

- Leave `trailingSlash` at its default. With `always`, the dev server returns 404 for the passed-through files (tried with Astro 7.4). Internal links still end in `/`, as GitHub Pages expects.
- `[...file].ts` sets `Content-Type` by file extension. The dev server doesn't, and CSS and SVG files need it.
- `[...file].ts` adds the `noindex` tag after `<head>` in mock app HTML files that lack it. An HTML file without `<head>` fails the build.
- The iframe has `sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"`. Without `allow-top-navigation`, a link in a mock app can't replace the page and remove the bar.
- A button inside a link is invalid HTML. In a tile, the link covers the tile through CSS, and the pause button is a sibling above it.
- A small script plays a preview only while its tile is visible, and never on its own under reduced motion. Without JavaScript the cover image stays.
- Hidden files such as `.DS_Store` are not published.
- The test servers use `astro preview --ignore-lock`. Without it, Astro allows one server per project and moves it to the background when an AI agent starts it.
- On macOS 27, Playwright's Firefox can't create its profile folder. `playwright.config.ts` gives it a home folder of its own.

## Decisions

Chosen by Bela:

- **Astro 7.** It checks content fields at build time, handles the subfolder address and sends no JavaScript by default. Rejected: Eleventy and an own build script, which need more of our own code for the same checks.
- **Publish on push to `main` with GitHub Actions.** Only a successful build and test run is deployed. Rejected: a manual button (extra step each time) and publishing from Bela's computer (depends on the machine, and built files pile up in Git history).

Made in this plan:

- **Pause button on preview videos.** The spec doesn't mention one, but WCAG 2.2 AA does: moving content that starts by itself and runs longer than 5 seconds needs a way to pause it (2.2.2). Under reduced motion the same button starts the preview.
- **Mock app in an iframe.** Any HTML works unchanged and can't clash with the website's styles. Rejected: adding the bar to each mock app page, which breaks when an app draws its own full page. Consequence: the address bar doesn't show the mock app's current screen, and a reload returns to its start page.
- **Media is published as it is in the repo.** One mechanism serves images, videos and mock apps. Rejected: Astro's image optimization, which would save some bytes but covers images only.
- **25 MB means 25,000,000 bytes**, matching what Finder shows. It applies to files with a common video extension (list in `src/lib/portfolios.ts`) anywhere in the portfolio folder. `preview` and `videos` accept only `.mp4` and `.webm`.
- **Videos have no speech, or captions in the picture.** WCAG 2.2 AA requires captions for speech (1.2.2). The README states the rule. Rejected for now: a field for caption files, which no current video needs.
- **Any email address in the published text files fails the tests**, except at `example.com`, `example.org` and `example.net`. This avoids writing Bela's address into a public test. Invented addresses in mock apps must use one of those domains.
- **Tests of website behavior use fixture content**, so adding a portfolio never requires a test change. Generic checks also run on the real content. Tests of the sample are in one file that is deleted with the sample.
- **The sample reuses the prototype's lamp shop, screenshots and video.** As in the prototype, one video is both the preview and the video of the app in use.
- **Few dependencies.** `astro`, and for development `@playwright/test`, `@axe-core/playwright`, `@astrojs/check`, `@types/node` and `typescript` 6 (`@astrojs/check` doesn't support 7 yet). `astro check` is the lint command. Node 26.

## Verification

`npm run test:build` runs `tests/build/`, and `npm run test:e2e` runs `tests/e2e/` in Chromium, Firefox and WebKit. Playwright builds and serves four sites: `real` (`content/`), and the fixtures `full` (two portfolios whose order differs from the alphabet, LinkedIn set), `minimal` (one portfolio with required content only, no LinkedIn) and `empty` (no portfolios). Each has its own output and cache folder.

| Criterion | Check (test file, command or manual step) |
|-----------|-------------------------------------------|
| AC1 | `e2e/home.spec.ts` on `full`: name, intro, tiles in configured order. After publishing: open https://belaboros.github.io/Portfoliowebsite/ in a private window |
| AC2 | `e2e/home.spec.ts` on `full` and `minimal`: the four parts of a tile |
| AC3 | `e2e/home.spec.ts`: on `full` the video is muted, loops and its `currentTime` advances, and the pause button stops it; on `minimal` there is an image and no video |
| AC4 | `e2e/home.spec.ts` on `empty` |
| AC5 | `e2e/home.spec.ts` on `full`: click a tile, same tab, then open the address directly and compare the heading |
| AC6 | `e2e/details.spec.ts` on `full`: all parts present, videos have `controls` and stay paused |
| AC7 | `e2e/details.spec.ts` on `minimal`: no "Screenshots" or "See it in use" heading |
| AC8 | `e2e/demo.spec.ts` on `full`: same tab, title and back link in the bar, app visible in the iframe |
| AC9 | `e2e/demo.spec.ts` on `full`: the fixture app has two HTML pages and a `target="_top"` link; after each click the bar is still there, then its link opens the details page |
| AC10 | `e2e/details.spec.ts` on `full` at 375 and 1280 px |
| AC11 | `e2e/sample.spec.ts` on `real`: add two of one lamp; the cart shows name, quantity 2 and twice the price |
| AC12 | `e2e/menu.spec.ts`: `full` has the link with `target="_blank"` on home and details pages, `minimal` has none |
| AC13 | `build/output.test.ts`: builds the real content and searches all text files, whatever their extension, for email addresses |
| AC14 | `e2e/menu.spec.ts`: an unknown address shows "Page not found" and its link opens the home page. After publishing: open `/Portfoliowebsite/a/b/c` on the live site |
| AC15 | `build/output.test.ts`: every HTML file in the output, mock apps included, has the `noindex` tag; a fixture app without the tag gets it |
| AC16 | `e2e/layout.spec.ts` on `full` and `real` at 375, 768 and 1280 px: no horizontal scrolling. Manual: look at both pages at the three widths |
| AC17 | `e2e/motion.spec.ts` on `full` with reduced motion: no running animations, the preview stays paused |
| AC18 | `build/content.test.ts`: copy `full` to a temporary folder, add a portfolio folder, build; its tile, details page, demo page and app files are in the output |
| AC19 | `build/content.test.ts`: remove each of the six required items in turn, and `index.md` itself; the build fails and the message names the portfolio and the item |
| AC20 | `build/content.test.ts`: a generated video of 25,000,001 bytes fails the build with file name and limit; one of 25,000,000 bytes passes |
| AC21 | Manual, after publishing and with Bela's go-ahead: push a commit to `main` that removes the sample's title, see the workflow fail and the live site unchanged, then revert the commit |
| AC22 | Manual: follow the README word for word to add a test portfolio, see it in `npm run dev`, then delete it |
| Constraints | `e2e/a11y.spec.ts`: axe with WCAG 2.2 AA rules on home, details and 404 pages, plus keyboard access to the tile, pause button and mock app button. `e2e/requests.spec.ts` on `real`: opening every page and every HTML file of the mock apps causes no failed request and none outside `/Portfoliowebsite/`. `build/output.test.ts`: output is below 1 GB |

## Tasks

- [x] 1. Set up the project: Astro, TypeScript, both test runners, and the commands `dev`, `build`, `preview`, `lint`, `test`, `test:build` and `test:e2e`. Ignore generated files in Git. Record the commands in `CLAUDE.md`, including how to run a single test. A placeholder home page builds.
- [x] 2. Read and check content: schema, `getPortfolios()`, `site.yaml`, fixtures and the pass-through of files with `noindex` (AC15 for mock apps, AC19, AC20).
- [x] 3. Page layout, styles, menu and 404 page (AC12 on home, AC14, AC15).
- [x] 4. Home page with tiles, preview videos and the pause button (AC1 to AC4, AC17).
- [x] 5. Details page (AC5 to AC7, AC10, AC12 on details, AC16, AC17).
- [x] 6. Mock app page with bar and iframe (AC8, AC9, AC18).
- [x] 7. Sample portfolio from the prototype, with the checks on real content (AC11, AC13, accessibility, requests, size). Leave `linkedin` empty unless Bela gives the address.
- [x] 8. `publish.yml`: on pull requests and pushes to `main`, run lint, build and tests, then upload `dist/`; a separate deploy job needs that job and runs only for `main`. README: folder layout, required and optional content, media limits, relative links in mock apps, no confidential material, how to publish and where to see a failed build (AC22).

After `/spec-review`, each step with Bela's go-ahead:

- [ ] 9. Publish. Allow `main` to deploy in the `github-pages` environment, which currently allows only `gh-pages`. Set the Pages source to GitHub Actions. Merge to `main`, then do the live checks (AC1, AC14, AC21). The live site replaces the prototype at the same address. Set the spec and plan to Done afterwards.
