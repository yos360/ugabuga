// What differs between our sites (the other files here are copied from thinkabara: src/tools/video/studio).
import HE from './he.js'
import extra from './extra.js'
import { payVisitor } from '../../utils/payVisitor'
export const RTL = true
export const DICT = HE
const KEY = 'ug-videostudio-order', order = () => { try { return localStorage.getItem(KEY) || '' } catch { return '' } }, okTok = t => /^[a-f0-9]{24}$/.test(t)
const swap = { 'Nunito Variable': 'Assistant', Anton: 'Karantina', 'Special Elite': 'David Libre', 'Bebas Neue': 'Karantina', Bangers: 'Secular One', Righteous: 'Secular One', Lobster: 'Suez One', Pacifico: 'Amatic SC', 'Dancing Script': 'Bellefair', Caveat: 'Amatic SC', 'Permanent Marker': 'Amatic SC', 'Playfair Display': 'Frank Ruhl Libre', 'Abril Fatface': 'Suez One' }
// Hebrew words for the icon search (the icons have English names)
const alias = Object.fromEntries(`לב:heart|כוכב:star|אוטו:car|מכונית:car|יום הולדת:cake party gift|עוגה:cake|מתנה:gift|מסיבה:party|חץ:arrow|טלפון:phone smartphone|בית:house|שעון:clock timer alarm|כלב:dog|חתול:cat|חיות:dog cat bird fish rabbit squirrel turtle paw|פרח:flower|עץ:tree|טבע:tree flower leaf sprout mountain|שמש:sun|ירח:moon|ענן:cloud|גשם:rain umbrella|שלג:snow|אוכל:pizza utensils sandwich apple cook soup|קפה:coffee|פיצה:pizza|בית ספר:school graduation book pencil backpack|ספר:book|עיפרון:pencil|כסף:dollar coin wallet banknote|קניות:shopping store|חנות:store shopping|מוזיקה:music mic headphones guitar piano drum|וידאו:video camera film clapperboard|מצלמה:camera|מטוס:plane|טיול:plane map luggage compass tent|מפה:map|ספורט:dumbbell trophy volleyball bike medal|כדור:volleyball|אופניים:bike|גביע:trophy|כתר:crown|אש:flame|רעיון:lightbulb|נורה:lightbulb|תינוק:baby|ילד:baby user|אנשים:user|משפחה:user house|חיוך:face|פרצוף:face|מנעול:lock|מפתח:key|מייל:mail|הודעה:message|לייק:thumbs-up|וי:check|איקס:x|מחשב:laptop monitor|עבודה:briefcase building laptop|בריאות:heart-pulse stethoscope pill hospital|רופא:stethoscope|מיקום:map-pin|פעמון:bell|טלוויזיה:tv|משחק:gamepad dice puzzle|רכבת:train|אוטובוס:bus|אונייה:ship|כלי עבודה:hammer wrench drill`.split('|').map(x => x.split(':')))
export const SITE = {
  icons: '/studio/icons.json', price: '9.99 ₪', mark: 'עוגה בוגה', voices: false, email: false, extra: [extra], alias, swapFonts: swap, hideFonts: Object.keys(swap), hide: ['christmas', 'easter', 'halloween', 'newyear', 'valentine'],
  waiting: () => okTok(order()),
  isPaid: async () => { const o = order(); if (!okTok(o)) return false; const j = await fetch('/api/pay?o=' + o).then(r => r.json()); return Boolean(j?.ok && j.pack === 'videostudio' && j.status === 'paid' && (!j.ts || j.ts > Date.now() / 1000 - 31 * 86400)) },
  pay: async () => {
    const j = await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack: 'videostudio', meta: 'studio' }) }).then(r => r.json())
    const o = new URL(j.url, location.href).searchParams.get('o') || j.order || ''; if (!j.url) throw new Error('pay')
    if (okTok(o)) try { localStorage.setItem(KEY, o) } catch { /* private mode */ }
    return j.url
  },
}
