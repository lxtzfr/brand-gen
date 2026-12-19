import { SPECS, AVATARS, type AssetSpec } from './specs.js'
import { recommendedPadding } from './layout.js'

export type Device = 'desktop' | 'mobile'

export interface Rect { x: number; y: number; width: number; height: number }

/** An area of a banner a network hides, on the listed device. `rect` is in pixels of the spec it was asked for. */
export interface MaskedZone { device: Device; reason: string; rect: Rect }

/** How one network shows a profile header on one device. Lengths are CSS pixels of the real page. */
export interface DeviceLayout {
  /** What the preview calls this view; default the device. */
  label?: string
  /** The banner as displayed. */
  box: { width: number; height: number }
  /** Part of the uploaded image the box shows (fractions); default: a centred "cover" crop. */
  visible?: Rect
  /** Profile picture at the banner's bottom left: `overlap` px of it sit over the banner (negative: a gap under it). */
  avatar?: { size: number; left: number; overlap: number; round: boolean }
  /** Other things drawn over the banner (px of the box), e.g. a server name. */
  overlays?: { reason: string; rect: Rect }[]
  /** Corner radii of the whole header in px, top-left, top-right, bottom-right, bottom-left; default 12 each. */
  radius?: [number, number, number, number]
  /** The banner's own corner radii, when they differ from the header's (a banner rounded all round above the photo). */
  bannerRadius?: [number, number, number, number]
  /** The name sits under the photo instead of to its right. */
  nameBelow?: boolean
  /** The network writes the display name over the banner, at its top or bottom left. */
  nameOnBanner?: 'top' | 'bottom'
}

export interface NetworkLayout {
  id: string
  label: string
  banner: AssetSpec
  avatar: AssetSpec
  devices: Partial<Record<Device, DeviceLayout>>
}

// Layouts are approximations of the live pages (networks change them): source and date are next to each value.
// "guides" = third-party size guides quoting YouTube's channel-art guidance (no official page was reachable);
// the other px values are the public page layouts as remembered, not re-measured (except where a value says "measured"): recalibrate with screenshots.
const YT = SPECS.YOUTUBE_BANNER
const YT_SAFE = SPECS.YOUTUBE_SAFE_AREA
const ytBand = (visibleWidth: number) => ({
  x: (YT.width - visibleWidth) / 2 / YT.width,
  y: (YT.height - YT_SAFE.height) / 2 / YT.height,
  width: visibleWidth / YT.width,
  height: YT_SAFE.height / YT.height,
})
// The full-width band, cover-cropped (centred) to the box's ratio.
const ytCover = (ratio: number) => {
  const band = ytBand(YT.width)
  const height = Math.min(band.height, YT.width / ratio / YT.height)
  return { ...band, y: (1 - height) / 2, height }
}
export const NETWORKS = {
  x: {
    id: 'x', label: 'X / Twitter', banner: SPECS.TWITTER_BANNER, avatar: AVATARS.X,
    devices: {
      // measured on the live page 2026-12-17, viewport 1536: header 598x199 (the whole 3:1 image, square corners); photo
      // 142 px incl. its 4 px white ring, 16 px from the left, 72 px of it over the header; the name under the photo
      desktop: { box: { width: 598, height: 199 }, radius: [0, 0, 0, 0], nameBelow: true, avatar: { size: 142, left: 16, overlap: 72, round: true } },
      // the same page at 390 px wide, from its CSS (read 2026-12-19): the header keeps 3:1; the photo is 25% of the
      // column inside its 16 px padding (desktop: 566 x 25% = 141.6, as measured), pulled up 15% of that width less its
      // 12 px top padding (desktop: 85 - 12 = 73 px over the header); at 390: 358 x 25% = 90 px, 54 - 12 = 42 px over
      mobile:  { box: { width: 390, height: 130 }, nameBelow: true, avatar: { size: 90, left: 16, overlap: 42, round: true } },
    },
  },
  linkedin: {
    id: 'linkedin', label: 'LinkedIn page', banner: SPECS.LINKEDIN_BANNER, avatar: AVATARS.LINKEDIN,
    devices: {
      // measured on the live page 2026-12-16, viewport 1536: cover 804x134 (6:1); logo 128 px incl. its 4 px white border,
      // 24 px from the cover's left, top 70 px down, so 64 px of it (48% of the height) sit over the cover; rechecked
      // 2026-12-17: cover cropped "cover" (centre), card corners 8 px, the name under the logo
      desktop: { box: { width: 804, height: 134 }, radius: [8, 8, 8, 8], nameBelow: true, avatar: { size: 128, left: 24, overlap: 64, round: false } },
      // LinkedIn mobile app: cover cropped to ~4:1 (centre), logo ~72 px (2026-12)
      mobile:  { box: { width: 390, height: 98 }, nameBelow: true, avatar: { size: 72, left: 16, overlap: 36, round: false } },
    },
  },
  youtube: {
    id: 'youtube', label: 'YouTube channel', banner: SPECS.YOUTUBE_BANNER, avatar: AVATARS.YOUTUBE,
    devices: {
      // measured on the live page 2026-12-17, viewport 1536: banner 1070x172, every corner rounded 16 px; YouTube serves the
      // 2560x423 band (full width, centred) and cover-crops it a little more; photo 160 px, not over the banner: 34 px under
      // it, flush with its left edge, the name 16 px to its right
      desktop: {
        box: { width: 1070, height: 172 }, radius: [16, 16, 16, 16],
        visible: ytCover(1070 / 172),
        avatar: { size: 160, left: 0, overlap: -34, round: true },
      },
      // guides, 2026-12: phones show the 1546x423 safe area (tablets 1855x423, treated as mobile: the safe area holds on both)
      mobile: {
        box: { width: 390, height: 107 },
        visible: ytBand(YT_SAFE.width),
        avatar: { size: 72, left: 16, overlap: 0, round: true },
      },
    },
  },
  reddit: {
    id: 'reddit', label: 'Reddit community', banner: SPECS.REDDIT_BANNER, avatar: AVATARS.REDDIT,
    devices: {
      // reddit.com/r/<sub>/ 2026-12-17: banner 1072x128 CSS px (measured by the owner; 8.4:1, cover, centre: the 5:1 file
      // loses a lot of top and bottom), all 4 corners rounded; from a screenshot at the same scale: icon ~85 px incl. its
      // white ring, 18 px from the left, 34 px of it over the banner; the name to its right, under the banner
      desktop: { box: { width: 1072, height: 128 }, radius: [8, 8, 8, 8], bannerRadius: [8, 8, 8, 8], avatar: { size: 85, left: 18, overlap: 34, round: true } },
      // Reddit mobile web 2026-12-17: banner 402x64 (measured by the owner; ~6.3:1, cover, centre), square corners, full
      // width; from a screenshot: icon ~36 px, not over the banner but ~22 px under it, the name to its right
      mobile:  { box: { width: 402, height: 64 }, radius: [0, 0, 0, 0], avatar: { size: 36, left: 20, overlap: -22, round: true } },
    },
  },
  discord: {
    id: 'discord', label: 'Discord server', banner: SPECS.DISCORD_BANNER, avatar: AVATARS.DISCORD,
    devices: {
      // measured on a boosted server 2026-12-17, viewport 1536: top of the channel list, 303x130, image cover-cropped
      // (centre); the server name header (49 px) sits over its top; only the list's top-left corner is rounded (12 px)
      // Discord's guidance (support article "Server Banners"): shown only there, min 960x540 at 16:9, the top 48 px of the file
      // kept simple, no logo or text in the image; it predates this crop, so the hatching here is wider
      desktop: {
        label: 'channel list', box: { width: 303, height: 130 }, nameOnBanner: 'top', radius: [12, 0, 0, 0],
        overlays: [{ reason: 'server name', rect: { x: 0, y: 0, width: 303, height: 49 } }],
      },
    },
  },
  discordBot: {
    id: 'discordBot', label: 'Discord bot', banner: SPECS.DISCORD_PROFILE_BANNER, avatar: AVATARS.DISCORD,
    devices: {
      // measured on a member's popout 2026-12-17, viewport 1536: popout 300 wide, banner 300x105 (cover, top corners 8 px);
      // picture 80 px in a 6 px cut-out ring (92), 10 px from the left, 50 px of the ring over the banner; name under it
      desktop: {
        label: 'profile popout', box: { width: 300, height: 105 }, radius: [8, 8, 8, 8], nameBelow: true,
        avatar: { size: 92, left: 10, overlap: 50, round: true },
      },
    },
  },
} as const satisfies Record<string, NetworkLayout>

export type NetworkId = keyof typeof NETWORKS

const EPS = 1e-3
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

function coverVisible(box: DeviceLayout['box'], spec: AssetSpec): Rect {
  const boxRatio = box.width / box.height
  const specRatio = spec.width / spec.height
  if (boxRatio >= specRatio) { const h = specRatio / boxRatio; return { x: 0, y: (1 - h) / 2, width: 1, height: h } }
  const w = boxRatio / specRatio
  return { x: (1 - w) / 2, y: 0, width: w, height: 1 }
}

export function visibleRect(layout: DeviceLayout, spec: AssetSpec): Rect {
  return layout.visible ?? coverVisible(layout.box, spec)
}

/** The zones of one device, as fractions (0..1) of the banner image. Includes the parts the app crops away. */
export function layoutZones(network: NetworkLayout, device: Device): { reason: string; rect: Rect }[] {
  const layout = network.devices[device]
  if (!layout) return []
  const v = visibleRect(layout, network.banner)
  const zones: { reason: string; rect: Rect }[] = []
  const add = (reason: string, x: number, y: number, width: number, height: number) => {
    const x0 = clamp01(x), y0 = clamp01(y), x1 = clamp01(x + width), y1 = clamp01(y + height)
    if (x1 - x0 > EPS && y1 - y0 > EPS) zones.push({ reason, rect: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } })
  }
  add('cropped by the app', 0, 0, v.x, 1)
  add('cropped by the app', v.x + v.width, 0, 1 - v.x - v.width, 1)
  add('cropped by the app', 0, 0, 1, v.y)
  add('cropped by the app', 0, v.y + v.height, 1, 1 - v.y - v.height)
  // box px -> image fraction
  const fx = (px: number) => v.x + (px / layout.box.width) * v.width
  const fy = (px: number) => v.y + (px / layout.box.height) * v.height
  const addBox = (reason: string, r: Rect) => add(reason, fx(r.x), fy(r.y), (r.width / layout.box.width) * v.width, (r.height / layout.box.height) * v.height)
  const a = layout.avatar
  if (a && a.overlap > 0) {
    addBox('profile picture', { x: a.left, y: layout.box.height - a.overlap, width: a.size, height: a.overlap })
  }
  for (const o of layout.overlays ?? []) addBox(o.reason, o.rect)
  return zones
}

/** What the networks hide of a banner spec (matched by `spec.name`), in pixels of `spec`; every device unless given. */
export function maskedZones(spec: AssetSpec, devices: Device[] = ['desktop', 'mobile']): MaskedZone[] {
  const out: MaskedZone[] = []
  for (const network of Object.values(NETWORKS) as NetworkLayout[]) {
    if (network.banner.name !== spec.name) continue
    for (const device of devices) {
      for (const { reason, rect } of layoutZones(network, device)) {
        out.push({
          device, reason,
          rect: {
            x: Math.round(rect.x * spec.width), y: Math.round(rect.y * spec.height),
            width: Math.round(rect.width * spec.width), height: Math.round(rect.height * spec.height),
          },
        })
      }
    }
  }
  return out
}

const area = (r: Rect) => Math.max(0, r.width) * Math.max(0, r.height)

export interface SafeBoxOptions {
  devices?: Device[]
  /** Extra inset inside the safe box; default `recommendedPadding` of the box. */
  padding?: number
}

/**
 * The largest-ish rectangle of `spec` hidden on no device: each zone cuts the side that costs the least area,
 * then the box is inset by a padding. For layouts, put content in this box.
 */
export function safeBox(spec: AssetSpec, options: SafeBoxOptions = {}): Rect {
  let box: Rect = { x: 0, y: 0, width: spec.width, height: spec.height }
  for (const { rect: z } of maskedZones(spec, options.devices)) {
    const cuts: Rect[] = [
      { ...box, width: z.x - box.x },                                                        // keep what is left of the zone
      { ...box, x: z.x + z.width, width: box.x + box.width - z.x - z.width },                // right of it
      { ...box, height: z.y - box.y },                                                       // above
      { ...box, y: z.y + z.height, height: box.y + box.height - z.y - z.height },            // below
    ]
    const overlaps = z.x < box.x + box.width && z.x + z.width > box.x && z.y < box.y + box.height && z.y + z.height > box.y
    if (overlaps) box = cuts.reduce((best, c) => (area(c) > area(best) ? c : best))
  }
  const padding = options.padding ?? recommendedPadding({ name: spec.name, width: box.width, height: box.height })
  return {
    x: Math.round(box.x + padding), y: Math.round(box.y + padding),
    width: Math.max(0, Math.round(box.width - 2 * padding)), height: Math.max(0, Math.round(box.height - 2 * padding)),
  }
}
