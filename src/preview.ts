import { writeFileSync } from 'fs'
import { NETWORKS, layoutZones, visibleRect, type Device, type DeviceLayout, type NetworkLayout } from './zones.js'
import { SOCIAL_NETWORKS, type SocialNetworkId, type SocialImages, type SocialProfile } from './social.js'
import { esc } from './html.js'
import { profileCard, figure, fileButtons, PROFILE_CSS, PROFILE_SCRIPT } from './preview-profile.js'

export type SocialPreviewAssets = SocialImages

/** An extra section of the page (e.g. website assets), shown before the networks. */
export interface PreviewSection {
  title: string
  /** Short text under the title. */
  note?: string
  /** Shown side by side at the same size, e.g. the logo once as SVG and once as PNG. */
  icons?: { label: string; path: string }[]
  /** Large images (OG...), shown at most 640 px wide. */
  assets?: { label: string; path: string }[]
  /** Every file to hand out (each size of the favicon, the app icons...): a download button each, with its size. */
  files?: { label?: string; path: string }[]
}

export interface SocialPreviewOptions {
  /** Shown as the profile's display name (and the page title). */
  name: string
  /** Optional tagline / bio under the name. */
  bio?: string
  /** Language codes of the texts, in display order; default: the order they appear in. */
  languages?: string[]
  /** Per network: images, ids / links and texts. A network with only images still gets its mock-up. */
  networks: Partial<Record<SocialNetworkId, SocialProfile>>
  /** Extra sections (website favicons, logos, OG image...) shown before the networks, so one page holds the whole brand. */
  sections?: PreviewSection[]
}

const px = (r: number[]) => r.map((n) => `${n}px`).join(' ')
const pct = (n: number) => `${+(n * 100).toFixed(3)}%`

function variant(network: NetworkLayout, device: Device, layout: DeviceLayout, assets: SocialImages, options: SocialPreviewOptions): string {
  const { box, avatar } = layout
  const spec = network.banner
  const v = visibleRect(layout, spec)
  // The whole uploaded image, scaled and shifted so its visible part fills the box.
  const imgW = box.width / v.width
  const imgH = (imgW * spec.height) / spec.width
  const zones = layoutZones(network, device)
    .map((z) => `<i class="zone${z.reason === 'cropped by the app' ? ' crop' : ''}" title="${esc(z.reason)}" style="left:${pct(z.rect.x)};top:${pct(z.rect.y)};width:${pct(z.rect.width)};height:${pct(z.rect.height)}"></i>`)
    .join('')
  // The image is embedded once, in a hidden store; the mock-ups copy its src and download it on click (PROFILE_SCRIPT).
  const dl = (kind: 'banner' | 'avatar', inner: string) =>
    `<a class="dl" data-from="${network.id}-${kind}" title="Download the ${kind}">${inner}</a>`
  const bannerImg = assets.banner ? `<img data-from="${network.id}-banner" alt="">` : ''
  const padX = Math.max(0, (imgW - box.width) / 2), padY = Math.max(0, (imgH - box.height) / 2)
  const overlap = avatar?.overlap ?? 0
  const avatarHtml = avatar
    ? `<div class="avatar${avatar.round ? ' round' : ''}" style="width:${avatar.size}px;height:${avatar.size}px;margin:${-Math.max(0, overlap)}px 0 0 ${avatar.left}px">${assets.avatar ? dl('avatar', `<img data-from="${network.id}-avatar" alt="">`) : ''}</div>`
    : ''
  const r = layout.radius ?? [12, 12, 12, 12]
  const nameOver = layout.nameOnBanner ? `<b class="over ${layout.nameOnBanner}">${esc(options.name)}</b>` : ''
  const head = avatar
    ? `<div class="head${layout.nameBelow ? ' below' : ''}" style="--who-left:${avatar?.left ?? 16}px;border-radius:${px([0, 0, r[2], r[3]])};padding-top:${Math.max(0, -overlap)}px">${avatarHtml}<div class="who"><b>${esc(options.name)}</b>${options.bio ? `<span>${esc(options.bio)}</span>` : ''}</div></div>`
    : ''
  return `<div class="variant">
  <h4>${esc(layout.label ?? device)} <span>${box.width}&times;${box.height}px</span></h4>
  <div class="stage" style="--pad:${padY}px ${padX}px">
    <div class="profile" style="width:${box.width}px;border-radius:${px(r)}">
      <div class="banner" style="height:${box.height}px;border-radius:${px(head && overlap > 0 ? [r[0], r[1], 0, 0] : r)}"><div class="shot"><div class="full" style="width:${imgW}px;height:${imgH}px;left:${-v.x * imgW}px;top:${-v.y * imgH}px">${assets.banner ? dl('banner', bannerImg + zones) : zones}</div></div>${nameOver}</div>
      ${head}
    </div>
  </div>
</div>`
}

function mocks(network: NetworkLayout, assets: SocialImages, options: SocialPreviewOptions): string {
  const variants = (Object.entries(network.devices) as [Device, DeviceLayout][])
    .map(([device, layout]) => variant(network, device, layout, assets, options))
    .join('\n')
  return `<div class="variants">${variants}</div>`
}

// What the mock-ups don't show (a network without a mapped layout, a layout without the picture or the banner) is shown
// plainly, still clickable, so every image of the kit can be checked and downloaded.
function uncovered(id: SocialNetworkId, profile: SocialProfile, options: SocialPreviewOptions, mockHtml: string): string {
  const shown = (kind: string) => mockHtml.includes(`class="dl" data-from="${id}-${kind}"`)
  const parts: string[] = []
  if (profile.avatar && !shown('avatar')) {
    const round = SOCIAL_NETWORKS[id].avatarRound
    parts.push(`<div class="profile solo"><div class="head"><div class="avatar${round ? ' round' : ''}" style="width:96px;height:96px">\
<a class="dl" data-from="${id}-avatar" title="Download the avatar"><img data-from="${id}-avatar" alt=""></a></div>\
<div class="who"><b>${esc(options.name)}</b>${options.bio ? `<span>${esc(options.bio)}</span>` : ''}</div></div></div>`)
  }
  if (profile.banner && !shown('banner')) {
    parts.push(`<div class="profile solo"><a class="dl" data-from="${id}-banner" title="Download the banner"><img class="plain" data-from="${id}-banner" alt=""></a></div>`)
  }
  return parts.length ? `<div class="variants">${parts.join('')}</div>` : ''
}

function section(id: SocialNetworkId, profile: SocialProfile, options: SocialPreviewOptions): string {
  const info = SOCIAL_NETWORKS[id]
  const layout = (NETWORKS as Record<string, NetworkLayout>)[id]
  const mockHtml = layout ? mocks(layout, profile, options) : ''
  return `<section id="${id}">
<h2>${esc(info.label)} <span>${info.banner ? `${info.banner.width}&times;${info.banner.height} banner &middot; ` : ''}${info.avatar.width}&times;${info.avatar.height} picture</span></h2>
${profileCard(id, profile, mockHtml + uncovered(id, profile, options, mockHtml), options.languages)}
</section>`
}

function extraSection(s: PreviewSection, index: number): string {
  const figures = [
    ...(s.icons ?? []).map((a) => figure(a.label, a.path, 'icon')),
    ...(s.assets ?? []).map((a) => figure(a.label, a.path, 'wide')),
  ]
  return `<section id="extra${index}">
<h2>${esc(s.title)}</h2>
${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
${figures.length ? `<div class="downloads">${figures.join('\n')}</div>` : ''}
${fileButtons(s.files ?? [])}
</section>`
}

const CSS = `
  :root { --zone: rgba(220, 38, 38, 0.75); }
  body { margin: 0; padding: 32px; background: #f1f5f9; color: #0f172a; font: 14px/1.4 system-ui, sans-serif; }
  header { display: flex; align-items: center; gap: 24px; margin-bottom: 8px; }
  h1 { margin: 0; font-size: 28px; }
  label.float { position: fixed; top: 16px; right: 16px; z-index: 10; display: flex; align-items: center; gap: 8px; cursor: pointer;
    font-weight: 600; padding: 8px 14px; background: #fff; border: 1px solid #cbd5e1; border-radius: 999px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.15); }
  section { margin-top: 64px; padding-top: 32px; border-top: 1px solid #cbd5e1; }
  h2 { margin: 0 0 12px; font-size: 24px; } h2 span, h4 span { margin-left: 8px; font: 12px monospace; color: #64748b; font-weight: 400; }
  h4 { margin: 0 0 6px; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #475569; }
  .variants { display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start; }
  .stage { box-sizing: content-box; } body.zones .stage { padding: var(--pad); }
  .profile { background: #fff; border-radius: 12px; box-shadow: 0 0 0 1px #cbd5e1; }
  .banner { position: relative; background: #e2e8f0; border-radius: 12px 12px 0 0; }
  .shot { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; }
  .full { position: absolute; } .full img { width: 100%; height: 100%; display: block; }
  .zone { position: absolute; display: none; box-sizing: border-box; border: 1px solid var(--zone);
    background: repeating-linear-gradient(45deg, rgba(220, 38, 38, 0.45) 0 4px, transparent 4px 9px); }
  .zone.crop { background: repeating-linear-gradient(45deg, rgba(220, 38, 38, 0.45) 0 4px, rgba(15, 23, 42, 0.55) 4px 9px); }
  body.zones .shot { overflow: visible; }
  body.zones .zone { display: block; }
  body.zones .avatar { opacity: 0.55; }
  .over { position: absolute; left: 12px; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.6); }
  .over.bottom { bottom: 8px; } .over.top { top: 14px; }
  .head { position: relative; z-index: 1; background: #fff; border-radius: 0 0 12px 12px; display: flex; align-items: flex-start; gap: 12px; padding: 0 16px 16px 0; }
  .avatar { flex: none; position: relative; box-sizing: border-box; border: 4px solid #fff; background: #cbd5e1; overflow: hidden; }
  .avatar.round { border-radius: 50%; } .avatar img { width: 100%; height: 100%; display: block; object-fit: cover; }
  .head.below { flex-direction: column; gap: 4px; } .head.below .who { padding: 0 0 0 var(--who-left, 16px); }
  .profile.solo .head { padding: 16px; border-radius: 12px; }
  .profile.solo { overflow: hidden; } .plain { display: block; width: 600px; max-width: 100%; }
  .who { display: flex; flex-direction: column; padding-top: 8px; } .who span { color: #64748b; }
${PROFILE_CSS}`

/** The HTML of a page that mocks each network's profile header, with what the network hides drawn as hatching. */
export function socialPreviewHtml(options: SocialPreviewOptions): string {
  const extras = (options.sections ?? []).map(extraSection).join('\n')
  const sections = (Object.keys(SOCIAL_NETWORKS) as SocialNetworkId[])
    .filter((id) => options.networks[id])
    .map((id) => section(id, options.networks[id]!, options))
    .join('\n')
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(options.name)} social preview</title>
<style>${CSS}</style></head>
<body class="zones">
<header><h1>${esc(options.name)} &mdash; social preview</h1>
</header>
<label class="float"><input type="checkbox" id="toggle" checked> Show hidden zones</label>
${extras}
${sections}
<script>${PROFILE_SCRIPT}
  const toggle = document.getElementById('toggle')
  toggle.addEventListener('change', () => document.body.classList.toggle('zones', toggle.checked))
</script>
</body></html>
`
}

/** Writes the self-contained preview page to `htmlPath`. */
export function writeSocialPreview(htmlPath: string, options: SocialPreviewOptions): void {
  const html = socialPreviewHtml(options)
  writeFileSync(htmlPath, html)
  console.log(`social preview: ${Object.keys(options.networks).join(', ')} -> ${htmlPath} (${Math.round(html.length / 1024)} kB)`)
}
