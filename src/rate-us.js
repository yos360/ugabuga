// <rate-us>: "was it fun?" / "did this page help?", one tap, then an optional line to us (owner, 29.12.2026: let visitors rate us or write to
// us; all four AIs: thumbs and not stars, only after something was finished, never a pop-up). The same file in Thinkabara and UGABUGA.
// Attributes: kind="game|page|story|movie", path (default: this page), ask = we ask on our own: once a day at most, and not for 7 days after an answer.
// Bigger since 29.12.2026 (owner: only two people tapped). The day counts only when the question was really on the screen.
// Everything goes to functions/api/rate.js and shows on the owner's private numbers page. Nothing is published from here.
const T = {
  en: { why: 'One tap, and we know what to make more of.', game: 'Was it fun?', page: 'Was this page helpful?', story: 'Did you like the story?', movie: 'Do you like your movie?', yes: 'Yes', no: 'Not really', more: 'Thank you! Anything you’d like to tell us?', less: 'Thanks for telling us. What was missing?', ph: 'No names or phone numbers, please', ok: 'You may show this on the site, without my name', send: 'Send', done: 'Got it. Thank you! 💛' },
  he: { why: 'לחיצה אחת, ונדע ממה להכין עוד.', game: 'היה כיף?', page: 'הדף הזה עזר לכם?', story: 'אהבתם את הסיפור?', movie: 'אהבתם את הסרט?', yes: 'כן', no: 'לא ממש', more: 'תודה! רוצים לכתוב לנו משהו?', less: 'תודה שאמרתם. מה היה חסר לכם?', ph: 'בלי שמות ומספרי טלפון, בבקשה', ok: 'מותר להציג את זה באתר, בלי השם שלי', send: 'שליחה', done: 'קיבלנו. תודה! 💛' },
  de: { why: 'Ein Tipp, und wir wissen, wovon wir mehr machen.', game: 'Hat es Spaß gemacht?', page: 'War diese Seite hilfreich?', story: 'Hat dir die Geschichte gefallen?', movie: 'Gefällt dir der Film?', yes: 'Ja', no: 'Nicht wirklich', more: 'Danke! Möchtest du uns etwas schreiben?', less: 'Danke für die Rückmeldung. Was hat gefehlt?', ph: 'Bitte keine Namen oder Telefonnummern', ok: 'Ihr dürft das ohne meinen Namen auf der Seite zeigen', send: 'Senden', done: 'Angekommen. Danke! 💛' },
  es: { why: 'Un toque y sabremos de qué hacer más.', game: '¿Fue divertido?', page: '¿Te sirvió esta página?', story: '¿Te gustó el cuento?', movie: '¿Te gusta tu película?', yes: 'Sí', no: 'No mucho', more: '¡Gracias! ¿Quieres contarnos algo?', less: 'Gracias por decírnoslo. ¿Qué faltó?', ph: 'Sin nombres ni teléfonos, por favor', ok: 'Pueden mostrarlo en el sitio, sin mi nombre', send: 'Enviar', done: 'Recibido. ¡Gracias! 💛' },
  fr: { why: 'Un clic, et nous saurons quoi créer ensuite.', game: 'C’était amusant ?', page: 'Cette page vous a-t-elle aidé ?', story: 'L’histoire vous a plu ?', movie: 'Votre film vous plaît ?', yes: 'Oui', no: 'Pas vraiment', more: 'Merci ! Vous voulez nous dire quelque chose ?', less: 'Merci de nous le dire. Que manquait-il ?', ph: 'Sans nom ni numéro de téléphone, merci', ok: 'Vous pouvez l’afficher sur le site, sans mon nom', send: 'Envoyer', done: 'Bien reçu. Merci ! 💛' },
  it: { why: 'Un tocco e sapremo di cosa fare di più.', game: 'Ti sei divertito?', page: 'Questa pagina ti è stata utile?', story: 'Ti è piaciuta la storia?', movie: 'Ti piace il tuo film?', yes: 'Sì', no: 'Non molto', more: 'Grazie! Vuoi dirci qualcosa?', less: 'Grazie per avercelo detto. Che cosa mancava?', ph: 'Niente nomi o numeri di telefono, per favore', ok: 'Potete mostrarlo sul sito, senza il mio nome', send: 'Invia', done: 'Ricevuto. Grazie! 💛' },
  pt: { why: 'Um toque e saberemos do que fazer mais.', game: 'Foi divertido?', page: 'Esta página ajudou?', story: 'Gostou da história?', movie: 'Gostou do seu filme?', yes: 'Sim', no: 'Nem tanto', more: 'Obrigado! Quer nos contar algo?', less: 'Obrigado por avisar. O que faltou?', ph: 'Sem nomes nem telefones, por favor', ok: 'Podem mostrar no site, sem o meu nome', send: 'Enviar', done: 'Recebido. Obrigado! 💛' },
  th: { why: 'แตะครั้งเดียว เราจะรู้ว่าควรทำอะไรเพิ่ม', game: 'สนุกไหม', page: 'หน้านี้มีประโยชน์ไหม', story: 'ชอบนิทานเรื่องนี้ไหม', movie: 'ชอบวิดีโอของคุณไหม', yes: 'ใช่', no: 'ไม่ค่อย', more: 'ขอบคุณ อยากบอกอะไรเราไหม', less: 'ขอบคุณที่บอกเรา ยังขาดอะไรอยู่', ph: 'กรุณาอย่าใส่ชื่อหรือเบอร์โทร', ok: 'แสดงบนเว็บไซต์ได้ โดยไม่ใส่ชื่อฉัน', send: 'ส่ง', done: 'ได้รับแล้ว ขอบคุณ 💛' },
}
// After "not really": one tap says why (owner, 29.12.2026: "check why they complained": both had tapped no, and nobody writes). Sent as a code, in this order.
const WHY = ["print", "other", "hard", "easy", "broken"].map(x => `#${x}`), REASONS = {
  en: ['I couldn’t print or save it', 'Not what I was looking for', 'Too hard', 'Too easy', 'Something didn’t work'],
  he: ['לא הצלחתי להדפיס או לשמור', 'לא מה שחיפשתי', 'קשה מדי', 'קל מדי', 'משהו לא עבד'],
  de: ['Drucken oder Speichern ging nicht', 'Nicht das, was ich gesucht habe', 'Zu schwer', 'Zu leicht', 'Etwas hat nicht funktioniert'],
  es: ['No pude imprimir o guardar', 'No es lo que buscaba', 'Muy difícil', 'Muy fácil', 'Algo no funcionó'],
  fr: ['Impossible d’imprimer ou d’enregistrer', 'Pas ce que je cherchais', 'Trop difficile', 'Trop facile', 'Quelque chose n’a pas marché'],
  it: ['Non sono riuscito a stampare o salvare', 'Non era quello che cercavo', 'Troppo difficile', 'Troppo facile', 'Qualcosa non ha funzionato'],
  pt: ['Não consegui imprimir ou salvar', 'Não era o que eu procurava', 'Muito difícil', 'Muito fácil', 'Algo não funcionou'],
  th: ['พิมพ์หรือบันทึกไม่ได้', 'ไม่ใช่สิ่งที่กำลังหา', 'ยากเกินไป', 'ง่ายเกินไป', 'มีบางอย่างใช้งานไม่ได้'],
}
const KEY = 'rate-us', WEEK = 7 * 864e5, DAY = 864e5
const memory = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch { return {} } }
const keep = x => { try { localStorage.setItem(KEY, JSON.stringify({ ...memory(), ...x })) } catch { /* private mode */ } }
const CSS = `rate-us{display:block;text-align:center}rate-us[hidden]{display:none}rate-us .ru{display:inline-grid;gap:10px;justify-items:center;width:min(460px,100%);box-sizing:border-box;padding:16px 18px 18px;border:2px solid #e0a800;border-radius:20px;background:#fff6d6;color:#1d2233;font-size:1rem;line-height:1.35}
rate-us .ru>b{font-size:1.35rem;font-weight:800}rate-us .ru small{font-size:.95rem}rate-us .ru-b{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}rate-us .ru button{min-height:56px;padding:8px 14px;border:2px solid #1d2233;border-radius:14px;background:#fff;color:#1d2233;font:inherit;font-size:1.1rem;font-weight:800;cursor:pointer}rate-us .ru .ru-y{background:#1f7a45;border-color:#1f7a45;color:#fff}rate-us .ru button:active{transform:scale(.97)}rate-us .ru-w{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}rate-us .ru .ru-w button{min-height:46px;font-size:1rem;font-weight:700}rate-us .ru form{display:grid;gap:10px;width:100%;margin:0}
rate-us textarea{width:100%;box-sizing:border-box;min-height:72px;padding:10px;border:2px solid #cfc8ba;border-radius:12px;background:#fff;color:#1d2233;font:inherit;font-size:16px}rate-us label{display:flex;align-items:center;gap:8px;font-size:.95rem;text-align:start}rate-us input{width:20px;height:20px;flex:none}@media print{rate-us{display:none!important}}`
if (typeof window !== 'undefined' && window.customElements && !customElements.get('rate-us')) customElements.define('rate-us', class extends HTMLElement {
  connectedCallback() {
    if (this.dataset.on) return
    this.dataset.on = '1'; this.classList.add('no-print')
    this.path = this.getAttribute('path') || location.pathname.replace(/\/+$/, '') || '/'
    const m = memory(), ask = this.hasAttribute('ask')
    if (m.paths?.includes(this.path) || (ask && (Date.now() - (m.seen || 0) < DAY || Date.now() - (m.answered || 0) < WEEK))) { this.hidden = true; return }
    if (ask) {
      const seen = () => keep({ seen: Date.now() })
      if (window.IntersectionObserver) { const io = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { io.disconnect(); seen() } }, { threshold: 0.6 }); io.observe(this) } else seen()
    }
    if (!document.getElementById('rate-us-css')) { const s = document.createElement('style'); s.id = 'rate-us-css'; s.textContent = CSS; document.head.appendChild(s) }
    this.lang = (document.querySelector('main[lang]')?.lang || document.documentElement.lang || 'en').slice(0, 2); this.t = T[this.lang] || T.en
    this.kind = T.en[this.getAttribute('kind')] ? this.getAttribute('kind') : 'page'
    this.code = [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join('')
    const box = document.createElement('div'); box.className = 'ru'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', this.t[this.kind]); this.box = box
    const q = document.createElement('b'); q.textContent = this.t[this.kind]; const w = document.createElement('small'), r = document.createElement('div'), y = this.button('👍 ' + this.t.yes, () => this.vote('yes'))
    w.textContent = this.t.why; r.className = 'ru-b'; y.className = 'ru-y'; r.append(y, this.button('👎 ' + this.t.no, () => this.vote('no'))); box.append(q, w, r)
    this.replaceChildren(box)
  }
  button(text, onClick) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', onClick); return b }
  send(more = {}) { fetch('/api/rate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ c: this.code, p: this.path, k: this.kind, v: this.value, ...more }), keepalive: true }).catch(() => {}) }
  vote(value) {
    this.value = value; this.send(); keep({ paths: [...(memory().paths || []), this.path].slice(-200), answered: Date.now() })
    this.dispatchEvent(new CustomEvent('rated', { bubbles: true, detail: { vote: value, path: this.path } }))
    const f = document.createElement('form'), l = document.createElement('b'), a = document.createElement('textarea'), ok = document.createElement('input'), label = document.createElement('label'), s = this.button(this.t.send, () => {})
    l.textContent = value === 'yes' ? this.t.more : this.t.less; l.setAttribute('role', 'status'); a.maxLength = 400; a.placeholder = this.t.ph; a.setAttribute('aria-label', l.textContent); ok.type = 'checkbox'; label.append(ok, this.t.ok); s.type = 'submit'
    f.append(l)
    if (value === 'no') { const w = document.createElement('div'); w.className = 'ru-w'; (REASONS[this.lang] || REASONS.en).forEach((x, i) => w.append(this.button(x, () => { this.send({ t: WHY[i] }); this.box.replaceChildren(Object.assign(document.createElement('b'), { textContent: this.t.done })) }))); f.append(w) }
    f.append(a, label, s)
    f.addEventListener('submit', e => { e.preventDefault(); if (a.value.trim().length > 1) this.send({ t: a.value, ok: ok.checked }); this.box.replaceChildren(Object.assign(document.createElement('b'), { textContent: this.t.done })) })
    for (const type of ['keydown', 'keyup', 'keypress']) f.addEventListener(type, e => e.stopPropagation()) // a game listens to the keyboard
    this.box.replaceChildren(f)
  }
})
