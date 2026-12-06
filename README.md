# Portfolio Website

Bela Boros' portfolios of interactive mock web apps, published at https://belaboros.github.io/Portfoliowebsite/.

Everything you edit is in `content/`. The website code doesn't change when you add a portfolio.

> **This repo is public.** Anyone can see everything you push, including unfinished portfolios, other branches and deleted files in the Git history. Never add confidential customer material.

## Set up once

Install [Node.js](https://nodejs.org/) 26, then run this in the repo folder:

```sh
npm ci
npx playwright install
```

The second command downloads the browsers for the tests.

## Add a portfolio

### 1. Create the folder

```
content/portfolios/
  lamp-shop/           the folder name becomes the address: …/portfolios/lamp-shop/
    index.md           texts and list of media
    media/             images and videos
    app/
      index.html       start page of the mock app
      …                any other files the mock app needs
```

Use only lowercase letters, digits and single hyphens in the folder name. Changing it later breaks links that people already have.

### 2. Write `index.md`

```markdown
---
title: Lamp shop
domain: E-commerce
summary: Browse a small lamp collection, open a product and fill a cart.
order: 1
cover:
  src: media/list.png
  alt: Product list with six lamps and their prices
preview: media/preview.webm
screenshots:
  - src: media/product.png
    alt: Product page with a large picture of a lamp and its price
    caption: Product page with quantity and delivery details
videos:
  - src: media/tour.mp4
    caption: From the collection to a filled cart
    poster: media/product.png
---

The long description. Leave an empty line between paragraphs.
```

| Field | Required | Content |
|-------|----------|---------|
| `title` | yes | Name of the portfolio |
| `domain` | yes | Business domain |
| `summary` | yes | Short description on the home page |
| `order` | yes | Position on the home page. Lower numbers come first |
| `cover` | yes | Image on the home page: `src` and `alt` |
| Text below the second `---` | yes | Long description on the details page |
| `preview` | no | Video that plays silently on the home page instead of the cover |
| `screenshots` | no | List of images, each with `src`, `alt` and `caption` |
| `videos` | no | List of videos, each with `src`, `caption` and, if you like, `poster`, the image shown before the video plays |

- `alt` describes the image for people who can't see it.
- Leave out optional fields you don't need. The example above lists all of them.
- Put a text in quotes if it contains a colon followed by a space: `title: "Lamps: a shop"`.

### 3. Add the media

- Paths start with `media/` and must match the file name exactly, including capital letters.
- Videos must be `.mp4` or `.webm` and at most 25 MB each. For `.mp4`, use the H.264 format, which all browsers play.
- Videos must have no speech, or show captions as part of the picture. The player can't load separate caption files, and people who can't hear need the captions.
- The tile on the home page has the format 16:10 and cuts off the rest, for example at the bottom of a tall image.
- The whole website must stay below 1 GB.

### 4. Add the mock app

- The start page must be `app/index.html`. It can be one page or many.
- Use relative links to files, such as `cart.html` or `images/lamp.png`. Links that start with `/` don't work, because the website is in a subfolder.
- Every HTML file needs a `<head>` tag. The website adds a tag there that asks search engines not to list the page.
- Include all fonts, images and scripts as files. Don't load them from other websites.
- Use only invented email addresses that end in `example.com`, `example.org` or `example.net`. The tests reject all others.

### 5. Check it

```sh
npm run dev
```

Open http://localhost:4321/Portfoliowebsite/ and try the new portfolio. If something is missing, the page or the terminal names the portfolio and the problem. Press Ctrl+C to stop.

To see the website as it will be published, build it and open the result:

```sh
scripts/00_build_local_website.sh
scripts/01_open_local_website.sh
```

Run both again after a change.

To run the same checks as when publishing:

```sh
npm run build
npm test
```

### 6. Publish

```sh
git add content
git commit -m "Add the lamp shop portfolio"
git push origin main
```

Each push to `main` is checked and then published, which takes a few minutes. You can follow it under [Actions](https://github.com/belaboros/Portfoliowebsite/actions).

If a check fails, the run is marked red there and the published website stays as it was. Open the run and the step marked red to see the portfolio and the problem. Fix it, commit and push again.

## Change or remove content

- Name, headline, intro and LinkedIn address: `content/site.yaml`. Without a LinkedIn address, the menu has no LinkedIn link.
- Remove a portfolio: delete its folder. For the sample `lamp-shop`, also delete `tests/e2e/sample.spec.ts`.

Then publish as in step 6, with `git add -A` instead of `git add content` if you deleted the test.

## Work on the website code

The commands are in [CLAUDE.md](CLAUDE.md). Features are specified and planned in [docs/specs/](docs/specs/).
