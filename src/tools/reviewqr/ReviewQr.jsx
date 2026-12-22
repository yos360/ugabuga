// "Review us on Google" sign maker (owner, 22.12.2026): paste the business's review link, pick a look, print signs, cards,
// table tents or round stickers with a QR code. Everything happens in the browser. No Google logo or colors are used.
// The texts come in as `t`, so ugabuga.co.il uses the same file with its own Hebrew words.
import { useEffect, useMemo, useState } from 'react'
import PrintPreview from '../../components/ui/PrintPreview'
import { readLink } from './link.js'
import './review-qr.css'

const LOOKS = { sunny: ['#ffd166', '#2a1d12', '#f28c28', '#d9480f'], clean: ['#ffffff', '#1d1d1f', '#1d1d1f', '#f2a900'], teal: ['#11806b', '#ffffff', '#0b5d4e', '#ffd166'], night: ['#1f2040', '#ffffff', '#ffd166', '#ffd166'], rose: ['#ffe3ec', '#5c1a33', '#e06c93', '#d6336c'], sky: ['#dff1ff', '#12355b', '#3d8bfd', '#f08c00'] }
const STAR = 'M12 1.8l3.1 6.4 7 1-5.1 4.9 1.2 7L12 17.8l-6.2 3.3 1.2-7L1.9 9.2l7-1z'
const Stars = () => <svg className="s" viewBox="0 0 124 24" aria-hidden="true">{[0, 25, 50, 75, 100].map(x => <path key={x} transform={`translate(${x} 0)`} d={STAR} />)}</svg>
function Sign({ v, qr, kind = '' }) {
  const [b, t, f, s] = LOOKS[v.look] || LOOKS.sunny
  return <div className={`rs ${kind}`}><div style={{ '--b': b, '--t': t, '--f': f, '--s': s }}>
    {v.logo && <img className="logo" src={v.logo} alt="" />}{v.name && <span className="n">{v.name}</span>}<span className="h">{v.head}</span><Stars />
    <span className="q" dangerouslySetInnerHTML={{ __html: qr }} />{v.line && <span className="l">{v.line}</span>}</div></div>
}
function Pages({ v, qr }) {
  if (v.kind === 'sign') return <div className="buga-a4 rq-page" data-own-qr="1"><Sign v={v} qr={qr} /></div>
  if (v.kind === 'tent') return <div className="buga-a4 rq-page" data-own-qr="1"><div className="rq-tent"><div><Sign v={v} qr={qr} kind="rc" /></div><div><Sign v={v} qr={qr} kind="rc" /></div></div></div>
  const k = v.kind === 'round' ? 'rr' : 'rc'
  return <div className="buga-a4 rq-page" data-own-qr="1"><div className={`rq-grid ${k}`}>{Array.from({ length: k === 'rr' ? 12 : 10 }, (_, i) => <Sign key={i} v={v} qr={qr} kind={k} />)}</div></div>
}
export default function ReviewQr({ t, rtl = false }) {
  const KEY = 'review-qr', [v, setV] = useState(() => { let s = null; try { s = JSON.parse(localStorage.getItem(KEY)) } catch { /* private mode */ } return { link: '', name: '', head: t.heads[0], line: t.line, look: 'sunny', kind: 'sign', logo: '', ...s } })
  const [qr, setQr] = useState(''), [open, setOpen] = useState(false)
  const set = p => setV(x => ({ ...x, ...p })), link = useMemo(() => (v.link.trim() ? readLink(v.link) : null), [v.link])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* private mode or a big logo */ } }, [v])
  useEffect(() => { let on = true; import('qrcode').then(({ default: Q }) => Q.toString(link?.url || 'https://ugabuga.co.il', { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#111111', light: '#ffffff' } })).then(s => { if (on) setQr(s) }).catch(() => {}); return () => { on = false } }, [link?.url])
  const logo = file => { if (!file) return; const img = new Image(), u = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, 600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.max(1, img.width * k); c.height = Math.max(1, img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); set({ logo: c.toDataURL('image/png') }); URL.revokeObjectURL(u) }; img.onerror = () => URL.revokeObjectURL(u); img.src = u }
  return <div className="rq" dir={rtl ? 'rtl' : 'ltr'}>
    <div className="rq-box">
      <label style={{ marginTop: 0 }}>{t.link}<input id="rq-link" dir="ltr" inputMode="url" autoComplete="off" value={v.link} placeholder="https://g.page/r/…/review" onChange={e => set({ link: e.target.value })} /></label>
      {v.link.trim() && !link && <p className="rq-warn" role="alert">{t.badLink}</p>}{link && !link.google && <p className="rq-warn">{t.notGoogle}</p>}
      <details style={{ marginTop: 10 }}><summary style={{ fontWeight: 700, color: '#11806b', minHeight: 36 }}>{t.where}</summary><ol style={{ margin: '6px 0 0', paddingInlineStart: 22, listStyle: 'decimal' }}>{t.steps.map(s => <li key={s} style={{ marginTop: 4 }}>{s}</li>)}</ol></details>
      <label>{t.name}<input value={v.name} maxLength={40} placeholder={t.nameEx} onChange={e => set({ name: e.target.value })} /></label>
      <label>{t.head}<input value={v.head} maxLength={60} onChange={e => set({ head: e.target.value })} /></label>
      <div className="rq-chips">{t.heads.map(h => <button key={h} type="button" aria-pressed={v.head === h} onClick={() => set({ head: h })}>{h}</button>)}</div>
      <label>{t.small}<input value={v.line} maxLength={90} onChange={e => set({ line: e.target.value })} /></label>
      <label>{t.logo}<input type="file" accept="image/*" style={{ display: 'block', marginTop: 6 }} onChange={e => { logo(e.target.files[0]); e.target.value = '' }} /></label>{v.logo && <button type="button" className="mt-1 min-h-[44px] underline" onClick={() => set({ logo: '' })}>{t.noLogo}</button>}
      <p style={{ margin: '14px 0 0', fontWeight: 700 }}>{t.look}</p><div className="rq-chips">{Object.entries(t.looks).map(([k, n]) => <button key={k} type="button" aria-pressed={v.look === k} onClick={() => set({ look: k })}><i style={{ background: LOOKS[k][0] }} />{n}</button>)}</div>
      <p style={{ margin: '14px 0 0', fontWeight: 700 }}>{t.kind}</p><div className="rq-chips">{Object.entries(t.kinds).map(([k, n]) => <button key={k} type="button" aria-pressed={v.kind === k} onClick={() => set({ kind: k })}>{n}</button>)}</div>
      <button type="button" className="rq-go" disabled={!link || !qr} onClick={() => setOpen(true)}>🖨️ {t.print}</button>{!link && <p style={{ marginTop: 8, fontSize: 15 }}>{t.need}</p>}
      {link && <p style={{ marginTop: 10, fontSize: 15 }}>{t.test} <a href={link.url} target="_blank" rel="noopener noreferrer">{t.testLink}</a></p>}
    </div>
    <div className="rq-see">{qr && <Sign v={v} qr={qr} kind={v.kind === 'round' ? 'rr' : v.kind === 'sign' ? '' : 'rc'} />}{!link && <p style={{ textAlign: 'center', marginTop: 10, fontSize: 15 }}>{t.sample}</p>}</div>
    {open && <PrintPreview title={t.title} onClose={() => setOpen(false)} copies={v.kind !== 'sign'}><Pages v={v} qr={qr} /></PrintPreview>}
  </div>
}
