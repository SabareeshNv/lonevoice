# Lone Voice

An anonymous personal microblog at [lonevoice.pages.dev](https://lonevoice.pages.dev), inspired by the Zune HD and Windows Phone: black pages, giant thin words, a pivot menu, round buttons, square tiles and pink-to-orange accents. The look is called "quiet panorama": calm pages for reading, with a giant faint word behind every page and a sideways band of panels on the homepage.

It is a static site built with [Astro 7](https://astro.build), [Tailwind CSS v4](https://tailwindcss.com) and TypeScript. It ships almost no JavaScript: search ([Pagefind](https://pagefind.app)), the share buttons, the menu's scroll-into-view, and Astro's page transitions.

```sh
npm install
npm run dev           # http://localhost:4321 (drafts visible; search is not)
npm run build         # type-check, build to dist/, then build the search index
npm run preview       # serve dist/ — use this to try search
npm run format        # tidy the code (Prettier, with Tailwind class sorting)
npm run test:pages    # check every built page at five widths and save screenshots
```

`test:pages` needs a Chromium browser for Playwright. On a new computer, run `npx playwright-core install chromium` once.

## Writing a post

Each post is a Markdown file in `src/content/posts/`. The file name becomes the address: `slow-web.md` → `/posts/slow-web/`. Any name works.

Only `date` is required:

```md
---
date: 2026-11-21T11:15:00
---

A short note. Most posts look like this.
```

Everything else is optional and can be combined:

```md
---
date: 2026-11-21T21:42:00
title: Starting this blog
description: One-line summary shown on the timeline (else the opening text is used).
cover: ../../assets/covers/hills-dusk.jpg
coverAlt: Layered hills at dusk. # required when there is a cover
tags: [meta, astro]
link: https://example.com/article # a page the post is about → link card
linkTitle: The article's title # optional; otherwise the site address shows
pinned: true # shown on the homepage band and in the side column
updated: 2026-12-01 # when meaningfully edited
draft: true # only visible in `npm run dev`
---
```

Write times as the clock time in India: the site reads every date as India time.

What a post has decides how it looks on the timeline:

| The post has                   | On the timeline                                                |
| ------------------------------ | -------------------------------------------------------------- |
| title and cover                | The cover, with the title inside its bottom edge, then summary |
| title                          | Title and summary                                              |
| cover, no title                | A photo post: the picture, then its text                       |
| neither                        | A note: the whole text, a little larger                        |
| `link` (with any of the above) | A link card under the text                                     |

Every post ends with its tags and "continue reading" (or "view post").

Put cover pictures in `src/assets/covers/`, at least 1600 pixels wide. Astro makes smaller copies for phones.

**Pictures inside a post:** put the picture in `src/assets/` and write it in Markdown. A caption in quotes after the path appears under the picture:

```md
![A narrow lane](../../assets/covers/lane.jpg 'The lane behind the market, seven in the morning.')
```

Footnotes (`[^1]`), tables, quotes, lists and code are styled for reading.

## Writing from a phone

The site can be edited with **Pages CMS**, a free web app, so you can write and publish from your phone. Its settings are in `.pages.yml`.

1. Open [app.pagescms.org](https://app.pagescms.org) and sign in with GitHub.
2. Install the GitHub App on this repository when asked.
3. Open the repository, choose **Posts**, tap **Add**, fill in the form and save.

Saving on the `main` branch publishes the post in about a minute. Use the **Draft** switch for anything unfinished. The **Books** list feeds the books page. Switch on **Currently reading** for a book you're reading now: it shows on the homepage and at the top of the books page. When you finish it, switch it off and fill in the year.

## Pages

| Address                                           | Page                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------- |
| `/`                                               | The band (pinned, photos, topics, reading), then the latest posts (`/page/2/`…) |
| `/posts/`                                         | Every post by year and month, 20 per page (`/posts/page/2/`…)                   |
| `/posts/<name>/`                                  | One post, with the older and newer posts                                        |
| `/topics/`, `/topics/<tag>/`                      | Every tag as a tile; the posts with one tag                                     |
| `/books/`                                         | Books being read now, then books read by year (`src/content/books.yaml`)        |
| `/search/?q=…`                                    | Search                                                                          |
| `/about/`, `/content-policy/`, `/privacy-policy/` | About the blog and the policies                                                 |
| `/rss.xml`                                        | RSS feed: full posts, with covers and links                                     |

## Changing things

- **Site address:** `url` in `src/site.config.ts`, the only place it is written.
- **Name, intro line, posts per page, time zone, menu, footer links:** `src/site.config.ts`.
- **Colours, type sizes, spacing:** `src/styles/theme.css`. It is the Tailwind theme, so every class in the components (`text-muted`, `text-title`, `bg-accent`) comes from it.
- **The text of posts (Markdown):** the `.prose` styles in `src/styles/global.css`.

## How the code is organised

```
src/
  site.config.ts          site settings, menu, footer links
  content.config.ts       what a post and a book may contain
  content/posts/          the posts (Markdown)
  content/books.yaml      the books list
  assets/                 cover and book pictures
  styles/
    theme.css             design tokens = the Tailwind theme (five breakpoints, colours, sizes)
    global.css            Tailwind, base styles, .prose, custom utilities
    transitions.css       page-change and scroll motion
  lib/                    posts, dates, pagination, SEO, band, books, image sizes
  layouts/                BaseLayout (every page), PageLayout (About, policies)
  components/
    layout/               head, header with panorama word, pivot menu, footer, side column
    home/                 the homepage band and listing
    post/                 timeline card, date, link card, pinned card, cover flight
    lists/                posts list, year headings
    ui/                   round button, share buttons, search form, tags, pagination, icons
  pages/                  one file per address
scripts/check-pages.ts    the page checker (npm run test:pages)
```

Each component keeps its markup, Tailwind classes and any script in one `.astro` file.

**Five layouts, mobile first.** Classes without a prefix are for phones. `sm:` (640 px), `md:` (768 px), `lg:` (1024 px) and `xl:` (1440 px) apply from that width up. Larger text grows smoothly with the screen, so most text needs no prefix at all.

## Deploying

Cloudflare Pages builds `main` with `npm run build` and serves `dist/`. Node 22 (see `.nvmrc`).
