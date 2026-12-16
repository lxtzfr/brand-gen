import { div, span, bannerFrame, logoFrame, headerRow, img, SPECS, type VNode, type AssetSpec } from '../src/index.js'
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

/** Twitter/X profile banner */
export function tplTwitterBanner(): VNode {
  return bannerFrame(SPECS.TWITTER_BANNER, { gap: 28, padding: 0 },
    headerRow(20, iconBox(80, 46, ACCENT), brandText(60)),
    sloganBlock(64),
  )
}

/** LinkedIn banner — short and wide, so the tagline stays on one line. Laid out at 720 px wide, then scaled. */
export function tplLinkedIn(): VNode {
  const s = SPECS.LINKEDIN_BANNER.width / 720
  const px = (n: number) => Math.round(n * s)
  return bannerFrame(SPECS.LINKEDIN_BANNER, { gap: px(10), padding: 0 },
    headerRow(px(12), iconBox(px(48), px(30)), brandText(px(32))),
    span({
      fontFamily: 'Inter', fontWeight: 600, fontSize: px(22),
      color: TEXT_COLOR, letterSpacing: -s, lineHeight: 1,
    }, SLOGAN.join(' ')),
  )
}

/** Discord server banner */
export function tplDiscord(): VNode {
  return bannerFrame(SPECS.DISCORD_BANNER, { gap: 24, padding: 0 },
    headerRow(20, iconBox(80, 50), brandText(64)),
    sloganBlock(60),
  )
}

/** YouTube channel banner — everything inside the centred safe area */
export function tplYouTube(): VNode {
  return bannerFrame(SPECS.YOUTUBE_BANNER, { gap: 28, padding: 0 },
    headerRow(24, iconBox(96, 56), brandText(72)),
    sloganBlock(72),
  )
}

/** Reddit community banner */
export function tplReddit(): VNode {
  return bannerFrame(SPECS.REDDIT_BANNER, { gap: 24, padding: 0 },
    headerRow(22, iconBox(80, 50), brandText(62)),
    sloganBlock(56),
  )
}
