// "New maze", "another puzzle", "shuffle": the button that makes a fresh one every time must say so at a glance (owner, 29.12.2026).
// It gets a bright ring, turning arrows and a small line under its words. Same file on Thinkabara and UGABUGA; a change on one side is
// copied to the other. Only attributes and CSS are used, so React and the page's own text are not touched. Leave one out: data-no-again.
(function () {
  if (window.tkAgain || window.__PRERENDER__) return; window.tkAgain = 1
  var he = document.documentElement.lang.slice(0, 2) === 'he', NOTE = he ? 'בכל לחיצה משהו חדש' : 'A fresh one every time'
  var RE = he
    ? /(מבוך|מבוכים|תשבץ|תפזורת|דף|דפים|תרגילים|תרגיל|סודוקו|חידה|חידות|חידון|מבחן|בוחן|שאלות|שאלה|סיפור|ציור|לוחות|מילה|מילים|משפט|משפטים|פלטה|שמות|כינוי|כינויים|סדרה|צופן|פאזל|ברכה|תפריט|רעיון|רעיונות|משימה|אות|חיה|מדינה|אתגר|זוג|זוגות|נושא|חפץ|שבוע|שובר לשון|קוד|מספרים|קלפים).{0,14}(חדש|חדשה|חדשים|חדשות|אחר|אחרת|אחרים|אחרות)(?![א-ת])|(מערבבים|ערבוב|ערבבו|מגרילים|הגרילו|להגריל)/
    : /^[^A-Za-z]*((new|another|different|next random)\s+(maze|crossword|puzzle|puzzles|word search|sheet|sheets|page|set|problems|questions|quiz|test|story|idea|ideas|words|word|numbers|cards|card|board|prompt|riddle|joke|pattern|code|list|names|name|sudoku|picture|challenge|topic|sentence|sentences|one)|shuffle|mix (them|it)|regenerate|surprise me|give me another)/i
  var NOT = he ? /מסמך|תיקייה|פתיחה|הודעה|קובץ|אירוע|כיתה|טעינה/ : /document|folder|window|tab|message|event|class|file/i
  var OUT = 'nav,header,footer,[role=tablist],[data-no-again],.buga-ad,.wc-ad,[role=grid],.pad,.owner,[class*=admin]', ARROWS = /^\s*(🔄|🔁|🔀|🎲|↻|⟳)/
  var s = document.createElement('style')
  s.textContent = '[data-again]{height:auto!important;max-height:none!important;flex-wrap:wrap;row-gap:0!important;outline:3px solid #ffb300;outline-offset:3px;box-shadow:0 0 0 9px rgb(255 179 0/.2)!important;padding-top:7px!important;padding-bottom:7px!important}[data-again]::after{content:attr(data-again);display:block;flex:1 0 100%;width:100%;text-align:center;font-size:.72em;font-weight:600;line-height:1.25;margin-top:1px}[data-again-arrow]::before{content:"\\1F504";display:inline-block;margin-inline-end:.4em}[data-again]:hover{outline-color:#ff8f00}@media(prefers-reduced-motion:no-preference){[data-again]{animation:again-in 1.1s ease-in-out 1s 2}[data-again]:active{transform:scale(.96)}}@keyframes again-in{50%{box-shadow:0 0 0 16px rgb(255 179 0/.32)}}@media print{[data-again]{outline:0;box-shadow:none!important}}'
  document.head.appendChild(s)
  function text(b) { return (b.textContent || '').replace(/\s+/g, ' ').trim() }
  function run() {
    due = 0; var root = document.querySelector('main') || document.body, l = root.querySelectorAll('button')
    for (var i = 0; i < l.length; i++) {
      var b = l[i], t = text(b), ok = t.length > 2 && t.length < 34 && RE.test(t) && !NOT.test(t) && !b.closest(OUT) && (b.offsetWidth > 80 || b.hasAttribute('data-again'))
      if (ok && !b.hasAttribute('data-again')) { b.setAttribute('data-again', NOTE); if (!ARROWS.test(t)) b.setAttribute('data-again-arrow', '') }
      else if (!ok && b.hasAttribute('data-again') && !RE.test(t)) { b.removeAttribute('data-again'); b.removeAttribute('data-again-arrow') }
    }
  }
  var due = 0; function soon() { if (!due) due = setTimeout(run, 350) }
  if (window.MutationObserver) new MutationObserver(soon).observe(document.body, { childList: true, subtree: true })
  addEventListener('load', run); run()
})()
