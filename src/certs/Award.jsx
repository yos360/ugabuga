// The certificate maker: pick a certificate, change any word, paste the names, print one page for each name.
import { useEffect, useMemo, useState } from 'react'
import { Frame, Medal, COLORS, DESIGNS } from './art.jsx'
import { SITE, T, TYPES } from './text.js'
import { Looks, Preview, Printer, smallPicture, store } from './kit.jsx'
import './fonts.css'
import './certs.css'
const KEY = 'certs-award', ALL = TYPES.flatMap(g => g[1]), LOOK = { sport: 'bold', first: 'stars', second: 'stars', third: 'stars', course: 'clean', 'course-grade': 'classic', training: 'clean', workshop: 'clean', 'end-gan': 'shapes', tooth: 'shapes', bike: 'shapes', home: 'shapes', thanks: 'leaves', teacher: 'leaves', 'gan-staff': 'leaves', volunteer: 'leaves', times: 'notebook', reader: 'notebook' }
const from = id => { const x = ALL.find(t => t[0] === id) || ALL[0]; return { id: x[0], title: x[1], pre: x[2], body: x[3], seal: x[4], design: LOOK[x[0]] || 'classic' } }
const fresh = id => ({ ...from(id), names: '', org: '', date: T.today(), signs: ['', ''], color: '0', font: 'serif', wide: true, logo: '' })

// A place that nobody filled is marked on the screen, and becomes a line to write on when it is printed.
const Text = ({ t, out }) => t.split(/(\[[^\]]*\])/).map((x, i) => i % 2 ? out ? <span key={i} className="gap" /> : <mark key={i}>{x.slice(1, -1)}</mark> : x)
function Page({ v, name, out }) {
  const [a, b] = COLORS[v.color] || COLORS[0], A = T.award, w = v.wide ? SITE.h : SITE.w, h = v.wide ? SITE.w : SITE.h, signs = v.signs.filter(s => s.trim())
  return <article className={`ct-page ct-award f-${v.font} d-${v.design}${v.wide ? '' : ' tall'}`} dir={T.dir} lang={T.lang} style={{ '--a': a, '--b': b, width: `${w}mm`, height: `${h}mm` }}><Frame design={v.design} w={w} h={h} a={a} b={b} />
    <div className="ct-in"><header>{v.logo && <img src={v.logo} alt="" />}{v.org && <p className="ct-org">{v.org}</p>}</header>
      <h2><Text t={v.title} out={out} /></h2><p className="ct-pre">{v.pre}</p><p className={`ct-name${name.length > 24 ? ' long' : ''}`}>{name || '\u00a0'}</p><p className="ct-body"><Text t={v.body} out={out} /></p>
      <div className="ct-base"><div className="ct-sign">{v.date && <><b>{v.date}</b><span>{A.date}</span></>}</div>{v.seal ? <Medal text={v.seal} a={a} b={b} size={v.wide ? 32 : 38} /> : <span />}<div className="ct-signs">{(signs.length ? signs : ['']).map((s, i) => <div key={i} className="ct-sign line"><b>&nbsp;</b><span>{s || '\u00a0'}</span></div>)}</div></div></div>
    <p className="ct-foot">{A.foot}</p></article>
}

export default function Award({ start }) {
  const [v, setV] = useState(() => fresh(start)), [printing, setPrinting] = useState(false), [group, setGroup] = useState(''), A = T.award, set = x => setV(o => ({ ...o, ...x }))
  // ?type= opens one certificate; otherwise the last one made on this device comes back.
  useEffect(() => { const t = new URLSearchParams(window.location.search).get('type'), old = store.get(KEY); if (t && ALL.some(x => x[0] === t)) setV({ ...fresh(t), org: old?.org || '', logo: old?.logo || '', signs: old?.signs || ['', ''] }); else if (!start && old?.id && Array.isArray(old.signs)) setV({ ...fresh(old.id), ...old }) }, [start])
  useEffect(() => { const t = setTimeout(() => store.set(KEY, { ...v, names: '' }), 500); return () => clearTimeout(t) }, [v])
  const names = useMemo(() => v.names.split(/\r?\n/).map(n => n.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 60), [v.names]), gaps = `${v.title} ${v.body}`.match(/\[[^\]]*\]/g) || []
  const pick = id => { const was = from(v.id); if ((v.title !== was.title || v.body !== was.body) && !window.confirm(A.own)) return; set(from(id)) }
  const fill = pairs => { let { title, body } = v; for (const [g, x] of pairs) if (title.includes(g)) title = title.replace(g, () => x); else body = body.replace(g, () => x); set({ title, body }) }
  const w = v.wide ? SITE.h : SITE.w, h = v.wide ? SITE.w : SITE.h, now = group || TYPES.find(g => g[1].some(t => t[0] === v.id))?.[0] || TYPES[0][0]
  return <div className="ct ct-maker" dir={T.dir}>
    <div className="ct-award-side"><Preview w={w} h={h}><Page v={v} name={names[0] || ''} /></Preview>
      <div className="ct-row"><button type="button" className="ct-go" onClick={() => setPrinting(true)}>🖨️ {A.print(names.length)}</button><button type="button" onClick={() => set({ wide: !v.wide })}>{v.wide ? A.tall : A.wide}</button></div><p className="ct-small">{T.card.tip}</p></div>
    <div className="ct-form">
      <fieldset><legend>{A.kind}</legend><div className="ct-tabs" role="tablist">{TYPES.map(([g]) => <button key={g} type="button" role="tab" aria-selected={now === g} onClick={() => setGroup(g)}>{g}</button>)}</div><div className="ct-chips">{TYPES.find(g => g[0] === now)[1].map(t => <button key={t[0]} type="button" aria-pressed={v.id === t[0]} onClick={() => pick(t[0])}>{t[1]}</button>)}</div></fieldset>
      <label>{A.names}<textarea rows="3" value={v.names} onChange={e => set({ names: e.target.value.slice(0, 4000) })} /><small>{A.namesHint}</small></label>
      {gaps.length > 0 && <Gaps gaps={gaps} onFill={fill} />}
      <fieldset><legend>{A.text}</legend><label>{A.title}<input maxLength={60} value={v.title} onChange={e => set({ title: e.target.value })} /></label><label>{A.pre}<input maxLength={60} value={v.pre} onChange={e => set({ pre: e.target.value })} /></label><label>{A.body}<textarea rows="4" maxLength={420} value={v.body} onChange={e => set({ body: e.target.value })} /></label></fieldset>
      <div className="ct-two"><label>{A.org}<input maxLength={80} value={v.org} onChange={e => set({ org: e.target.value })} /></label><label>{A.date}<input maxLength={40} value={v.date} onChange={e => set({ date: e.target.value })} /></label></div>
      <div className="ct-two">{[0, 1, 2].map(i => i <= v.signs.length && (i < 2 || v.signs[1]) ? <label key={i}>{A.signs} {i + 1}<input maxLength={50} placeholder={A.sign} value={v.signs[i] || ''} onChange={e => { const s = [...v.signs]; s[i] = e.target.value; set({ signs: s }) }} /></label> : null)}</div>
      <Looks T={T} v={v} set={set} designs={DESIGNS} colors={COLORS} />
      <fieldset><legend>{A.font}</legend><div className="ct-chips">{Object.entries(T.fonts).map(([k, l]) => <button key={k} type="button" aria-pressed={v.font === k} className={`f-${k}`} onClick={() => set({ font: k })}>{l}</button>)}</div></fieldset>
      <div className="ct-two"><label>{A.seal}<input maxLength={18} placeholder={A.noSeal} value={v.seal} onChange={e => set({ seal: e.target.value })} /></label><Logo v={v.logo} set={logo => set({ logo })} /></div>
    </div>
    {printing && <Printer w={w} h={h} onDone={() => setPrinting(false)}>{(names.length ? names : ['']).map((n, i) => <Page key={i} out v={v} name={n} />)}</Printer>}
  </div>
}
// The places in [brackets], one box for each, so nobody has to look for them in the text.
function Gaps({ gaps, onFill }) {
  const [t, setT] = useState({})
  return <form className="ct-gaps" onSubmit={e => { e.preventDefault(); onFill(gaps.map((g, i) => [g, t[i + g]?.trim()]).filter(x => x[1])); setT({}) }}><p><b>{T.award.fill}</b></p><div className="ct-two">{gaps.map((g, i) => <label key={i + g}><span className="sr-only">{g}</span><input placeholder={g.slice(1, -1)} maxLength={80} value={t[i + g] || ''} onChange={e => setT({ ...t, [i + g]: e.target.value })} /></label>)}</div><button>{T.ok}</button></form>
}
export function Logo({ v, set }) { return <div className="ct-logo"><b>{T.set.logo}</b><div className="ct-row">{v && <img src={v} alt="" />}<label className="ct-btn">{T.set.logoAdd}<input type="file" accept="image/*" className="sr-only" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) set(await smallPicture(f).catch(() => '')) }} /></label>{v && <button type="button" onClick={() => set('')}>{T.remove}</button>}</div></div> }
