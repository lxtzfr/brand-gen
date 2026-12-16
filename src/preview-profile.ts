import { esc, loadImage, type LoadedImage } from './html.js'
import { SOCIAL_NETWORKS, profileLinks, resolveText, textLength, type SocialNetworkId, type SocialProfile } from './social.js'

const link = (href: string, label: string) => `<a class="btn" href="${esc(href)}" target="_blank" rel="noopener">${label} &#8599;</a>`

function linksRow(id: SocialNetworkId, profile: SocialProfile): string {
  const { view, edit, editTexts, editHint } = profileLinks(id, profile)
  const items = [
    view && link(view, 'View page'),
    edit && link(edit, 'Edit page'),
    editTexts && link(editTexts, 'Edit texts per language'),
    editHint &&`<span class="hint">Edit: ${esc(editHint)}</span>`,
  ].filter(Boolean)
  return items.length ? `<div class="links">${items.join('')}</div>` : ''
}

const sizeOf = (img: LoadedImage) => img.width && img.height ? `${img.width}&times;${img.height}` : (img.filename.split('.').pop() ?? '').toUpperCase()

/** One image on a checkerboard (shows transparency), downloaded on click; `kind` sets how it is sized (CSS). */
export function figure(label: string, path: string, kind: 'icon' | 'wide'): string {
  const img = loadImage(path, `${label}.png`)
  return `<figure class="${kind}"><a class="img" href="${img.src}" download="${esc(img.filename)}" title="Download ${esc(img.filename)}"><img src="${img.src}" alt="${esc(label)}"></a>
  <figcaption><b>${esc(label)}</b><span>${sizeOf(img)}</span></figcaption></figure>`
}

/** A download button per file, with its size. */
export function fileButtons(files: { label?: string; path: string }[]): string {
  const items = files.map((f) => {
    const img = loadImage(f.path, f.label ?? 'file')
    return `<a class="btn file" href="${img.src}" download="${esc(img.filename)}">${esc(f.label ?? img.filename)} <span>${sizeOf(img)}</span> &#8595;</a>`
  })
  return items.length ? `<div class="files">${items.join('')}</div>` : ''
}

// Each network image is embedded once, hidden; the mock-ups copy its src and download it on click (PROFILE_SCRIPT).
function imageStore(id: SocialNetworkId, profile: SocialProfile): string {
  const items = (['avatar', 'banner'] as const).flatMap((kind) => {
    const path = profile[kind]
    if (!path) return []
    const img = loadImage(path, `${kind}.png`)
    return [`<img id="${id}-${kind}" src="${img.src}" data-filename="${esc(`${id}-${img.filename}`)}" alt="">`]
  })
  return items.length ? `<div hidden>${items.join('')}</div>` : ''
}

function texts(id: SocialNetworkId, profile: SocialProfile, languages?: string[]): string {
  const list = profile.texts ?? []
  const langs = languages ?? [...new Set(list.flatMap((t) => Object.keys(t.values)))]
  return list.map((text, i) => {
    const { label, limit } = resolveText(id, text)
    const blocks = langs.filter((l) => l in text.values).map((lang) => {
      const value = text.values[lang]
      const count = textLength(value)
      const over = limit !== undefined && count > limit
      const bodyId = `${id}-t${i}-${lang}`
      return `<div class="text${over ? ' over' : ''}">
  <div class="text-head"><b>${esc(lang.toUpperCase())}</b><span class="count">${count}${limit !== undefined ? ` / ${limit}` : ''}</span><button data-copy="${bodyId}">Copy</button></div>
  <div class="body" id="${bodyId}">${esc(value)}</div>
</div>`
    })
    return `<div class="field"><h3>${esc(label)}${limit !== undefined ? ` <span>max ${limit}</span>` : ''}</h3><div class="langs">${blocks.join('')}</div></div>`
  }).join('\n')
}

/** Links, the mock-ups (click an image to download it), then the texts of one network. */
export function profileCard(id: SocialNetworkId, profile: SocialProfile, mocks: string, languages?: string[]): string {
  return [
    profile.note && `<p class="note">${esc(profile.note)}</p>`,
    linksRow(id, profile),
    mocks,
    texts(id, profile, languages),
    imageStore(id, profile),
  ].filter(Boolean).join('\n')
}

export const PROFILE_CSS = `
  .intro { margin: 0; color: #475569; max-width: 900px; }
  .note { margin: 0 0 8px; color: #475569; }
  .links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 8px 0 16px; }
  .btn { padding: 4px 12px; border: 1px solid #94a3b8; border-radius: 6px; background: #fff; color: #0f172a; text-decoration: none; font-weight: 600; font-size: 13px; }
  .btn:hover { background: #e2e8f0; }
  .hint { color: #475569; font-size: 13px; }
  .downloads { margin: 16px 0; display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
  .downloads figure { margin: 0; max-width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; background: #fff; }
  .downloads .img { display: block; background: repeating-conic-gradient(#e2e8f0 0 25%, #f1f5f9 0 50%) 0 0 / 16px 16px; }
  .downloads img { display: block; }
  figure.icon img { width: 160px; height: 160px; object-fit: contain; }
  figure.wide img { width: 640px; max-width: 100%; height: auto; }
  figcaption { display: flex; justify-content: space-between; gap: 16px; padding: 6px 12px; font: 12px monospace; color: #475569; }
  figcaption b { color: #0f172a; }
  .files { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 16px; }
  .btn.file span { font: 11px monospace; color: #64748b; font-weight: 400; }
  .field h3 { margin: 20px 0 8px; font-size: 15px; } .field h3 span { margin-left: 8px; font: 11px monospace; color: #64748b; font-weight: 400; }
  .langs { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; max-width: 1200px; margin-bottom: 8px; }
  .text { border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; background: #fff; }
  .text.over { border-color: #dc2626; }
  .text-head { display: flex; align-items: center; gap: 12px; padding: 6px 12px; border-bottom: 1px solid #e2e8f0; font: 12px monospace; }
  .text-head b { color: #0369a1; } .count { flex: 1; color: #475569; } .text.over .count { color: #dc2626; font-weight: 700; }
  .body { padding: 12px; white-space: pre-wrap; }
  button { font: 12px system-ui; color: #0f172a; background: #e0f2fe; border: 1px solid #7dd3fc; border-radius: 6px; padding: 2px 10px; cursor: pointer; }
  button.done { background: #bbf7d0; border-color: #4ade80; }
  a.dl { display: block; width: 100%; height: 100%; cursor: pointer; }
`

// `data-from` images and download links copy the src of the hidden store's image, so each file is embedded once.
export const PROFILE_SCRIPT = `
  for (const el of document.querySelectorAll('img[data-from]')) el.src = document.getElementById(el.dataset.from).src
  for (const el of document.querySelectorAll('a[data-from]')) {
    const img = document.getElementById(el.dataset.from)
    el.href = img.src; el.download = img.dataset.filename
  }
  document.addEventListener('click', async (e) => {
    const button = e.target.closest('button[data-copy]')
    if (!button) return
    await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent)
    button.textContent = 'Copied'; button.classList.add('done')
    setTimeout(() => { button.textContent = 'Copy'; button.classList.remove('done') }, 1500)
  })
`
