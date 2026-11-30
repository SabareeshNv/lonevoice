# Lone Voice

A personal microblog at [lonevoice.pages.dev](https://lonevoice.pages.dev), styled after the Zune HD and Windows Phone: black pages, large thin type, a pivot menu and pink-to-orange accents.

It is a static site built with [Astro](https://astro.build) and plain modern CSS (grid, flexbox, custom properties). It has no CSS framework and ships almost no JavaScript. The only script is search, which uses [Pagefind](https://pagefind.app).

```sh
npm install
npm run dev       # http://localhost:4321 (drafts visible; search is not)
npm run build     # type-check, build to dist/, then build the search index
npm run preview   # serve dist/ — use this to try search
```

## Writing a post

Each post is a Markdown file in `src/content/posts/`. The file name becomes the URL: `slow-web.md` → `/posts/slow-web/`.

Only `date` is required:

```md
---
date: 2026-11-21T11:15:00+05:30
---

A short note. Most posts look like this.
```

Everything else is optional and can be combined:

```md
---
date: 2026-11-21T21:42:00+05:30
title: Starting this blog
description: One-line summary shown on the timeline (else the opening text is used).
cover: ../../assets/covers/hills-dusk.jpg
coverAlt: Layered hills at dusk.        # required when there is a cover
tags: [meta, astro]
link: https://example.com/article       # a page the post is about → link card
linkTitle: The article's title          # optional; otherwise the site address shows
pinned: true                            # show in the sidebar's “pinned” slot
updated: 2026-12-01                     # when meaningfully edited
draft: true                             # only visible in `npm run dev`
---
```

What a post has decides how it looks on the timeline:

| The post has      | On the timeline                                        |
| ----------------- | ------------------------------------------------------ |
| title             | Title, summary, “continue reading”, tags               |
| title and cover   | The same, with the cover as a thumbnail beside it      |
| cover, no title   | A photo post: the picture full width, then the text    |
| neither           | A note: the full text                                  |
| `link` (with any of the above) | A link card under the text, to the page the post is about |

Put cover images in `src/assets/covers/`. Astro resizes them and converts them to WebP at build time.

**Pictures inside a post:** put the image in `src/assets/` and write it in Markdown. Add the caption in quotes after the path and it appears under the picture:

```md
![A narrow lane](../../assets/covers/lane.jpg "The lane behind the market, seven in the morning.")
```

Footnotes (`[^1]`), tables, quotes, lists and code blocks are styled for reading. If the newest post has a cover, its picture loads first on the homepage; if it doesn't, nothing is loaded early.

## Writing from a phone

The site can be edited with **Pages CMS**, a free web app, so you can write a post on your phone and publish it without a laptop. The settings are in `.pages.yml`.

1. Open [app.pagescms.org](https://app.pagescms.org) and sign in with GitHub.
2. Install the GitHub App on this repository when asked.
3. Open the repository, choose **Posts**, tap **Add**, fill in the form and save.

Saving on the `main` branch publishes the post in about a minute. Use the **Draft** switch for anything unfinished. The same editor has a **Books** list for the books page. Cover pictures should be at least 1600 pixels wide.

## Pictures and media

- **Hero:** if your newest post has a picture, it opens the homepage full width.
- **Photo posts** (a cover and no title) open as a full-screen photo viewer: tap the thin bar at the bottom to read the caption.
- **Posts with no picture** get a generated picture made from the angled Zune shapes.
- **Each cover's main colour** gives a soft tint behind its title.
- **Topics** show the newest picture from each topic.
- **Books** sit on a shelf of large covers; each has its own page, with an optional note.
- **Sharing a post** shows a picture with its title over its cover (or generated picture).

## Pages

| URL                  | Page                                                   |
| -------------------- | ------------------------------------------------------ |
| `/`                  | All posts, newest first, 10 per page (`/page/2/`, `/page/3/`, …) |
| `/posts/<name>/`     | One post, with links to the older and newer posts       |
| `/topics/`           | Every tag as a tile, the most used first               |
| `/topics/<tag>/`     | The posts with that tag                                |
| `/archive/`          | Every post by year and month                           |
| `/about/`            | About the blog (`src/pages/about.astro`)               |
| `/search/?q=…`       | Search results                                         |
| `/content-policy/`, `/privacy-policy/` | The policies (placeholder text to replace) |
| `/rss.xml`           | RSS feed: full posts, with cover images and links      |

## Changing things

- **Site address (domain):** `url` in `src/site.config.ts`. It is the only place the domain is written: canonical links, the sitemap, `robots.txt`, RSS and structured data all read it. Change it when you move to your own domain.
- **Site name, tagline, intro tile text, page size, time zone, menu, footer links:** `src/site.config.ts`.
- **Colours, type sizes, spacing, widths:** `src/styles/tokens.css`. Every component uses these custom properties, so a change there applies everywhere.
- **Light theme:** every colour already has a light value. In `tokens.css`, change `color-scheme: dark` to `color-scheme: dark light` to follow the reader's system setting.

## How the code is organised

```
src/
  site.config.ts        site settings
  content.config.ts     the post schema
  content/posts/        the posts (Markdown)
  assets/covers/        cover images
  styles/
    tokens.css          design tokens: colour, type, space, layout
    global.css          reset, base typography, .container, .visually-hidden
  lib/
    posts.ts            loading, sorting, grouping and summarising posts
    format.ts           date formatting
  layouts/
    BaseLayout.astro    <head>, header, main (+ optional sidebar), footer
    PageLayout.astro    single-column text pages (About, policies)
  components/           one component per piece of the design
  pages/                one file per route
```

Each component keeps its markup, its styles (scoped with `<style>`) and its script (if any) in one `.astro` file, so changing a piece of the design means editing one file. Global CSS is limited to the tokens, a reset and two utilities.

| Component          | What it draws                                                  |
| ------------------ | -------------------------------------------------------------- |
| `SiteHeader`       | The giant homepage name or the compact one, the search button and the menu |
| `ZuneArt`          | The pink-to-orange angled shapes behind the header             |
| `PivotNav`         | The menu: current page white, others grey                      |
| `PostCard`         | One post on a timeline (title / thumbnail / photo / note)      |
| `PostDate`         | The date: one small line on phones, the stacked block on wider screens |
| `Timeline`         | A list of `PostCard`s                                          |
| `Sidebar`          | Intro tile, search, pinned post, RSS                           |
| `SearchBox`        | The search form (works without JavaScript)                     |
| `PinnedCard`       | The pinned post on the gradient card                           |
| `PageIntro`        | The large title, back link and lede on inner pages             |
| `Prose`            | Typography for post bodies and text pages                      |
| `RoundButton`      | The round outlined Windows Phone button                        |
| `TagList`, `Pagination`, `Icon`, `SiteFooter`, `BaseHead` | As named |

### CSS conventions

- **Mobile first, three sizes.** Base styles are the mobile layout (under 768 px, one column). `@media (width >= 48rem)` switches to tablet (768–1023 px: posts plus a narrow 240 px sidebar) and `@media (width >= 64rem)` to desktop (1024 px and up: posts plus a 320 px sidebar). Sizes that differ are tokens in `tokens.css`.
- **Tokens only.** Colours, font sizes and spacing come from `tokens.css`. Some tokens change value at 48rem, so components often need no media query at all.
- **Logical properties** (`margin-block-start`, `padding-inline`) and **flexbox/grid with `gap`** for layout.
- **Accessible by default:** real links and buttons, visible focus outlines, a skip link, labelled icons, and `prefers-reduced-motion` respected.

## SEO

- **Every page:** a unique `<title>` and description, a canonical link, Open Graph and Twitter tags for link previews, and a robots tag. URLs always end with `/`, so each page has one address.
- **Link previews:** a post with a cover uses it, cropped to 1200×630. Other pages use `public/og-default.jpg`.
- **Structured data (JSON-LD):** the homepage describes the site and its search box (`WebSite`); each post is a `BlogPosting` (headline, dates, image, tags) with breadcrumbs; topic pages have breadcrumbs. See `src/lib/seo.ts`.
- **Crawling:** `sitemap-index.xml` lists every page except search; `robots.txt` (generated by `src/pages/robots.txt.ts`) points to it. Search results and the 404 page are `noindex`.
- **Edited posts:** add `updated: 2026-12-01` to a post's front matter. It shows “updated …” under the title and is sent to search engines as the modified date.
- **After launch:** add the site to [Google Search Console](https://search.google.com/search-console) and Bing Webmaster Tools and submit `/sitemap-index.xml`.

## Motion

Page changes use Astro's view transitions (`<ClientRouter />` in `BaseHead.astro`) and are kept small:

- **Content:** like Windows 10 Mobile, the old page content fades out and nudges away while the new content slides in from the right (from the left when you go back) and fades in.
- **Cover:** opening a post that has a cover moves the picture from its card to the top of the post page, and back again.
- **Header, sidebar and footer:** stay put.

| File | What it does |
| --- | --- |
| `src/lib/transitions.ts` | The content animation and the shared cover name |
| `src/styles/transitions.css` | Keyframes and timings |
| `src/components/CoverFlight.astro` | Names the cover that travels |

All page animation is off for readers who set “reduce motion”; browsers without the View Transitions API load pages normally. The cover on a card and on its post page must have the same shape, or the picture would visibly zoom as it moves.

Scripts in pages run only once with the client router, so page set-up belongs in an `astro:page-load` listener (see `src/pages/search.astro`).

## Deploying

The site is fully static. On Cloudflare Pages, set the build command to `npm run build` and the output directory to `dist`.
