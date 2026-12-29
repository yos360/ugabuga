import { IQ_TIERS } from '../../utils/iqReport'

// The two choices at the end of the IQ test and of the IQ quest, each with its price and exactly what it opens.
export default function IqTiers({ buy, busy }) {
  return <><div className="mt-3 rounded-2xl bg-white p-3 text-slate-900"><h3 className="text-xl font-black">את החלק הקשה כבר עשיתם</h3>
    <p className="mt-1">התאמצתם, עניתם על 25 שאלות, והציון שלכם מוכן. לחיצה אחת ואתם יודעים.</p>
    <p className="mt-1 font-bold">💛 כל ציון שנפתח עוזר לעוגה בוגה לגדול ולהשאיר את המשחקים והדפים בחינם.</p></div>
  <div className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries(IQ_TIERS).map(([pack, t]) => {
    const big = pack === 'iqr'
    return <button key={pack} type="button" onClick={() => buy(pack)} disabled={busy} className={`flex flex-col items-center rounded-2xl border-2 border-slate-800 px-4 py-4 disabled:opacity-60 ${big ? 'bg-orange-700 text-white' : 'bg-white text-slate-900 hover:bg-amber-100'}`}>
      <b className="text-lg">{t.name}</b><span className="text-3xl font-black" dir="ltr">₪{t.sum}</span>
      <span className="mt-2 block w-full space-y-1 text-right text-sm leading-snug">{t.list.map(x => <span key={x} className="block">✓ {x}</span>)}</span>
    </button>
  })}</div></>
}
