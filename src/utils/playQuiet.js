// בלי פרסומות באמצע משחק (בעל האתר, 25.12.2026). The first touch or key inside a game hides every element marked
// "buga-ad" until the game shows its end card, its window is closed, or the visitor moves to another page.
export const GAME_PATH = /^(\/en)?\/(online-games|brain-games|iq-test|shapes|kids|play)(\/|$)|^\/(letters\/game|games\/.+)/
const BOX = '.arc-stage, canvas, .game-board, [data-game]'

export function watchPlay(pathname) {
  const html = document.documentElement
  let timer = 0, stage = false
  const off = () => { html.classList.remove('game-on'); clearInterval(timer); timer = 0; stage = false }
  const look = () => {
    const open = document.querySelector('.arc-stage')
    if (open) stage = true
    if (document.querySelector('.arc-end') || (stage && !open)) off()
  }
  const on = target => {
    if (!target?.closest || html.classList.contains('game-on')) return
    if (target.closest('a[href], header, footer, nav, .buga-ad, .site-chat')) return
    if (!target.closest(BOX) && !(GAME_PATH.test(pathname) && target.closest('main button, main input, main [role=button], main [tabindex="0"], main svg'))) return
    stage = !!document.querySelector('.arc-stage')
    html.classList.add('game-on')
    timer = setInterval(look, 700)
  }
  const pointer = e => on(e.target)
  const key = e => { if (/^Arrow|^ $|^Enter$/.test(e.key)) on(e.target) }
  window.addEventListener('pointerdown', pointer, true)
  window.addEventListener('keydown', key, true)
  return () => { off(); window.removeEventListener('pointerdown', pointer, true); window.removeEventListener('keydown', key, true) }
}
