import { useEffect, useRef } from 'react'

// "עוגה בוגה" stands on the black ground of the footer: the letters of the heading font, with eyes, in the style of the front page's film.
// They look at the pointer, blink, hop when touched, and after eight in the evening they sleep until someone touches them. Nothing moves while
// they are off the screen or for visitors who asked for less motion. [path, width, eyes [x, y, rx, ry]] in the font's own units, y up.
const L = {
  ע: ['M56 -57Q45 -58 37 -49.5Q29 -41 29 -30V94Q29 105 37.5 112Q46 119 56 121L283 163Q337 173 364.5 188.5Q392 204 401.5 231Q411 258 411 300V545Q411 556 419 563.5Q427 571 438 571H607Q618 571 626 563Q634 555 634 544V235Q634 163 599.5 112Q565 61 499 30Q433 -1 338 -13ZM184 24 43 531Q41 539 39.5 543Q38 547 38 551Q38 559 44 565Q50 571 58 571H245Q264 571 268 556L381 47Z', 675, [[160, 468, 58, 68], [522, 468, 58, 68]]],
  ו: ['M74 0Q63 0 55 8Q47 16 47 27V544Q47 555 55 563Q63 571 74 571H253Q264 571 272 563Q280 555 280 544V27Q280 16 272 8Q264 0 253 0Z', 327, [[163, 448, 70, 82]]],
  ג: ['M288 0Q277 0 269 8Q261 16 261 27L201 321Q196 349 188 365Q180 381 166 388.5Q152 396 127 396H93Q82 396 74 404Q66 412 66 423V554Q66 565 74 573Q82 581 93 581H132Q230 581 289.5 556.5Q349 532 382.5 476Q416 420 434 327L494 27Q496 16 487 8Q478 0 467 0ZM212 49Q171 26 137.5 12.5Q104 -1 69 -8Q59 -9 52 -6Q45 -3 45 7V156Q45 173 66 181Q73 184 93.5 189.5Q114 195 137.5 201.5Q161 208 176 214Q197 222 214.5 235Q232 248 246.5 266.5Q261 285 273 310L331 300Q324 227 310.5 178.5Q297 130 273 99.5Q249 69 212 49Z', 514, [[168, 490, 48, 58], [292, 462, 48, 58]]],
  ה: ['M431 0Q420 0 412 7.5Q404 15 404 26V321Q404 359 385.5 377.5Q367 396 330 396H74Q63 396 55 404Q47 412 47 423V544Q47 555 55 563Q63 571 74 571H335Q474 571 550.5 513Q627 455 627 317V27Q627 16 619 8Q611 0 600 0ZM74 0Q63 0 55 8Q47 16 47 27V289Q47 300 55 308Q63 316 74 316H243Q254 316 262 308Q270 300 270 289V27Q270 16 262 8Q254 0 243 0Z', 668, [[352, 482, 52, 62], [484, 452, 52, 62]]],
  ב: ['M58 0Q47 0 39 8Q31 16 31 27V148Q31 159 39 167Q47 175 58 175H283V320Q283 358 264.5 376.5Q246 395 209 395H68Q57 395 49 403Q41 411 41 422V544Q41 555 49 563Q57 571 68 571H214Q307 571 374.5 548Q442 525 479 470Q516 415 516 318V175H549Q560 175 568 167Q576 159 576 148V27Q576 16 568 8Q560 0 549 0Z', 599, [[236, 483, 50, 60], [366, 456, 50, 60]]],
  U: ['M374 -10Q278 -10 204.5 19Q131 48 90 109Q49 170 49 264V673Q49 684 57 692Q65 700 76 700H272Q283 700 291 692Q299 684 299 673V268Q299 231 317.5 211Q336 191 373 191Q410 191 428.5 211Q447 231 447 268V673Q447 684 455 692Q463 700 474 700H670Q681 700 689 692Q697 684 697 673V264Q697 170 656 109Q615 48 542 19Q469 -10 374 -10Z', 746, [[172, 560, 56, 66], [574, 560, 56, 66]]],
  G: ['M374 -10Q273 -10 199 20Q125 50 83 111Q41 172 37 265Q36 306 36 354Q36 402 37 445Q41 534 83.5 592.5Q126 651 201 680.5Q276 710 374 710Q453 710 516 692.5Q579 675 624 644Q669 613 693 572.5Q717 532 718 487Q718 478 711.5 471.5Q705 465 696 465H475Q464 465 457.5 468Q451 471 446 476Q442 481 434.5 490.5Q427 500 413 507.5Q399 515 374 515Q337 515 318 496.5Q299 478 297 440Q294 357 297 270Q299 225 320 205Q341 185 378 185Q403 185 422 192Q441 199 452 215Q463 231 463 256V257H416Q405 257 397 265Q389 273 389 284V395Q389 406 397 414Q405 422 416 422H691Q702 422 710 414Q718 406 718 395V265Q718 175 674 114Q630 53 552.5 21.5Q475 -10 374 -10Z', 753, [[300, 612, 52, 58], [436, 612, 52, 58]]],
  A: ['M22 0Q13 0 6.5 6.5Q0 13 0 22Q0 26 1 29L224 667Q227 678 238 689Q249 700 269 700H486Q506 700 517 689Q528 678 531 667L754 29Q755 26 755 22Q755 13 748.5 6.5Q742 0 733 0H548Q529 0 520.5 8.5Q512 17 509 25L485 91H270L246 25Q243 17 235 8.5Q227 0 207 0ZM321 286H434L377 472Z', 755, [[322, 560, 46, 56], [432, 560, 46, 56]]],
  B: ['M82 0Q71 0 63 8Q55 16 55 27V673Q55 684 63 692Q71 700 82 700H414Q510 700 571 676.5Q632 653 661.5 606.5Q691 560 691 490Q691 458 677.5 432.5Q664 407 645.5 390Q627 373 611 365Q649 349 677.5 309.5Q706 270 706 220Q706 145 673 96.5Q640 48 577.5 24Q515 0 424 0ZM305 172H398Q423 172 433.5 188.5Q444 205 444 221Q444 239 432.5 254.5Q421 270 398 270H305ZM305 437H389Q411 437 420.5 451.5Q430 466 430 482Q430 498 420.5 513Q411 528 389 528H305Z', 734, [[250, 612, 52, 58], [392, 612, 52, 58]]],
}
function Word({ text, from, eyes, ltr }) {
  const letters = ltr ? [...text].reverse() : [...text], width = letters.reduce((n, c) => n + L[c][1], 0)
  let x = width
  return <svg viewBox={`0 ${ltr ? -143 : -14} ${width} ${ltr ? 714 : 585}`} style={{ '--w': width }} className="df-word">{letters.map((c, i) => {
    const [d, w, e] = L[c]; x -= w
    return <g key={i} transform={`translate(${x} 0)`}><g className="df-l" style={{ '--i': from + (ltr ? letters.length - 1 - i : i) }}>
      <path d={d} transform="matrix(1 0 0 -1 0 571)" />
      {eyes && e.map(([ex, ey, rx, ry], j) => <g key={j} transform={`translate(${ex} ${571 - ey})`}><g className="df-eye"><ellipse rx={rx} ry={ry} /><circle r={rx * .52} className="df-pupil" /></g><path className="df-lid" d={`M${-rx} 0Q0 ${ry * .9} ${rx} 0`} /></g>)}
    </g></g>
  })}</svg>
}

export default function FooterLetters({ eyes = true, words = ['עוגה', 'בוגה'], ltr = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const box = ref.current; if (!box || !eyes || window.__PRERENDER__) return undefined
    const hour = new Date().getHours(); if (hour >= 20 || hour < 6) box.dataset.asleep = ''
    const look = e => { const r = box.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, far = Math.hypot(dx, dy) || 1, k = Math.min(1, far / 160) * 24; box.style.setProperty('--px', `${dx / far * k}px`); box.style.setProperty('--py', `${dy / far * k}px`) }
    const see = new IntersectionObserver(([e]) => { box.toggleAttribute('data-on', e.isIntersecting); if (e.isIntersecting) addEventListener('pointermove', look, { passive: true }); else removeEventListener('pointermove', look) })
    see.observe(box)
    return () => { see.disconnect(); removeEventListener('pointermove', look) }
  }, [eyes])
  const hop = e => { const l = e.target.closest('.df-l'); if (!eyes || !l) return; delete ref.current.dataset.asleep; l.classList.remove('is-hop'); void l.getBoundingClientRect(); l.classList.add('is-hop') }
  return <div ref={ref} className="df-stage" aria-hidden="true" onPointerDown={hop}>{words.map((w, i) => <Word key={w} text={w} from={i * 4} eyes={eyes} ltr={ltr} />)}</div>
}
