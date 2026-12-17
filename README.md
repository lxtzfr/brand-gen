# brand-gen

**[brandgen.lxtz.fr](https://brandgen.lxtz.fr)**: a tour, and the example brand's [live preview page](https://brandgen.lxtz.fr/social-preview.html).

A small TypeScript engine for generating brand image assets — OG images, social banners,
square logos, favicons — from code instead of a design tool. Built on
[satori](https://github.com/vercel/satori) (flexbox → SVG), [resvg](https://github.com/RazrFalcon/resvg)
(SVG → PNG) and [sharp](https://sharp.pixelplumbing.com/) (compositing).

The **core** knows how to render and compose images, and ships a catalog of standard
dimensions (OG, X, LinkedIn, Discord, Reddit and YouTube banners, GitHub social preview, each
network's avatar, favicon, app icon…). It knows nothing about *your* brand. Each project brings its own colors, icon,
fonts and layout in a small set of files, and calls into the core to render them.

## Showcase

Generated with [`examples/`](examples) — a minimal, from-scratch placeholder brand ("Acme",
not tied to any real product) demonstrating the core's layout helpers.

<p align="center">
  <img src="docs/showcase/og.png" width="600" alt="OG image example"><br>
  <sub><code>SPECS.OG</code> — 1200×630</sub>
</p>

<p align="center">
  <img src="docs/showcase/twitter-banner.png" width="500" alt="Twitter/X banner example"><br>
  <sub><code>SPECS.TWITTER_BANNER</code> — 1500×500</sub>
</p>

<p align="center">
  <img src="docs/showcase/logo.png" width="120" alt="Square logo example"><br>
  <sub><code>SPECS.LOGO_SQUARE</code> — 512×512</sub>
</p>

→ [See every generated asset](docs/SHOWCASE.md) (favicon, app icon, avatars, LinkedIn/Discord/Reddit/YouTube banners…).

→ [The social preview page](https://brandgen.lxtz.fr/social-preview.html) of the same brand
([`docs/social-preview.html`](docs/social-preview.html)):
each network's profile mocked at its real size on desktop and mobile, with what the network hides hatched, the edit /
view links and the texts with their character counters. Click a banner or a picture to download it.

Regenerate both yourself:

```sh
pnpm generate   # the images, into docs/showcase/
pnpm preview    # the page, into docs/social-preview.html
```

## How it's organized

```
src/               core engine — generic, no brand knowledge
  vnode.ts          div/span/img — a tiny satori vnode builder
  fonts.ts          loadFont() — load any font file for satori
  pattern.ts        scatterPattern()/diagonalPattern() — repeating icon backgrounds
  layout.ts         bannerFrame/logoFrame/headerRow — recommended centering, gap & padding
  render.ts         renderVnode/renderBanner/renderLayers/buildFavicon — the PNG/ICO pipeline
  specs.ts          SPECS — standard dimensions per asset type (OG, banners, favicon…)
  zones.ts          NETWORKS/maskedZones()/safeBox() — what each network hides of a banner
  safe-frame.ts     safeFrame() — bannerFrame whose content stays in safeBox()
  preview.ts        writeSocialPreview() — the one page per brand: mock-ups, links, texts
  preview-profile.ts  that page's links, embedded images and texts with counters
  social.ts         SOCIAL_NETWORKS (character limits), profileLinks(), assertLimits() — the social profile kit
  html.ts           escaping and image inlining for the page
  index.ts          public exports

examples/           one project's "personalization" — swap this for your own brand
  colors.ts, icon.ts, fonts.ts, components.ts, pattern.ts, templates.ts, generate.ts, preview.ts
```

Each brand's personalization is a self-contained set of files:

| file            | responsibility                                             |
|-----------------|-------------------------------------------------------------|
| `colors.ts`     | your palette                                                |
| `icon.ts`       | your icon/logo mark — any SVG, any icon library              |
| `fonts.ts`      | which font files to load                                     |
| `components.ts` | small reusable pieces (icon box, brand wordmark, slogan)     |
| `pattern.ts`    | (optional) background pattern, built on `scatterPattern`     |
| `templates.ts`  | one function per asset (`tplOG`, `tplTwitterBanner`, …)      |
| `generate.ts`   | orchestrates rendering and writes/copies the output files    |
| `preview.ts`    | the social kit (links, texts) and the preview page           |

Nothing in `src/` imports from `examples/` — the dependency only goes one way.

## Available specs

`SPECS` is just a catalog of dimensions — it doesn't force any particular layout on you.

| `SPECS.*`          | dimensions | typical use                        |
|---------------------|------------|-------------------------------------|
| `OG`                | 1200×630   | Open Graph / link preview image     |
| `GENERIC_COVER`     | 1200×400   | Generic wide cover image, no fixed platform |
| `TWITTER_BANNER`    | 1500×500   | X header (the profile photo covers its bottom left) |
| `LINKEDIN_BANNER`   | 4200×700   | LinkedIn page cover (the page logo covers its bottom left) |
| `DISCORD_BANNER`    | 960×540    | Discord server banner (16:9)        |
| `DISCORD_PROFILE_BANNER` | 680×240 | Discord user / bot profile banner (~17:6) |
| `REDDIT_BANNER`     | 1920×384   | Reddit community banner (mobile crops the edges) |
| `YOUTUBE_BANNER`    | 2560×1440  | YouTube channel banner              |
| `YOUTUBE_SAFE_AREA` | 1546×423   | its centre, the only part every screen shows |
| `GITHUB_SOCIAL_PREVIEW` | 1280×640 | a GitHub repository's social preview |
| `FAVICON_16`        | 16×16      | favicon (small)                     |
| `FAVICON_32`        | 32×32      | favicon (standard)                  |
| `APPLE_TOUCH_ICON`  | 180×180    | iOS home-screen icon                |
| `LOGO_SQUARE`       | 512×512    | square app icon / logo              |
| `BUSINESS_CARD`     | 1004×650   | 85×55mm (ISO/EU) print business card, 300dpi, no bleed |

`AVATARS` lists each network's profile picture, all square: `X` 400, `LINKEDIN` 400, `DISCORD` 512,
`REDDIT` 256, `YOUTUBE` 800, `GITHUB` 500, `INSTAGRAM` 320, `TIKTOK` 200. All but LinkedIn crop it to a circle;
fill the background (no transparency), since each network puts its own color behind it. `DISCORD` is a bot's picture:
a Discord server's profile shows none (its channel list only has the banner).

Need a size that's not listed? `SPECS` is just a plain object — pass your own
`{ width, height }` anywhere a spec is expected, or add to your own copy.

## Adding your own brand

1. Copy the `examples/` directory into your own project as a starting point.
2. Swap `colors.ts` and `icon.ts` for your own.
3. Adjust `templates.ts` — use `safeFrame(spec, options, ...children)` for a network banner (the content stays out of
   what the network hides), `bannerFrame(spec, options, ...children)` for the rest (recommended gap/padding are
   computed from the spec, or pass your own) and `SPECS.*` for standard dimensions. You're not required to use `bannerFrame` at all —
   it's a convenience, not a contract; build the `div`/`span`/`img` tree however you want
   as long as it renders at the target width/height.
4. Point `generate.ts` at wherever your project wants the output files.

Everything under `examples/` is yours to reshape — there's no fixed interface a
"personalization" has to implement:

- **Pattern** — `pattern.ts` isn't required. Build your own from `scatterPattern` (randomly
  placed/sized/rotated stroke icons) or `diagonalPattern` (one filled tile repeated on a
  staggered grid — the "Fall Guys background" look), compose a different background
  entirely with `sharp`, or skip the pattern layer and pass `undefined` to `renderBanner`.
- **Icon** — `icon.ts` can wrap any icon library (Lucide, Heroicons, a custom SVG export,
  a logo file) — the core only ever deals in `<img src="data:image/svg+xml...">` or plain
  vnodes, never a specific icon set.
- **Banners** — `templates.ts` can lay out content however you like per asset: different
  copy, different composition (e.g. left-aligned instead of centered), extra decorative
  elements, per-platform color variants. One function per `SPECS` entry is a convention
  here, not a requirement.

## Core API

```ts
import {
  // primitives
  div, span, img, loadFont,
  // rendering
  renderVnode, renderBanner, renderLayers, buildFavicon,
  // layout
  bannerFrame, safeFrame, logoFrame, headerRow, recommendedGap, recommendedPadding,
  // specs
  SPECS, AVATARS,
} from 'brand-gen'
```

- `SPECS`, `AVATARS` — see [Available specs](#available-specs) above.
- `renderVnode(vnode, w, h, fonts)` → PNG buffer.
- `renderBanner(w, h, content, fonts, background, patternSvg?)` → PNG buffer, with an
  optional pattern layer composited underneath. `background` is a flat `RgbColor`.
- `renderLayers(w, h, layers, fonts, underColor?)` → PNG buffer, compositing an arbitrary
  bottom-to-top stack of layers (`{ kind: 'vnode' | 'svg' | 'png', ... }`). More flexible
  than `renderBanner`: the background can itself be a styled vnode (gradient, non-rectangular
  shape…) instead of a flat color, and there's no fixed "background + pattern + content"
  shape — pass as many or as few layers as the asset needs (e.g. a pattern-only banner with
  no content layer on top).
- `buildFavicon(svg, sizes)` → `{ ico, pngs }`. Sizes above 256 come back as PNGs but are
  left out of the `.ico` itself (its directory format can't address them), so you can
  request e.g. `[16, 32, 192, 512]` in one call.
- `scatterPattern(w, h, count, size, iconPaths)` → SVG string of a randomly scattered-icon
  background, given any 24×24-viewBox icon markup (rendered as strokes).
- `diagonalPattern(w, h, tileMarkup, viewBoxW, viewBoxH, options?)` → SVG string of one
  already-colored/filled tile repeated on a staggered diagonal grid (same size, same
  rotation, alternating row offset) — the "Fall Guys background" look, as opposed to
  `scatterPattern`'s randomized confetti placement.
- `bannerFrame` / `logoFrame` / `headerRow` — layout scaffolding with sensible defaults
  (see `src/layout.ts`), all overridable.
- `maskedZones(spec, devices?)` → the areas the networks hide on a banner spec (profile picture
  overlay, mobile crop, YouTube's safe area…), as pixel rects of `spec`, per device.
- `safeBox(spec, options?)` → the rect (px) hidden on no device, minus a recommended padding: lay your content out in it.
- `safeFrame(spec, options?, ...children)` → like `bannerFrame`, with the children centred in `safeBox(spec)`.
- `writeSocialPreview(htmlPath, { name, bio?, languages?, networks, sections? })` → one self-contained HTML page per brand: per network the
  profile header mock-ups (desktop and mobile, Discord's channel list and bot popout, hidden zones hatched, with a toggle), "View page" / "Edit page" links (a click on a
  banner or a picture downloads it), and the texts per language with counter vs limit and a copy button; see
  `pnpm preview` (run `pnpm generate` first). Layouts live in `src/zones.ts`, with source and date per value (most
  measured on the live pages in 2026-12; mobile layouts are partly approximations).
- `sections` adds sections before the networks, `{ title, note?, icons?, assets?, files? }`: `icons` side by side at the same
  size (the logo as SVG and as PNG), `assets` the large images (OG…) at most 640 px wide, `files` a download button per file
  with its size (every favicon and app icon size), so the website's and the socials' assets live on one page.
  YouTube without `id` links to `studio.youtube.com` (opens the signed-in channel).
- `networks[id]` is a `SocialProfile`: `avatar`, `banner` (image paths), `handle` / `id` / `invite` (the links are built from
  them by `profileLinks(id, profile)`; an explicit `view`, `edit`, `editTexts` URL wins), `note`, and `texts`:
  `{ field: 'bio', values: { en, fr } }` — `field` gives the label and the limit from `SOCIAL_NETWORKS[id].fields`
  (X bio 160, LinkedIn tagline 120 / overview 2000, Discord 120, Discord bot about 400, Reddit 500, YouTube 1000, GitHub bio 160 / repo 350,
  Instagram 150, TikTok 80; sources in `src/social.ts`).
- `assertLimits(networks)` throws when a text is over its limit (`overLimit` lists them): call it before generating.
