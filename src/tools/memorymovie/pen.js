// Hebrew: every sentence that is drawn on a canvas runs from right to left (so "!" and web addresses land on the correct side),
// while x still means the left edge, as in the original engine.
export const pen = c => { const g = c.getContext('2d'); g.direction = 'rtl'; g.textAlign = 'left'; return g }
