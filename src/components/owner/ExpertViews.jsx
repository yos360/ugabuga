import { useEffect, useState } from 'react'
import { ownerSupabase } from '../../utils/ownerAuth'
import { EXPERT_POSTS } from '../../data/blogPosts'

// Owner report: visits to "המומחים של עוגה בוגה" — the hub (/experts) and every guest article (owner_expert_views).
const PAGES = [{ path: '/experts', title: 'דף המומחים הראשי', who: '' }, ...EXPERT_POSTS.map(p => ({ path: '/blog/' + p.slug, title: p.title, who: p.guest.name }))]

export default function ExpertViews({ from, to, tick = 0 }) {
  const [data, setData] = useState(null), [error, setError] = useState('')
  useEffect(() => {
    let live = true
    ownerSupabase.rpc('owner_expert_views', { p_from: from.toISOString(), p_to: to.toISOString(), p_paths: PAGES.map(p => p.path) }).then(({ data: d, error: e }) => {
      if (!live) return
      if (e) { setError('הנתונים יופיעו לאחר עדכון מסד הנתונים (כמה דקות אחרי ההעלאה).'); return }
      setData(d || {}); setError('')
    })
    return () => { live = false }
  }, [from, to, tick])
  if (error) return <p className="rounded-xl bg-amber-50 p-3 text-sm font-bold">{error}</p>
  if (!data) return <p className="text-sm text-slate-500">טוען…</p>
  const row = path => (data.pages || []).find(r => r.path === path) || { views: 0, visitors: 0 }
  const rows = PAGES.map(p => ({ ...p, ...row(p.path) })).sort((a, b) => b.views - a.views)
  return <div>
    <div className="mb-4 grid gap-2 sm:grid-cols-3">
      <div className="rounded-2xl bg-amber-50 p-4"><b className="block text-3xl">{data.visitors || 0}</b><span className="text-sm text-slate-700">מבקרים נכנסו למומחים של בוגה</span></div>
      <div className="rounded-2xl bg-amber-50 p-4"><b className="block text-3xl">{data.views || 0}</b><span className="text-sm text-slate-700">צפיות בסך הכול (דף המומחים והמאמרים)</span></div>
      <div className="rounded-2xl bg-amber-50 p-4"><b className="block text-3xl">{EXPERT_POSTS.length}</b><span className="text-sm text-slate-700">מאמרי מומחים באתר</span></div>
    </div>
    <table className="w-full text-right text-sm"><thead><tr className="border-b"><th className="p-2">דף</th><th className="p-2">כותב</th><th className="p-2">צפיות</th><th className="p-2">מבקרים</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.path} className="border-b"><td className="p-2 font-bold"><a href={r.path} target="_blank" rel="noreferrer" className="underline">{r.title}</a></td><td className="p-2">{r.who}</td><td className="p-2">{r.views}</td><td className="p-2">{r.visitors}</td></tr>)}</tbody></table>
  </div>
}
