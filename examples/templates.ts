import { div, span, bannerFrame, safeFrame, logoFrame, headerRow, img, SPECS, type VNode, type AssetSpec } from '../src/index.js'
import { ACCENT, TEXT_COLOR, BOX_BG } from './colors.js'
import { boltUrl } from './icon.js'
import { iconBox, brandText, sloganLine } from './components.js'

const SLOGAN = ['Your tagline', 'goes here.'] as const

function sloganBlock(fontSize = 64): VNode {
  return div({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 },
    sloganLine(SLOGAN[0], fontSize),
    sloganLine(SLOGAN[1], fontSize),
  )
}

/** Square logo (1:1) — icon on solid bg, no box */
export function tplLogo(size: number = SPECS.LOGO_SQUARE.width, color = ACCENT): VNode {
  const iconSize = Math.round(size * 0.6)
  return logoFrame(size, img(boltUrl(iconSize, color), iconSize), { background: BOX_BG })
}

/** OG image, and GitHub's social preview (same layout, a little larger) */
export function tplOG(spec: AssetSpec = SPECS.OG): VNode {
  return bannerFrame(spec, { gap: 36, padding: 0 },
    headerRow(24, iconBox(96, 56), brandText(72)),
    sloganBlock(64),
  )
}

// The network banners lay their content out in `safeFrame`: centred in what no network hides (profile picture,
// server name, mobile crops). Sizes are picked to fit each safe box (satori cannot measure).

/** Twitter/X profile banner: the photo covers the bottom left */
export function tplTwitterBanner(): VNode {
  return safeFrame(SPECS.TWITTER_BANNER, { gap: 24 },
    headerRow(18, iconBox(64, 38, ACCENT), brandText(52)),
    sloganBlock(52),
  )
}

/** LinkedIn page cover: the page logo covers the bottom left, so the tagline sits right of it, on one line */
export function tplLinkedIn(): VNode {
  return safeFrame(SPECS.LINKEDIN_BANNER, { gap: 36 },
    headerRow(36, iconBox(140, 88), brandText(100)),
    span({ fontFamily: 'Inter', fontWeight: 600, fontSize: 72, color: TEXT_COLOR, letterSpacing: -2, lineHeight: 1 }, SLOGAN.join(' ')),
  )
}

/** Discord server banner: Discord asks for no logo or text in it (the server name sits over its top), so just the mark */
export function tplDiscord(): VNode {
  return safeFrame(SPECS.DISCORD_BANNER, {}, iconBox(150, 90))
}

/** Discord bot profile banner: the picture covers the bottom left of a small popout */
export function tplDiscordBot(): VNode {
  return safeFrame(SPECS.DISCORD_PROFILE_BANNER, { gap: 12 },
    headerRow(12, iconBox(48, 30), brandText(36)),
    sloganBlock(28),
  )
}

/** YouTube channel banner: everything inside the band every screen shows */
export function tplYouTube(): VNode {
  return safeFrame(SPECS.YOUTUBE_BANNER, { gap: 24 },
    headerRow(20, iconBox(88, 52), brandText(66)),
    sloganBlock(56),
  )
}

/** Reddit community banner: desktop shows a thin band, so brand and tagline side by side */
export function tplReddit(): VNode {
  return safeFrame(SPECS.REDDIT_BANNER, { direction: 'row', gap: 48 },
    headerRow(18, iconBox(72, 44), brandText(56)),
    span({ fontFamily: 'Inter', fontWeight: 600, fontSize: 48, color: TEXT_COLOR, letterSpacing: -1, lineHeight: 1 }, SLOGAN.join(' ')),
  )
}
