import { mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

import { writeSocialPreview, AVATARS, SPECS, safeBox, maskedZones } from '../src/index.js'

// Needs `pnpm generate` first: it renders the banners and pictures this page mocks up.
const __dirname = dirname(fileURLToPath(import.meta.url))
const SHOWCASE = resolve(__dirname, '../docs/showcase')
const OUT = resolve(__dirname, '../out')
const png = (name: string) => resolve(SHOWCASE, `${name}.png`)

mkdirSync(OUT, { recursive: true })
export const previewPath = resolve(OUT, 'social-preview.html')

writeSocialPreview(previewPath, {
  name: 'Acme',
  bio: 'Your tagline goes here.',
  networks: {
    x:        { banner: png(SPECS.TWITTER_BANNER.name),  avatar: png(AVATARS.X.name) },
    linkedin: { banner: png(SPECS.LINKEDIN_BANNER.name), avatar: png(AVATARS.LINKEDIN.name) },
    youtube:  { banner: png(SPECS.YOUTUBE_BANNER.name),  avatar: png(AVATARS.YOUTUBE.name) },
    reddit:   { banner: png(SPECS.REDDIT_BANNER.name),   avatar: png(AVATARS.REDDIT.name) },
    discord:  { banner: png(SPECS.DISCORD_BANNER.name),  avatar: png(AVATARS.DISCORD.name) },
  },
})

for (const spec of [SPECS.TWITTER_BANNER, SPECS.LINKEDIN_BANNER, SPECS.YOUTUBE_BANNER, SPECS.REDDIT_BANNER, SPECS.DISCORD_BANNER]) {
  console.log(spec.name, 'zones:', maskedZones(spec).length, 'safe box:', JSON.stringify(safeBox(spec)))
}
