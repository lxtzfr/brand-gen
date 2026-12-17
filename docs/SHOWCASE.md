# Showcase

Every asset produced by [`examples/generate.ts`](../examples/generate.ts) — the placeholder
"Acme" brand, regenerated with `pnpm generate`. Nothing here is hand-tuned per platform beyond
picking icon/text sizes that fit each frame; the centering, gap and padding all come from
[`bannerFrame`](../src/layout.ts).

## Logo & app icon

| Logo | Apple touch icon | Favicon |
|---|---|---|
| <img src="showcase/logo.png" width="160"> | <img src="showcase/apple-touch-icon.png" width="90"> | <img src="showcase/favicon-32.png"> |
| `SPECS.LOGO_SQUARE` — 512×512 | `SPECS.APPLE_TOUCH_ICON` — 180×180 | `SPECS.FAVICON_32` — 32×32 |

Also generated: [`favicon.svg`](showcase/favicon.svg), [`favicon-16.png`](showcase/favicon-16.png) (16×16), [`favicon.ico`](showcase/favicon.ico) (multi-resolution, packed from the 16/32 PNGs).

## OG image

<img src="showcase/og.png" width="700"><br>
<sub><code>SPECS.OG</code> — 1200×630</sub>

## GitHub social preview

<img src="showcase/github-social-preview.png" width="700"><br>
<sub><code>SPECS.GITHUB_SOCIAL_PREVIEW</code> — 1280×640</sub>

## Twitter / X banner

<img src="showcase/twitter-banner.png" width="700"><br>
<sub><code>SPECS.TWITTER_BANNER</code> — 1500×500</sub>

## Reddit banner

<img src="showcase/reddit-banner.png" width="700"><br>
<sub><code>SPECS.REDDIT_BANNER</code> — 1920×384</sub>

## Discord banner

<img src="showcase/discord-banner.png" width="500"><br>
<sub><code>SPECS.DISCORD_BANNER</code> — 960×540</sub>

## Discord bot profile banner

<img src="showcase/discord-profile-banner.png" width="500"><br>
<sub><code>SPECS.DISCORD_PROFILE_BANNER</code> — 680×240</sub>

## LinkedIn banner

<img src="showcase/linkedin-banner.png" width="700"><br>
<sub><code>SPECS.LINKEDIN_BANNER</code> — 4200×700</sub>

## YouTube banner

<img src="showcase/youtube-banner.png" width="700"><br>
<sub><code>SPECS.YOUTUBE_BANNER</code> — 2560×1440, content inside <code>SPECS.YOUTUBE_SAFE_AREA</code> (1546×423)</sub>

## Avatars

| X | LinkedIn | Discord | Reddit | YouTube | GitHub | Instagram | TikTok |
|---|---|---|---|---|---|---|---|
| <img src="showcase/x-avatar.png" width="64"> | <img src="showcase/linkedin-logo.png" width="64"> | <img src="showcase/discord-icon.png" width="64"> | <img src="showcase/reddit-icon.png" width="64"> | <img src="showcase/youtube-avatar.png" width="64"> | <img src="showcase/github-avatar.png" width="64"> | <img src="showcase/instagram-avatar.png" width="64"> | <img src="showcase/tiktok-avatar.png" width="64"> |
| 400 | 400 | 512 | 256 | 800 | 500 | 320 | 200 |

---

Regenerate all of the above with:

```sh
pnpm generate
```
