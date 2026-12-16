export interface AssetSpec {
  name:   string
  width:  number
  height: number
}

/** Standard dimensions for common web/social assets. Consumers pick which ones they need. */
export const SPECS = {
  OG:               { name: 'og',               width: 1200, height: 630 },
  GENERIC_COVER:    { name: 'cover',             width: 1200, height: 400 },
  /** X header. The profile photo covers its bottom left. */
  TWITTER_BANNER:   { name: 'twitter-banner',   width: 1500, height: 500 },
  /** LinkedIn page cover (6:1), LinkedIn's minimum and recommended size. The page logo covers its bottom left. */
  LINKEDIN_BANNER:  { name: 'linkedin-banner',  width: 4200, height: 700 },
  /** Discord server banner (16:9), shown small at the top of the channel list. */
  DISCORD_BANNER:   { name: 'discord-banner',   width: 960,  height: 540 },
  /** Discord user / bot profile banner (~17:6), shown at the top of the profile popout. */
  DISCORD_PROFILE_BANNER: { name: 'discord-profile-banner', width: 680, height: 240 },
  /** Reddit community banner. Mobile crops its edges: keep content centred. */
  REDDIT_BANNER:    { name: 'reddit-banner',    width: 1920, height: 384 },
  /** YouTube channel banner. Only YOUTUBE_SAFE_AREA, centred, shows on every screen; the rest is for TVs. */
  YOUTUBE_BANNER:   { name: 'youtube-banner',   width: 2560, height: 1440 },
  YOUTUBE_SAFE_AREA: { name: 'youtube-safe-area', width: 1546, height: 423 },
  /** A GitHub repository's social preview (Settings → Social preview). */
  GITHUB_SOCIAL_PREVIEW: { name: 'github-social-preview', width: 1280, height: 640 },
  FAVICON_16:       { name: 'favicon-16',       width: 16,   height: 16  },
  FAVICON_32:       { name: 'favicon-32',       width: 32,   height: 32  },
  APPLE_TOUCH_ICON: { name: 'apple-touch-icon', width: 180,  height: 180 },
  LOGO_SQUARE:      { name: 'logo',             width: 512,  height: 512 },
  /** 85×55mm (ISO/EU standard), at 300dpi print resolution. No bleed — trim size only. */
  BUSINESS_CARD:    { name: 'business-card',    width: 1004, height: 650 },
} as const satisfies Record<string, AssetSpec>

/**
 * Profile pictures, at the size each network asks for. All square; every one but LinkedIn's crops it to a circle,
 * so keep the mark inside the inscribed circle. Give them a filled background, no transparency: each network
 * puts its own color behind a transparent one.
 */
export const AVATARS = {
  X:         { name: 'x-avatar',         width: 400, height: 400 },
  LINKEDIN:  { name: 'linkedin-logo',    width: 400, height: 400 },
  DISCORD:   { name: 'discord-icon',     width: 512, height: 512 },
  REDDIT:    { name: 'reddit-icon',      width: 256, height: 256 },
  YOUTUBE:   { name: 'youtube-avatar',   width: 800, height: 800 },
  GITHUB:    { name: 'github-avatar',    width: 500, height: 500 },
  INSTAGRAM: { name: 'instagram-avatar', width: 320, height: 320 },
  TIKTOK:    { name: 'tiktok-avatar',    width: 200, height: 200 },
} as const satisfies Record<string, AssetSpec>
