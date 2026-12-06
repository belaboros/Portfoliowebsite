# 0001: Portfolio website

Status: Approved <!-- Draft | Approved | Done -->
Date: 2026-12-06

## Problem

Bela designs small interactive mock web apps for different business domains, such as e-commerce. Colleagues and customers have no single place to see and try them. They need a website they can open from a link, without an account and without access to Figma.

**Portfolio** means one set of interactive mock screens for one business domain, together with its description, screenshots and videos. **Mock app** means the interactive HTML pages of a portfolio.

Figma is only Bela's design tool. Turning a Figma design into HTML is separate work for each portfolio. This feature defines where the result goes and shows it to visitors.

## Behavior

### Home page

- The top shows Bela's name and an intro of one or two sentences.
- Below it, each portfolio is a large tile with its title, business domain, short description and cover image. If the portfolio has a preview video, the tile plays it silently in a loop instead of the still image.
- Portfolios appear in an order Bela sets in the content files.
- Selecting a tile opens the details page in the same tab.
- With no portfolios, the page shows "Portfolios are coming soon" in place of the tiles.

### Details page

- Each portfolio has its own address that can be shared.
- It shows the title, business domain, long description, a button to open the mock app, screenshots with captions, and videos of the mock app in use.
- Screenshots and videos are optional. A section without content is not shown.
- Videos have player controls and start only when the visitor plays them.

### Mock app

- The button opens the mock app in the same tab, using the full page below a slim bar. The bar shows the portfolio title and a link back to the details page, and stays available on every screen of the mock app.
- Mock apps are designed for desktop. On a narrow screen, the details page says that the mock app works best on a larger screen. The visitor can still open it.

### All website pages

- A simple menu links to the home page and, if its address is set, to Bela's LinkedIn profile, which opens in a new tab. LinkedIn is the only contact option.
- An unknown address shows a "Page not found" page with a link to the home page.
- The look follows the clean style of https://tomjcb.com/gallery: white background, large headings, generous space, large media tiles and subtle fade-in effects. Texts, images, logo and code are not copied from it.

### Adding a portfolio

- Bela adds a folder to the repo with the portfolio's texts, media and mock app, then publishes. No website code changes are needed.
- If required content is missing or a file is too large, publishing stops with a message naming the portfolio and the problem. The published website stays as it was.

### First content

The first version contains one sample portfolio made for this feature: a small e-commerce mock app with a product list, a product page and a cart. Its texts mark it as a sample. It includes a cover image, a preview video, at least two screenshots and one video of the mock app in use.

## Acceptance criteria

Home page

- AC1: Given the published website, when a visitor opens its link without signing in, then the home page shows Bela's name, the intro and one tile per portfolio in the configured order.
- AC2: Given a portfolio, when its tile is shown, then the tile contains its title, business domain, short description and cover image or preview video.
- AC3: Given a portfolio with a preview video, when its tile is visible, then the video plays silently in a loop. Given a portfolio without one, then the cover image is shown.
- AC4: Given no portfolios in the repo, when the home page opens, then it shows "Portfolios are coming soon" and no tiles.
- AC5: Given the home page, when a visitor selects a tile, then that portfolio's details page opens in the same tab at its own address, and opening that address directly shows the same page.

Details page and mock app

- AC6: Given a portfolio with all content, when its details page opens, then it shows the title, business domain, long description, mock app button, screenshots with captions, and videos with player controls that do not start by themselves.
- AC7: Given a portfolio without screenshots or without videos, when its details page opens, then the section without content, including its heading, is not shown.
- AC8: Given a details page, when the visitor selects the mock app button, then the mock app opens in the same tab below a bar with the portfolio title and a link back to the details page.
- AC9: Given an open mock app, when the visitor moves between its screens, then the bar stays available and its link returns to the details page.
- AC10: Given a screen 375 px wide, when a details page opens, then it shows a note that the mock app works best on a larger screen, and the mock app button still works. At 1280 px the note is not shown.
- AC11: Given the sample mock app, when a visitor opens a product from the product list and adds it to the cart, then the cart shows that product, its quantity and the total price.

All website pages

- AC12: Given a LinkedIn address in the content files, when any home or details page opens, then the menu has a LinkedIn link that opens that address in a new tab. Given no address, then no LinkedIn link is shown.
- AC13: Given the published files, when they are searched, then they contain no email address of Bela.
- AC14: Given an address that does not exist on the website, when a visitor opens it, then a "Page not found" page with a working link to the home page is shown.
- AC15: Given any page of the website, including mock app pages, when its HTML is inspected, then it asks search engines not to index it.
- AC16: Given screen widths of 375, 768 and 1280 px, when the home page and a details page open, then all content is readable without horizontal scrolling.
- AC17: Given a visitor whose device asks for reduced motion, when the home page or a details page opens, then there are no fade-in effects and preview videos do not play by themselves.

Adding a portfolio

- AC18: Given a new portfolio folder with valid content, when the website is published, then its tile, details page and mock app are available, with no change to website code.
- AC19: Given a portfolio without a title, business domain, short description, long description, cover image or mock app, when the website is built, then the build fails and the message names the portfolio and what is missing.
- AC20: Given a video file larger than 25 MB, when the website is built, then the build fails and the message names the file and the limit.
- AC21: Given a failed build, when a visitor opens the website, then the last published version is still shown.
- AC22: Given the repo's README, when Bela follows its steps for adding a portfolio, then they cover the folder layout, required and optional content, and how to publish.

## Constraints

- Hosting is GitHub Pages, published from this repo. The website is static files only, with no server code or database.
- On GitHub's free plan the repo must be public. Everything committed, including unfinished portfolios and Git history, is then visible to anyone.
- The website must work when served from a subfolder address such as `https://<user>.github.io/<repo>/`. This includes mock apps and their links.
- "Anyone with the link" is not access protection. Confidential customer material must not be added.
- Videos are stored in the repo, at most 25 MB each. The published website must stay below GitHub Pages' limit of 1 GB.
- Pages load no analytics, trackers, or media and fonts from other services.
- Home and details pages meet WCAG 2.2 level AA. Images have text alternatives.
- The website works in the current versions of Chrome, Edge, Firefox and Safari.
- Website texts are in English.

## Out of scope

- Converting Figma designs to HTML, and creating real portfolios. Each gets its own work later.
- Contact form and email address.
- Login, passwords and per-visitor access.
- Admin page for uploading or editing portfolios.
- Search and filtering.
- About page.
- Phone versions of mock apps.
- The desktop scroll animation of the reference website.
- Custom domain.
- Other languages.

## Open questions

None.
