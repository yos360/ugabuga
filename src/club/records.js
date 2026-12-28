// The records of the club: original instrumental music made with ACE-Step (free, MIT license) on the owner's computer. The owner approved using the
// same music on both sites (28.12.2026). The files are played from where they already live; they are not copied into this repo.
export const RECORD_URL = id => `https://thinkabara.com/audio/good-life/${id}.mp3`
const L = 'קובנית ולטינית', B = 'ריקודים סלוניים', J = 'ג׳אז וסווינג', R = 'רוקנרול ונשמה', E = 'רגועה', C = 'קאנטרי'
export const KINDS = [L, B, J, R, E, C]
export const RECORDS = [
  ['malecon-breeze', 'רוח על הטיילת', 'סון קובני', L], ['the-rooftop-foxtrot', 'פוקסטרוט על הגג', 'פוקסטרוט', B], ['riverboat-breakfast', 'ארוחת בוקר על הנהר', 'ג׳אז של שנות ה־20', J],
  ['eight-coaches-rolling', 'שמונה קרונות בדרך', 'בוגי־ווגי', R], ['station-wagon-west', 'סטיישן לכיוון הים', 'רוק רך של שנות ה־70', E], ['two-step-at-the-grange', 'שני צעדים באסם', 'קאנטרי קלאסי', C],
  ['two-coffees-in-trinidad', 'שני קפה שחור', 'סון קובני', L], ['gloves-and-a-cane', 'כפפות ומקל הליכה', 'פוקסטרוט', B], ['mister-tuba-takes-a-walk', 'אדון טובה יוצא לטייל', 'ג׳אז של שנות ה־20', J],
  ['left-hand-freight', 'רכבת ביד שמאל', 'בוגי־ווגי', R], ['corduroy-evening', 'ערב של קורדרוי', 'רוק רך של שנות ה־70', E], ['porch-swing-breakdown', 'נדנדה במרפסת', 'בלוגראס', C],
  ['letters-by-candlelight', 'מכתבים לאור נר', 'בולרו', L], ['last-table-by-the-window', 'השולחן שליד החלון', 'פוקסטרוט איטי', B], ['jump-at-the-armory', 'קפיצה באולם', 'תזמורת סווינג', J],
  ['chrome-and-cherry-pie', 'כרום ועוגת דובדבנים', 'רוקנרול של שנות ה־50', R], ['sand-on-the-porch', 'חול על המרפסת', 'בוסה נובה', E], ['creek-road-hop', 'קפיצות ליד הנחל', 'בלוגראס', C],
  ['polished-shoes', 'נעליים מצוחצחות', 'צ׳ה־צ׳ה־צ׳ה', L], ['silver-staircase', 'מדרגות של כסף', 'פוקסטרוט איטי', B], ['brass-buttons', 'כפתורי פליז', 'תזמורת סווינג', J],
  ['nickel-in-the-slot', 'מטבע בתקליטייה', 'רוקנרול של שנות ה־50', R], ['papaya-afternoon', 'אחר צהריים עם פפאיה', 'בוסה נובה', E], ['pineapple-hat', 'כובע אננס', 'צ׳ה־צ׳ה־צ׳ה', L],
  ['the-winter-garden-waltz', 'ואלס בגן החורף', 'ואלס וינאי', B], ['one-more-for-the-pianist', 'עוד אחד לפסנתרן', 'שלישיית פסנתר', J], ['slapback-saturday', 'מוצאי שבת בקצב', 'רוקבילי', R],
  ['the-olive-room', 'החדר בצבע זית', 'לאונג׳', E], ['ten-trumpets', 'עשר חצוצרות', 'ממבו', L], ['chandelier-at-eight', 'נברשת בשמונה בערב', 'ואלס וינאי', B],
  ['rain-on-the-awning', 'גשם על הסוכך', 'שלישיית פסנתר', J], ['two-tone-shoes-at-the-diner', 'נעליים בשני צבעים', 'רוקבילי', R], ['cocktail-umbrella', 'מטרייה בכוס', 'לאונג׳', E],
  ['hot-pavement', 'מדרכה חמה', 'ממבו', L], ['velvet-corner', 'פינה של קטיפה', 'טנגו', B], ['lamp-post-serenade', 'סרנדה מתחת לפנס', 'בלדת סקסופון', J],
  ['nine-foot-board', 'גלשן ארוך', 'גיטרת גלישה', R], ['midnight-heels', 'עקבים בחצות', 'טנגו', B], ['the-long-way-home-at-two', 'הדרך הארוכה הביתה', 'בלדת סקסופון', J],
  ['salt-on-the-windshield', 'מלח על השמשה', 'גיטרת גלישה', R], ['the-bread-and-the-accordion', 'הלחם והאקורדיון', 'ואלס צרפתי', B], ['bicycle-down-the-hill', 'אופניים במורד', 'סווינג מיתרים', J],
  ['corner-shop-morning', 'בוקר במכולת', 'פופ גיטרות של שנות ה־60', R], ['rue-of-the-little-lamps', 'רחוב הפנסים הקטנים', 'ואלס צרפתי', B], ['three-guitars-and-a-fiddle', 'שלוש גיטרות וכינור', 'סווינג מיתרים', J],
  ['striped-scarf', 'צעיף פסים', 'פופ גיטרות של שנות ה־60', R], ['lemonade-parlor-rag', 'לימונדה ורגטיים', 'רגטיים בפסנתר', J], ['sunday-suit', 'חליפה של חג', 'נשמה של שנות ה־60', R],
  ['mustache-cup-rag', 'ספל עם שפם', 'רגטיים בפסנתר', J], ['brass-rail-stomp', 'רוקעים ברגליים', 'נשמה של שנות ה־60', R], ['gymnasium-stars', 'כוכבים באולם הספורט', 'סלואו של שנות ה־50', R],
  ['corsage', 'פרח בדש', 'סלואו של שנות ה־50', R], ['mirror-ball-avenue', 'שדרת כדורי המראות', 'דיסקו של שנות ה־70', R], ['platform-shoes', 'נעלי פלטפורמה', 'דיסקו של שנות ה־70', R],
  ['gravel-road', 'דרך עפר', 'בלוז־רוק', R], ['amp-in-the-garage', 'מגבר במחסן', 'בלוז־רוק', R], ['kitchen-light-blues', 'בלוז לאור המטבח', 'בלוז איטי', R], ['last-bus-blues', 'בלוז האוטובוס האחרון', 'בלוז איטי', R],
].map(([id, name, style, kind]) => ({ id, name, style, kind }))
