# CLAUDE.md — Lone Voice

Project memory for Claude. Read this before changing anything. Keep it current: when a decision changes, update this file in the same commit.

## What this is

**Lone Voice** is an anonymous personal microblog: a static site built with **Astro 7**, **Tailwind CSS v4** and **TypeScript**, inspired by the **Zune HD and Windows Phone 7/8** (Metro). The current look is "quiet panorama" (see Design).

- **Repository:** `SabareeshNv/lonevoice`. Pushing to `main` deploys.
- **Hosting:** Cloudflare Pages. Build command `npm run build`, output `dist`, `NODE_VERSION=22` (Astro 7 needs Node 22.23.4 or newer: `engines` in `package.json`, `.nvmrc`). Every push to `main` rebuilds the live site in about a minute; other branches get preview addresses (`<branch>.lonevoice.pages.dev`).
- **Live address:** `https://lonevoice.pages.dev`, set in exactly **one** place: `url` in `src/site.config.ts`.
- **History:** started in `SabareeshNv/Claude-microblog` (ignore it). The first design ("Zune design", Open Sans, pink-orange header shapes, a sidebar on every page) lived on `main` until December 2026. It was converted to Tailwind on the `tailwind` branch with no visual change, then **rebuilt from scratch on `tailwind`** in the new design. Branches: `main` (live, old design), `claude` (an unmerged media-led variant of the old design), `mock-content` (sample content; never merge into `main`), `tailwind` (this rebuild), `tailwind-mock` (`tailwind` plus made-up posts and books for previewing the design at tailwind-mock.lonevoice.pages.dev; never merge into `main` or `tailwind`; to refresh it, merge `tailwind` into it).

## How the owner works (follow these)

- **The owner isn't a developer.** Explain changes in short, everyday words.
- **The owner also edits on a laptop** and pushes. Pull before starting work.
- **Design before code.** New pages or visual changes are approved on a Claude Design canvas first. Current design: **"Lone Voice — new design (A + B)"**, https://claude.ai/artifact/BatvAcofjLgw6vp7UzQk4K (foundations, five layouts, home at three sizes, post, posts list, topics, books, search, about). Earlier canvases: "Lone Voice — Zune design" (https://claude.ai/artifact/VV3aN4Qhv2tNr5p5zyjMRY) and "design refinements" (https://claude.ai/artifact/JLj9N5TGvim7bqM6cJYoxT), both for the old design. Ask before building anything big that hasn't been designed.
- **Merging:** the owner says "Merge it into main" when ready. Don't open pull requests unless asked.
- **Verify visually.** Build, run `npm run test:pages`, look at the screenshots (phone 390 and desktop 1440 at least), and for motion take slow-motion frames (see Testing). The owner's phone is an **iPhone 17 on iOS 27** (Safari, 120 Hz); only Chromium is available here. Report what was and wasn't verified.

## Hard rules

- **Anonymous.** No personal name, photo or byline anywhere. The publisher is the site name (`SITE.publisher`), in structured data too.
- **Stack:** Astro 7 + Tailwind CSS v4 (`@tailwindcss/vite`) + TypeScript (strict, `astro/tsconfigs/strict`, including `astro.config.ts`, the Markdown plugin and `scripts/check-pages.ts`, which Node runs directly).
- **Fewest packages.** Dependencies: Astro and its sitemap, RSS and Sätteri Markdown packages, `satteri` (declared because the plugin imports it), `@fontsource-variable/commissioner`, Tailwind (`tailwindcss`, `@tailwindcss/vite`) and `yaml` (the books list has no ids, so Astro's file loader can't read it alone). Build tools: `@astrojs/check`, TypeScript, Pagefind, Prettier with `prettier-plugin-astro` and `prettier-plugin-tailwindcss` (approved by the owner), and `playwright-core` for the page checker (approved; pinned to the exact version of the browser installed in this environment, 1.63.0). Don't add a package for something a few lines can do.
- **Typeface: Commissioner** (variable, 200–600, via Fontsource `wght.css`), chosen by the owner in December 2026 to replace Open Sans: it goes thinner for the giant words. Its Latin files have no ← → arrows, so **arrows are always the `Icon` component**, never text characters.
- **Mobile first, five layouts** (the owner asked for "four breakpoints"): no prefix = phones (under 640 px); `sm:` 640, `md:` 768, `lg:` 1024, `xl:` 1440. Breakpoints are defined in `theme.css`; don't add sizes without asking.
- **Tokens only.** Colours, font sizes and spacing come from `src/styles/theme.css`. Tailwind's default theme is cleared (`--*: initial`), so only the site's own values exist as classes. One-off sizes as `[...]` values are allowed but prefer a token when a value repeats.
- **Dark only** (`color-scheme: dark`). A light theme has been offered, not chosen.
- **Contrast:** every text colour passes WCAG AA on black and on the tile greys (values and ratios are commented in `theme.css`). The tile gradient ends in `#c2410c` so small white text stays above 4.5:1 (the old `#ff6a00` end failed); the brighter `--gradient-mark` is only for marks with no text. Text over a photo (a card title) relies on the dark fade in `PostCard`. Re-check if a colour changes.
- **Colour roles:** magenta fills and tiles (`accent`, `accent-deep`, `accent-warm`), pink text links and tags (`accent-text`), orange for the weekday in dates (`orange`).
- **Casing:** interface text is lowercase (menu, panel titles, "latest", "follow along", footer links); the owner's own titles keep their case; "RSS" stays capitals.
- **Accessibility:** every link and button has a tap area of at least 44 px; small ones get the `tap` utility (an invisible `::after`). `npm run test:pages` checks this by probing `elementFromPoint` 21 px around each centre (links in running text exempt; a tap that lands on another link to the same address counts). Real links and buttons, visible focus outlines, a skip link, `aria-label` on icon-only controls, required cover alt text (the schema enforces it), and `prefers-reduced-motion` turns all motion off.
- **Almost no JavaScript:** search (Pagefind), `CoverFlight`, `PageMotion` (chooses the page-change motion), the pivot menu's scroll-into-view, the share buttons, and Astro's `<ClientRouter />`. Forms work without JavaScript.

## Tailwind setup (read before styling)

- **`src/styles/theme.css`** is an `@theme static` block: breakpoints, colours, the font, font weights (`font-thin` 200, `font-light` 300, `font-normal`, `font-semibold`), named font sizes, leading, tracking, `--spacing` (the usual scale: `p-4` = 1rem), `--spacing-gutter` (`px-gutter`), `--aspect-card` and `--aspect-book`, and the two gradients. Values that change at a breakpoint are overridden in `@layer base` media queries at the end of the file: the gutter (16 / 24 / 32 / 48 / 80 px), the touch size and the card shape (16:10, then 2:1 from `lg`).
- **Fluid type:** the larger sizes (`text-summary`, `text-read`, `text-note`, `text-lede`, `text-subhead`, `text-card`, `text-panel`, `text-pivot`, `text-brand`, `text-quote`, `text-intro`, `text-title`, `text-year`, `text-signoff`, `text-panorama`) are `clamp()` values that reach their largest at about 1440 px, so most text needs no breakpoint classes.
- **Never give a font size and a colour the same name** (`text-ghost` once meant both, and Tailwind picked the colour): the footer's size is `text-signoff`.
- **`src/styles/global.css`**: imports Tailwind, the theme and `transitions.css`; `@custom-variant hover (&:hover)` (plain hover, as on the old site; Tailwind's default only hovers on hover-capable devices, which changes taps on the iPhone); base styles; **`.prose`** in `@layer components` for Markdown; and custom utilities: `tap`, `wrap` (centred page width with the gutter; Tailwind's own `container` means something else), `bg-zune`, `bg-mark`, `scrollbar-none`, `panorama-drift`, `tilt` (press feedback).
- **Why `.prose` lives in global.css:** Tailwind declares its layer order at the top of this file, so `components` (prose) always sits below `utilities` (classes) and above the reset. A component `<style>` with `@layer` gets inlined before Tailwind's stylesheet and ends up below the reset (a real bug in the conversion). Unlayered component styles beat every utility. So: **no `<style>` blocks in components.** Prose list rules only touch Markdown lists (`:not([class])`), so components placed in text (About's share buttons) keep their own layout.
- **Two classes that set the same property must never both be on an element** (Tailwind's order, not the class order, decides). Choose one in code (`RoundButton`'s circle, the tile colour lists).
- `npm run format` runs Prettier, which also sorts Tailwind classes (`tailwindStylesheet` in `.prettierrc.json`). `.pages.yml` and `src/content/` are not formatted.

## Design: "quiet panorama" (approved December 2026)

A mix of two directions from the canvas: **A, Metro refined** (calm reading, more space, fewer lines) and **B, Panorama** (Zune HD panorama).

- **Header refresh (December 2026):** the owner found the first header "bland" (grey word on black). Of three options on the canvas ("Header options" row: glow, Zune shapes, live tiles) the owner chose **glow + Zune shapes together**.
- **Panorama word:** a giant word (`text-panorama`, 200 weight) behind the top of every page, filled with the pink-to-orange gradient at 26% opacity (a soft glow), running off the right edge: "lone voice" on home, "posts" on posts and single posts, "topics", "books", "search", "about", "policies", "404". Where it runs off the screen (the owner asked, December 2026), it can be seen in full two ways: it **glides left as the page scrolls** until its last letter meets the right gutter (`panorama-drift`: a scroll-driven `translateX(min(0px, 100vw - 100% - 2 gutters))` over the first 0.9 × its font size of scrolling, so it finishes while still on screen; a word that fits doesn't move; only where supported and motion is allowed), and it **can be swiped sideways**: it sits in its own scroll strip (`overflow-x-auto` with `overflow-y-hidden`, so a mouse wheel over the header scrolls the page, not the strip, a bug the owner found; the word has `pb-[0.25em]` so letter tails aren't clipped; hidden scrollbar, `tabindex="-1"`, `aria-hidden`), and the header's text layer is `pointer-events-none` except links and the menu, so touches on empty header space reach the strip while the menu keeps its own swipe. Swiping then scrolling adds the two, so the word can pass its end as the header leaves the screen (accepted). The header clips it sideways (`overflow-x-clip`) so the page never scrolls sideways.
- **Zune shapes** (`ZuneShapes`): the old site's angled pink-to-orange polygons sweep in from the right behind the panorama word, the same size on every page. A fade from the left keeps the name and menu on black, and a fade along the bottom melts them into the page. Measured contrast with the shapes behind (hide the text, take the brightest 2% of pixels): menu words and name at least 3.7:1 (they are large text, so 3:1 is the bar). Re-measure if the shapes, fades or text colours change.
- **Header** (`SiteHeader`): the name ("lone voice", `text-brand`, 300; an `h1` on home pages only) then the pivot menu. **No round search button** (the owner removed it, December 2026, once "search" was in the menu). The header has **no tagline** (the owner removed it, and from the link-preview image too, December 2026; `SITE.tagline` was deleted, its text is in git history). **Every page has the same header** (the owner asked, December 2026): the same shapes, word position and menu spacing as the homepage; only the word changes. Short words ("posts", "books"…) fit on screen and so don't glide or swipe; the owner chose to leave them that way rather than lengthen or enlarge them. The header never animates.
- **Pivot menu** (`PivotNav`, items in `NAV` in `src/site.config.ts`): home · topics · posts · search · books ("search" added before "books" at the owner's request, December 2026), current item white with a pink-to-orange underline (`bg-mark` as a 3 px background), others grey. On phones it scrolls sideways with a fade at the right edge and a spacer as wide as the fade; a script scrolls the current item out of the fade (the books page). There is no "photos" or "about" item (About is in the footer).
- **Side column ("rail")** (`Rail`, data for its panels from `getHighlights()` in `src/lib/highlights.ts`): beside the content from `lg` (280 px, then 340 px at `xl`), below it on smaller screens (flowing down two columns from `sm`, so a tall panel never leaves a gap beside a short one). Top to bottom: the intro line (home page 1 only, `SITE.intro`), search, then the **highlights**, each only when it has something: **pinned** (the magenta card), **topics** (the top four as a 2×2 block of coloured tiles; left out on `/topics/`), **reading** (the first two books switched on as `reading`, as covers with titles; **only books being read now, never finished or recent ones**; left out on `/books/`), and last "subscribe with RSS" with the share buttons. Pages with the rail: home, posts list, topics, single topic, books. **Without the rail:** post pages, search, About, policies, 404. Not sticky (the owner asked for natural flow).
- **No photos panel (December 2026):** the rail once also had a "photos" thumbnail of the newest picture; the owner had it removed. **No homepage band (December 2026):** the homepage once had a sideways "panorama band" of these panels (pinned, photos, topics, reading) between the header and the posts. The owner found it cluttered ("highlights just below the header") and had the panels moved into the rail; the band, its `--size-panel-*` / `--space-band` tokens, the `wrap-start` utility and the rail offset were deleted (git history has them). The home page is now header, "latest", posts.
- **Timeline** (`PostCard`): hairlines between posts. Phones: the date is one small line ("21 NOV 2026 · SAT", weekday orange). From `md`: the stacked Zune date block (month, thin day, weekday, year) in its own column with a hairline beside the post. A titled post with a cover shows the cover (`aspect-card`) with the **title inside its bottom edge** over a dark fade sized by an invisible copy of the title (keep both copies' type classes identical). Titles are `text-card` 600; summaries `text-summary` grey; notes `text-note` white. Every post ends with pink tags on the left and white "continue reading →" (or "view post →") on the right. The date block is not a link.
- **Post page:** no rail. Date (line on phones, block from `md`), a large light title (`text-title`, 300), tags, the cover (bleeds edge to edge on phones), the text at a 42 rem reading width, the link card, then RSS and the share buttons in one row, and the older and newer posts as two dark tiles.
- **Lists:** posts list by year (giant thin year, older years grey) and month, one row per post; topics as tiles (first double width, then gradient, magenta, deep magenta, burnt orange, grey), two a row on phones, three from `md`; books: first a "reading" section (books being read now), then finished books by year, covers 2:3, two / three / four a row (`BookGrid`), a lettered tile when there is no cover; search with one large field and quiet results (matches pink).
- **Footer:** an oversized faint "lone voice" (`text-signoff`, `text-ghost`), the copyright line, About / Content Policy / Privacy Policy.
- **Share buttons** are `<button>`s, never links: ad blockers hide `<a>` elements with share addresses (the owner saw the row vanish in Brave). `ShareButtons` builds the address on tap. One share row per page (fixed id `share-label`).

## Content model (`src/content.config.ts`)

Posts are Markdown files in `src/content/posts/`; the file name is the address (`/posts/<name>/`), any name works.

- **Required:** `date`. **Optional:** `title`, `description`, `cover` + `coverAlt` (alt required), `tags`, `link` + `linkTitle`, `pinned`, `updated`, `draft`.
- **Kinds:** title (± cover) → titled post; cover without title → photo post; neither → note. `link` works with any kind.
- **Dates:** `date` is a date and time. Pages CMS writes the phone's clock time with `+00:00` whatever the zone, so `clockTimeAsSiteTime()` (`src/lib/format.ts`) reads the clock reading as `SITE.timeZone` (Asia/Kolkata). A hand-written real offset (`+05:30`) would be misread: write India clock time. Same date and time → later file name first. `updated` counts only when it is a later day than `date` (`editedDate()`).
- **Captions:** a Markdown image with a title becomes a figure (`src/lib/hast-captions.ts`, a Sätteri plugin; `markdown.rehypePlugins` doesn't work in Astro 7).
- **Pagination** (`src/lib/pagination.ts`): home `/`, `/page/2/`…; posts list `/posts/`, `/posts/page/2/`…. List pages live under `page/`, so post names never clash. `public/_redirects` sends `/page/1/`, `/posts/page/1/` and the old `/archive/…` addresses to the right places.
- **Eager picture:** only the homepage's first post, and only if it has a cover, loads its picture at once.
- **Covers** in `src/assets/covers/`, at least 1600 px wide; Astro makes widths up to 2000 px (`src/lib/images.ts` holds the widths and the `sizes` for cards and post pages; update them if the layout widths change).
- **Books:** `src/content/books.yaml` (title, author, optional `reading` switch, `year`, optional cover in `src/assets/books/`). A book switched on as `reading` needs no year (it isn't finished) and appears only in the books page's "reading" section (at the top, above the years) and in the rail's "reading" panel; a finished book must have a year (the schema refuses one without). `getReading()` and `getBooksByYear()` in `src/lib/books.ts`. Order within a section is the file's order.
- The About, Content Policy and Privacy Policy texts describe how the site really works (no cookies, no analytics, share buttons act only when tapped). Update them, and the `updated` date in each policy, whenever that changes.

## Writing from a phone (Pages CMS)

`.pages.yml` configures Pages CMS (https://app.pagescms.org). Saving on `main` publishes. Collections: `posts` and `books`; media folders `covers` and `books`. **Keep `.pages.yml` in step with `content.config.ts`.** `updated` starts empty (`default: ""`). The config works only on a branch that contains it.

## Motion — read before touching

Built on Astro's `<ClientRouter />` (in `BaseHead`) with prefetch on viewport.

- **Windows 10 Mobile motion (the owner asked, December 2026):** `PageMotion` (`src/components/layout/PageMotion.astro`) classifies every navigation and writes it to `<html data-nav>`; `transitions.css` animates the main column for each:
  - **`pivot-next` / `pivot-prev`:** between menu sections (also from a page inside one section to another section's list), the new content slides in 2.5 rem from the side its menu word is on (by `NAV` order), the old nudges away the other way.
  - **`drill-in`:** opening something (a post, a topic, About, a further list page): the new page zooms in from 94%, the old zooms slightly away (103%) and fades.
  - **`drill-out`:** going back up (browser Back from something opened, a post to its list, About to a section): the new page settles from 104%, the old shrinks to 96%.
  - Old content fades out in 0.15 s; new arrives in 0.35 s on the decelerate curve (`cubic-bezier(0.1, 0.9, 0.2, 1)`). Zooms grow from 20vh down the column. Distances stay small: the owner disliked a more pronounced slide earlier.
  - **The old and new main column get different names** (`page-out`, `page-in`, set by `PageMotion`), so each animates where it is. With one shared name the browser glided one box from the old (scrolled) position to the new one and slid the text over the header (seen in slow motion).
  - Without the script, `transition:name="main"` with `pageAnimation` (`src/lib/transitions.ts`, a plain forwards/back slide) is the fallback.
- **Press feedback:** tiles and round buttons shrink to 97% while pressed (`tilt`: pinned card, the rail's topic and reading tiles, topic tiles, older/newer tiles, card covers, photo posts, round buttons). Not on elements that already have their own `transition` property (two classes setting `transition-property` would clash).
- **Post cover:** opening a post from a page that shows its card moves the card's cover into the post page's cover, and back (`CoverFlight`, 0.45 s). Card and post covers share `aspect-card`, so the picture never zooms. `CoverFlight` finds the post page's cover through `.article [data-cover]` and cards through `article[data-post-id] [data-cover]`: keep the `article` class and those attributes.
- **Everything else** (header, rail, footer) is part of the page background, which cross-fades: unchanged parts show no change; the rail fades out when opening a post.
- **Panorama word** drift on scroll (`panorama-drift`).
- **Rules from real bugs:** never put a static `transition:name` on list items; never pass an empty `transition:name`; never name the header or its parts; a shared element must not sit inside an element that is itself animating; page scripts go in `astro:page-load` listeners; links to files (RSS) get `data-astro-reload` (`RoundButton` does it); test transition CSS by editing source and rebuilding.

## SEO (`BaseHead.astro`, `src/lib/seo.ts`)

Unique titles and descriptions, canonical links, robots meta, Open Graph and Twitter tags. Link-preview images are 1200×630: covers are cropped; other pages use `public/og-default.jpg` (Commissioner, the glowing panorama word, the Zune shapes and the name, no tagline; regenerate it with Playwright if the look changes). JSON-LD: `WebSite` with `SearchAction` on page 1, `BlogPosting` and `BreadcrumbList` on posts, breadcrumbs on topics. Sitemap excludes `/search/`; `robots.txt` is generated; search and 404 are `noindex`. RSS (`/rss.xml`) has full content, covers and links.

## Search

Pagefind indexes `[data-pagefind-body]` (post pages) after `astro build`; the date and tags are ignored, the date passed as meta. Search **doesn't work in `npm run dev`**.

## Commands and testing

```sh
npm install
npm run dev           # drafts visible; no search
npm run build         # astro check (0 errors / 0 warnings) + build + pagefind
npm run preview
npm run format        # Prettier + Tailwind class sorting
npm run test:pages    # every page at 390, 640, 768, 1024, 1440 px
```

- **`npm run test:pages`** (`scripts/check-pages.ts`): serves `dist`, opens every page at the five widths, and reports pages that scroll sideways, pages without exactly one `<h1>`, images without `alt`, and tap targets under 44 px. Full-page screenshots go to `test-results/shots/<width>/` (git-ignored). `-- --compare <dir>` lists screenshots that changed, byte for byte: copy `test-results/shots` aside before a refactor and compare after. It takes the screenshot before probing tap targets (the probes scroll things). Takes a few minutes with many posts (run it with a long timeout).
- **Test content:** with only real content (one post, one book) many layouts can't be judged. Add temporary posts and books for checks and remove them before committing; never commit test content.
- **Slow motion:** CDP `Animation.enable` and `Animation.setPlaybackRate({ playbackRate: 0.1 })`, then screenshots every ~900 ms during a navigation.
- **Motion audit:** record computed `view-transition-name`s on `astro:before-swap` and `astro:after-swap`. Expected: `root`, `page-out` (old side only), `page-in` (new side only), and `post-cover` only when a cover travels (it must appear on both sides). Also check `<html data-nav>` and the animation names (`document.getAnimations()`): for example home → topics is `pivot-next` (`lv-in-from-right`), opening a post is `drill-in` (`lv-zoom-in`).
- Chromium and Playwright are preinstalled in this environment; don't run `playwright install`.

## Open items

- **Waiting on the owner:** real content (posts, About, policies, intro text); checking the new design and motion on the iPhone; submitting the sitemap to Google Search Console and Bing.
- **Offered, not chosen:** security headers in `public/_headers`, a light theme, Cloudflare Web Analytics (would need a privacy-policy change).
- **Rejected:** comments, comment counts, reading time, a "photos" section in the menu, a sticky sidebar, a personal name or photo.
