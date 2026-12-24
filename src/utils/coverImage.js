// A supplier's cover photo keeps its framing inside the address itself: photo.webp#pos=50,15,1 (x %, y %, zoom).
// Nothing chosen: a little above the middle, so faces are not cut off.
export const COVER_DEFAULT = { x: 50, y: 15, z: 1 }
const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
export const coverSrc = url => String(url || '').split('#')[0]
export function coverPos(url) {
  const m = /#pos=([\d.]+),([\d.]+),([\d.]+)$/.exec(url || '')
  return m ? { x: clamp(+m[1] || 0, 0, 100), y: clamp(+m[2] || 0, 0, 100), z: clamp(+m[3] || 1, 1, 3) } : { ...COVER_DEFAULT }
}
export const withCoverPos = (url, { x, y, z }) => `${coverSrc(url)}#pos=${Math.round(clamp(x, 0, 100))},${Math.round(clamp(y, 0, 100))},${Math.round(clamp(z, 1, 3) * 100) / 100}`
export function coverStyle(url) {
  const { x, y, z } = coverPos(url), at = `${x}% ${y}%`
  return { objectPosition: at, transform: z > 1 ? `scale(${z})` : undefined, transformOrigin: at }
}
// Dragging the photo by dx,dy pixels inside a w×h frame; nw×nh is the photo's own size.
export function dragCover(pos, dx, dy, { w, h, nw, nh }) {
  const s = Math.max(w / nw, h / nh) * pos.z, ox = nw * s - w, oy = nh * s - h
  return { z: pos.z, x: ox > 1 ? clamp(pos.x - dx / ox * 100, 0, 100) : pos.x, y: oy > 1 ? clamp(pos.y - dy / oy * 100, 0, 100) : pos.y }
}
