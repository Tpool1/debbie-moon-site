# Debbie Moon — Portfolio Site

Three-page marketing site for Debbie Moon, replacing the current Wix site at
`dmoonmarketing.com`.

Next.js (App Router) + TypeScript, built as a **fully static site**. No server
runtime — the build emits plain HTML/CSS/JS to `out/`.

## Commands

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

`npm run build` writes the deployable site to `out/`. To preview that output
exactly as it will be served:

```bash
npx serve out
```

## Content management

The site has a small, structured **Sanity CMS** for Debbie. It only exposes
copy, links, accessible image descriptions, lists, cards, and SEO text — no
layout, CSS, arbitrary HTML, or route controls.

The public website remains a fully static export. During `npm run build`, the
site reads the latest **published** content from Sanity. If Sanity has not been
configured yet, or is temporarily unavailable, it uses the existing versioned
content in `src/content/` so a deploy is never blocked.

### Initial CMS setup

1. Create a Sanity project and its `production` dataset with public read access.
   Only published website content is readable; Sanity roles still keep all
   write access private.
2. Copy `.env.example` to `.env.local`, then add the project ID and dataset.
3. The standalone Studio lives alongside this app at
   `../studio-debbie-moon-portfolio`. Start it with `npm run dev` from that
   folder. Invite Debbie as an **Editor** and
   keep a developer as the only **Administrator**. The Studio uses Sanity's
   authentication; it is not part of the public site.
4. Seed the current content and media once from the Studio folder, using the
   logged-in Sanity account:

   ```bash
   npx sanity exec migrations/seed.ts --with-user-token
   ```

   The command stops if a document already exists. Use `-- --replace` only when
   intentionally overwriting all four CMS documents. Review each document in
   Studio, then publish it.
5. The Studio is deployed at
   [debbie-moon-portfolio.sanity.studio](https://debbie-moon-portfolio.sanity.studio/).
6. The public site is deployed by GitHub Pages. A content publish is included
   in the next GitHub Pages build. The workflow also accepts a
   `repository_dispatch` event named `sanity-publish`; connect a Sanity webhook
   to GitHub's repository-dispatch API if immediate rebuilds are needed. This
   requires a GitHub token that can dispatch workflows, so it is intentionally
   not committed to this repo.

The dataset's write access must remain private. The public site uses only the
Sanity project ID and dataset name because public, published website copy is
already emitted into the generated HTML.

### Editorial guardrails

- Do not edit the document IDs, route destinations, or fixed item counts.
- Use the image field and supply a specific, useful alt description for every
  content image. Decorative layout assets remain code-owned in `public/`.
- Review the published public page after any portfolio-media replacement before
  sharing it.

## Local source-content fallback

Until all four CMS documents have been populated and published, these files are
the checked-in fallback used by local development and deployment:

| File | Contains |
|---|---|
| `site.ts` | Name, LinkedIn, email parts, nav, global CTA |
| `home.ts` | Hero, credibility strip, challenges, stats, disciplines, cards |
| `workWithMe.ts` | Engagement types, how it works, cost, fit criteria |
| `about.ts` | Story, selected work, feedback quotes, certifications |
| `campaign.ts` | The 12 Bad Molecules pieces |

Changing wording means editing one of these files. Nothing else needs to move.

## Notable implementation details

**Challenge list** (`src/components/ChallengeList.tsx`) — the old site revealed
each approach on hover only, which strands touch and keyboard users. Each row is
a real `<button aria-expanded>`: it opens on click/tap everywhere, and
*additionally* on hover when the device reports a fine pointer. On hover devices
a click commits rather than toggles, because the row is already open by the time
the click lands.

**Campaign carousel** (`src/components/CampaignCarousel.tsx`) — the track is a
CSS `scroll-snap` row, so all 12 slides stay reachable with JavaScript disabled.
The component only layers on arrows, dots, keyboard arrows, and active-slide
tracking via `IntersectionObserver`.

**Email obfuscation** (`src/components/ObfuscatedEmail.tsx`) — the address is
assembled on the client. The static HTML contains it *reversed*
(`moc.liamg@...`), flipped back visually with `direction: rtl`. A scraper
regexing the HTML extracts a nonsense address that bounces. LinkedIn is the
primary contact route site-wide and is a plain anchor needing no JavaScript.

**Static-export constraints** — `next/image`'s optimizer needs a server, so
`images.unoptimized` is set and images ship pre-sized as WebP. Only three
components are client components; everything else ships zero JavaScript.

## Verified

- Builds clean; `out/` contains `index.html`, `work-with-me/`, `about/`,
  `sitemap.xml`, `robots.txt`
- **0 axe violations** (WCAG 2.1 A + AA) on all three pages at desktop and mobile
- No console errors, no horizontal overflow at 1440 / 768 / 375
- Carousel: all 12 slides reachable by drag, arrows, dots, and arrow keys;
  still scrolls with JavaScript disabled
- No harvestable email address in any exported `.html`

## Deploying

`out/` is a plain static directory — Vercel, Netlify, and Cloudflare Pages all
work with zero configuration (build command `npm run build`, output `out`).

Pointing `dmoonmarketing.com` at it is a DNS change at the registrar, which also
means moving the domain off Wix.

## Before launch — needs Debbie's sign-off

1. **Campaign IP.** The Bad Molecules artwork and the noble.ai / simplifyx.com
   screenshots are owned by the companies they were made for. Every use credits
   her role and the owner, which is standard portfolio practice — but she said
   she was still deciding what's shareable publicly, so this needs an explicit
   yes before DNS switches.
2. **Claude for Marketing** currently renders with an "In progress" tag in
   `about.ts`. Delete the entry to hold it back until complete.
3. **Résumé** — `public/debbie-moon-resume.pdf` is the existing two-page file.
   Swap in the one-page version when it exists (same filename, no code change).
