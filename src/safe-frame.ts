import { div, type VNode } from './vnode.js'
import { recommendedGap, type FrameOptions } from './layout.js'
import { safeBox, type SafeBoxOptions } from './zones.js'
import type { AssetSpec } from './specs.js'

export type SafeFrameOptions = Omit<FrameOptions, 'padding'> & SafeBoxOptions

/**
 * Like `bannerFrame`, but the children are centred in `safeBox(spec)`: the part no network hides (profile picture,
 * server name, crops), so nothing lands under them. satori cannot measure, so size the children to fit the box.
 */
export function safeFrame(spec: AssetSpec, options: SafeFrameOptions = {}, ...children: (VNode | string)[]): VNode {
  const { background, direction = 'column', gap, style = {}, devices, padding } = options
  const box = safeBox(spec, { devices, padding })
  return div({ width: spec.width, height: spec.height, display: 'flex', position: 'relative', ...(background ? { background } : {}) },
    div({
      position: 'absolute', left: box.x, top: box.y, width: box.width, height: box.height,
      display: 'flex', flexDirection: direction, alignItems: 'center', justifyContent: 'center',
      gap: gap ?? recommendedGap({ name: spec.name, width: box.width, height: box.height }), ...style,
    }, ...children),
  )
}
