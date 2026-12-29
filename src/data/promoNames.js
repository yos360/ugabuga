// Every banner, box and pop-up of the site in plain Hebrew, for the owner's two number pages (owner, 28.12.2026: "what is ali-school?").
// A raw id is never shown.
import { AFFILIATE_TOPICS } from './affiliate.js'
import { BRAIN_CARDS, CORNER_CARDS, TIMELY_CARDS } from './cornerCards.js'
import { OWN_BANNERS } from './ownBanners.js'
import { RSVP_SPONSORS, SPONSORS } from './sponsors.js'

const NAMES = new Map([
  ['pop-show', '💬 פופ־אפ קטן בפינה'], ['iq-nudge', '💬 פופ־אפ: מבחן IQ'], ['iq-nudge-print', '💬 פופ־אפ: מבחן IQ'], ['home-iq', '📣 באנר בדף הבית: מבחן IQ'],
  ['home-games', '📣 באנר בדף הבית: משחקים בלי פרסומות'], ['rsvp-slot', '📣 המקום הפנוי לספק באישורי הגעה'], ['rsvp-iq', '📣 מבחן IQ באישורי הגעה'], ['club-wink', '☕ הקריצה למועדון החיים הטובים'],
  ...SPONSORS.map(s => [s.id, `📣 מפרסם: ${s.name}`]), ...RSVP_SPONSORS.map(s => [s.id, `📣 ספק באישורי הגעה: ${s.name}`]),
  ...AFFILIATE_TOPICS.map(t => ['ali-' + t.id, `🛒 מוצרים מעלי אקספרס: ${t.title.replace(/^[^א-ת]+/, '')}`]),
  ...[...CORNER_CARDS, ...TIMELY_CARDS, ...BRAIN_CARDS].flatMap(c => [['pop-' + c.id, `💬 פופ־אפ: ${c.title}`], ['pop-show-' + c.id, `💬 פופ־אפ: ${c.title}`]]), ...OWN_BANNERS.map(b => [b.id, `📣 באנר: ${b.title}`]),
])
const KINDS = [['supplier-free', '🙋 המקום הפנוי לספקים'], ['supplier-', '📣 ספק בבאנר למטה'], ['collage-promo', '🖼️ הקופסה של יוצר הקולאז׳'], ['ali-', '🛒 מוצרים מעלי אקספרס'], ['pop-', '💬 פופ־אפ'], ['rsvp', '📣 ספק באישורי הגעה']]
export const promoName = id => NAMES.get(String(id)) || KINDS.find(([k]) => String(id).startsWith(k))?.[1] || '📣 באנר אחר'
