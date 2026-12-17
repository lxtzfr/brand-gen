import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

import { writeSocialPreview, assertLimits, AVATARS, SPECS, safeBox, maskedZones, type SocialPreviewOptions } from '../src/index.js'

// Needs `pnpm generate` first: it renders the banners and pictures this page mocks up.
const __dirname = dirname(fileURLToPath(import.meta.url))
const SHOWCASE = resolve(__dirname, '../docs/showcase')
const png = (name: string) => resolve(SHOWCASE, `${name}.png`)

// Committed next to the showcase, so the README can link a ready page.
export const previewPath = resolve(__dirname, '../docs/social-preview.html')

// One entry per network: its images, who it is (the library builds the links from it; an explicit
// `view` / `edit` / `editTexts` URL wins) and the texts to paste, per language. `field` gives the label and the limit.
const kit: SocialPreviewOptions = {
  name: 'Acme',
  bio: 'Your tagline goes here.',
  // Extra sections go before the networks: the website's assets share the page.
  sections: [{
    title: 'Website',
    note: 'Favicons, app icon, logo and Open Graph image.',
    icons: [
      { label: 'logo SVG', path: resolve(SHOWCASE, 'favicon.svg') },
      { label: 'logo PNG', path: png(SPECS.LOGO_SQUARE.name) },
    ],
    assets: [{ label: 'og', path: png(SPECS.OG.name) }],
    files: ['favicon.svg', 'favicon.ico', `${SPECS.FAVICON_16.name}.png`, `${SPECS.FAVICON_32.name}.png`, 'apple-touch-icon.png', `${SPECS.LOGO_SQUARE.name}.png`, `${SPECS.OG.name}.png`]
      .map((name) => ({ path: resolve(SHOWCASE, name) })),
  }],
  networks: {
    x: {
      banner: png(SPECS.TWITTER_BANNER.name), avatar: png(AVATARS.X.name), handle: 'acme',
      texts: [{ field: 'bio', values: { en: 'Acme makes anvils that fall on roadrunners. Free shipping in the desert.', fr: 'Acme fabrique des enclumes qui tombent sur les coyotes. Livraison gratuite dans le désert.' } }],
    },
    linkedin: {
      banner: png(SPECS.LINKEDIN_BANNER.name), avatar: png(AVATARS.LINKEDIN.name), handle: 'acme', id: '1234567',
      texts: [
        { field: 'tagline', values: { en: 'Anvils, rockets and rocket-powered anvils.', fr: 'Enclumes, fusées et enclumes à fusée.' } },
        { field: 'overview', values: { en: 'Acme has supplied the desert since 1949.', fr: 'Acme équipe le désert depuis 1949.' } },
      ],
    },
    youtube: {
      banner: png(SPECS.YOUTUBE_BANNER.name), avatar: png(AVATARS.YOUTUBE.name), handle: 'acme', id: 'UC0000000000000000000000',
      texts: [{ field: 'description', values: { en: 'Unboxings, crash tests and the occasional explosion.', fr: 'Déballages, crash tests et quelques explosions.' } }],
    },
    reddit: {
      banner: png(SPECS.REDDIT_BANNER.name), avatar: png(AVATARS.REDDIT.name), handle: 'acme',
      texts: [{ field: 'description', values: { en: 'Share your Acme builds and near misses.', fr: 'Partagez vos montages Acme et vos accidents évités.' } }],
    },
    discord: {
      banner: png(SPECS.DISCORD_BANNER.name), invite: 'acme-invite',
      note: 'Banner needs boost level 2.',
      texts: [{ field: 'description', values: { en: 'Help, builds and ideas around Acme products.', fr: 'Aide, montages et idées autour des produits Acme.' } }],
    },
    discordBot: {
      banner: png(SPECS.DISCORD_PROFILE_BANNER.name), avatar: png(AVATARS.DISCORD.name), id: '000000000000000000',
      note: 'A bot that posts on the server: picture and banner on the developer portal.',
      texts: [{ field: 'about', values: { en: 'The Acme bot: drop alerts and anvil tracking.', fr: 'Le bot Acme : alertes de chute et suivi des enclumes.' } }],
    },
    github: {
      avatar: png(AVATARS.GITHUB.name), handle: 'acme',
      texts: [{ field: 'bio', values: { en: 'Open-source anvils.', fr: 'Enclumes open source.' } }],
    },
    instagram: { avatar: png(AVATARS.INSTAGRAM.name), handle: 'acme', texts: [{ field: 'bio', values: { en: 'Anvils, daily.', fr: 'Des enclumes, tous les jours.' } }] },
    tiktok: { avatar: png(AVATARS.TIKTOK.name), handle: 'acme', texts: [{ field: 'bio', values: { en: 'Anvils, fast.', fr: 'Des enclumes, vite.' } }] },
  },
}

assertLimits(kit.networks)
writeSocialPreview(previewPath, kit)

for (const spec of [SPECS.TWITTER_BANNER, SPECS.LINKEDIN_BANNER, SPECS.YOUTUBE_BANNER, SPECS.REDDIT_BANNER, SPECS.DISCORD_BANNER, SPECS.DISCORD_PROFILE_BANNER]) {
  console.log(spec.name, 'zones:', maskedZones(spec).length, 'safe box:', JSON.stringify(safeBox(spec)))
}
