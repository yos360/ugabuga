// Pure, millimetre-based hit testing for the same normalized cells the mosaic renderer uses.
export function mosaicTileAt(item, pointMm, cells, { tileGap, heartContains } = {}) {
  if (!item || item.type !== 'mosaic' || !pointMm || !Array.isArray(cells) ||
    ![item.x, item.y, item.w, item.h, pointMm.x, pointMm.y].every(Number.isFinite) ||
    item.w <= 0 || item.h <= 0) return null

  const dx = pointMm.x - (item.x + item.w / 2), dy = pointMm.y - (item.y + item.h / 2)
  const theta = -(item.rot || 0) * Math.PI / 180
  const x = dx * Math.cos(theta) - dy * Math.sin(theta) + item.w / 2
  const y = dx * Math.sin(theta) + dy * Math.cos(theta) + item.h / 2
  if (item.shape === 'heart' && heartContains && !heartContains(item.w, item.h, x, y)) return null

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i]
    const tileW = cell.w * item.w, tileH = cell.h * item.h
    const rawGap = item.gap ?? 1
    const gap = tileGap ? tileGap(item, tileW, tileH, 1) :
      item.shape === 'heart' ? Math.min(rawGap, Math.min(tileW, tileH) * .28) : rawGap
    const w = tileW - gap, h = tileH - gap
    if (w <= 0 || h <= 0) continue
    const lx = x - (cell.x * item.w + gap / 2), ly = y - (cell.y * item.h + gap / 2)
    if (lx < 0 || lx > w || ly < 0 || ly > h) continue

    // Rounded-away corners aren't part of the visible photo.
    const radius = Math.max(0, Math.min(((item.radius || 0) / 100) * w, w / 2, h / 2))
    const ox = lx - Math.max(radius, Math.min(w - radius, lx))
    const oy = ly - Math.max(radius, Math.min(h - radius, ly))
    if (ox * ox + oy * oy <= radius * radius) return i
  }
  return null
}

// The renderer cycles shorter lists. Materialize that exact visible sequence before
// editing so another tile that happened to share the same source photo stays unchanged.
export function replaceMosaicPhoto(item, index, newId, cellsLength) {
  if (!item || item.type !== 'mosaic' || !Number.isInteger(index) || !Number.isInteger(cellsLength) ||
    index < 0 || index >= cellsLength || typeof newId !== 'string' || !newId) return item
  const ids = Array.isArray(item.photos) ? item.photos : []
  if (ids.length && ids[index % ids.length] === newId) return item
  const photos = Array.from({ length: Math.max(ids.length, cellsLength) }, (_, i) =>
    ids.length ? ids[i % ids.length] : null)
  photos[index] = newId
  return { ...item, photos }
}
