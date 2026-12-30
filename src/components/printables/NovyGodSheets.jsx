import { Sheet, T } from './PrintableShell'

// A4 sheets for Novy God, drawn in code (200 × 270 box) so they print sharp and cost nothing to make.
// Every sheet takes lang: 'he' (Hebrew captions) or 'ru' (Russian captions). Used by the Hebrew hub
// (/holidays/novy-god) and by the Russian page (/ru/novyj-god).

const INK = '#111', LINE = '#9ca3af'
const S = { fill: '#fff', stroke: INK, strokeWidth: 1.1, strokeLinejoin: 'round', strokeLinecap: 'round' }
const thin = { ...S, strokeWidth: 0.7 }

// Caption text in the sheet's language (Russian reads left to right).
function Cap({ lang, he, ru, ...p }) {
  return lang === 'ru' ? <T direction="ltr" {...p}>{ru}</T> : <T {...p}>{he}</T>
}
const foot = lang => lang === 'ru' ? 'ugabuga.co.il · Новый год' : 'עוגה בוגה · נובי גוד'
const nameLine = (lang, name) => lang === 'ru' ? `Имя: ${name || '________________'}` : `שם: ${name || '________________'}`
const Lines = ({ x1, x2, y, n = 1, gap = 9 }) => Array.from({ length: n }, (_, i) =>
  <path key={i} d={`M${x1} ${y + i * gap} H${x2}`} stroke={LINE} strokeWidth="0.35" />)

function Star({ x, y, r = 8, ...p }) {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}` })
  return <polygon points={pts.join(' ')} {...S} {...p} />
}
function Flake({ x, y, r = 6 }) {
  return <g stroke={INK} strokeWidth="0.7" strokeLinecap="round" fill="none">{[0, 60, 120].map(a => <g key={a} transform={`rotate(${a} ${x} ${y})`}>
    <path d={`M${x - r} ${y} H${x + r}`} />
    <path d={`M${x - r * 0.6} ${y - r * 0.28} L${x - r * 0.4} ${y} L${x - r * 0.6} ${y + r * 0.28} M${x + r * 0.6} ${y - r * 0.28} L${x + r * 0.4} ${y} L${x + r * 0.6} ${y + r * 0.28}`} />
  </g>)}</g>
}
function Gift({ x, y, w = 26, h = 20 }) {
  return <g {...S}>
    <rect x={x} y={y} width={w} height={h} rx="1.5" />
    <rect x={x - 2} y={y - 6} width={w + 4} height="7" rx="1.5" />
    <path d={`M${x + w / 2} ${y - 6} V${y + h}`} fill="none" />
    <path d={`M${x + w / 2} ${y - 6} c-9 -11 -15 0 0 0 c9 -11 15 0 0 0`} />
  </g>
}

// One tier of the tree: a wide scalloped triangle.
function Tier({ top, bottom, half }) {
  const n = 6, step = (half * 2) / n
  let d = `M100 ${top} L${100 - half} ${bottom}`
  for (let i = 0; i < n; i++) d += ` q${step / 2} 7 ${step} 0`
  return <path d={d + ' Z'} {...S} />
}

export function YolkaSheet({ lang = 'he', name }) {
  const balls = [[100, 78], [84, 104], [116, 106], [100, 128], [70, 142], [130, 144], [88, 164], [114, 168], [58, 186], [100, 190], [142, 188]]
  return <Sheet label={lang === 'ru' ? 'Раскраска: новогодняя ёлка' : 'דף צביעה: יולקה, עץ השנה החדשה'}>
    <Cap lang={lang} x="100" y="16" size="11" weight="800" he="היולקה שלי" ru="Моя ёлочка" />
    <Cap lang={lang} x={lang === 'ru' ? 12 : 188} y="27" size="4.6" anchor="start" he={nameLine('he', name)} ru={nameLine('ru', name)} />
    <rect x="92" y="204" width="16" height="22" {...S} />
    <path d="M78 226 H122 L118 240 H82 Z" {...S} />
    <Tier top={150} bottom={206} half={66} />
    <Tier top={110} bottom={166} half={52} />
    <Tier top={72} bottom={124} half={38} />
    <Star x={100} y={58} r={15} />
    <path d="M70 108 q30 14 60 0 M56 150 q44 18 88 0 M42 192 q58 20 116 0" fill="none" stroke={INK} strokeWidth="0.7" strokeDasharray="1 3.2" strokeLinecap="round" />
    {balls.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={i % 3 ? 5 : 6.2} {...thin} /><path d={`M${x - 1.6} ${y - (i % 3 ? 5 : 6.2)} h3.2`} stroke={INK} strokeWidth="1.6" /></g>)}
    <Gift x={20} y={222} /><Gift x={150} y={218} w={30} h={24} /><Gift x={52} y={232} w={18} h={12} />
    <Flake x={24} y={60} r={7} /><Flake x={176} y={70} r={8} /><Flake x={34} y={120} r={5} /><Flake x={170} y={130} r={5.5} /><Flake x={150} y={38} r={5} /><Flake x={48} y={40} r={4.5} />
    <path d="M6 246 Q100 236 194 246" fill="none" stroke={INK} strokeWidth="0.8" />
    <Cap lang={lang} x="100" y="258" size="4.6" fill="#444" he="צובעים את העץ, את הכדורים ואת המתנות. מה הייתם שמים מתחת ליולקה?" ru="Раскрась ёлку, шары и подарки. Что бы ты положил под ёлку?" />
    <T x="100" y="266" size="3.6" fill="#777" direction={lang === 'ru' ? 'ltr' : 'rtl'}>{foot(lang)}</T>
  </Sheet>
}

export function DedMorozSheet({ lang = 'he', name }) {
  return <Sheet label={lang === 'ru' ? 'Раскраска: Дед Мороз' : 'דף צביעה: דד מורוז, סבא כפור'}>
    <Cap lang={lang} x="100" y="16" size="11" weight="800" he="דד מורוז (סבא כפור)" ru="Дед Мороз" />
    <Cap lang={lang} x={lang === 'ru' ? 12 : 188} y="27" size="4.6" anchor="start" he={nameLine('he', name)} ru={nameLine('ru', name)} />
    {/* sack */}
    <path d="M140 150 q-10 30 -2 62 q6 22 30 22 q24 0 24 -26 q0 -34 -14 -58 q-14 -8 -38 0 Z" {...S} />
    <path d="M142 150 q18 -12 36 0" fill="none" stroke={INK} strokeWidth="1.1" /><Star x={166} y={196} r={9} />
    {/* coat */}
    <path d="M64 118 L40 236 H148 L128 118 Z" {...S} />
    <path d="M36 228 H152 V244 H36 Z" {...S} rx="3" />
    <path d="M88 118 V230 H104 V118" {...S} />
    {/* sleeves and mittens */}
    <path d="M66 122 L36 170 L50 180 L78 142 Z" {...S} /><circle cx="40" cy="180" r="9" {...S} />
    <path d="M126 122 L150 160 L138 172 L116 142 Z" {...S} /><circle cx="148" cy="170" r="9" {...S} />
    {/* staff */}
    <path d="M32 60 V250" stroke={INK} strokeWidth="2.6" strokeLinecap="round" /><Star x={32} y={52} r={11} />
    {/* head */}
    <circle cx="96" cy="84" r="22" {...S} />
    <path d="M70 70 q26 -44 52 0 Z" {...S} /><rect x="66" y="64" width="60" height="11" rx="5.5" {...S} /><circle cx="96" cy="38" r="6" {...S} />
    <circle cx="88" cy="82" r="1.8" fill={INK} /><circle cx="104" cy="82" r="1.8" fill={INK} />
    <path d="M84 76 q4 -3 8 0 M100 76 q4 -3 8 0" fill="none" stroke={INK} strokeWidth="0.9" /><circle cx="96" cy="90" r="3.4" {...thin} />
    {/* beard */}
    <path d="M74 90 q-6 34 10 54 q12 16 12 16 q0 0 12 -16 q16 -20 10 -54 q-10 12 -22 4 q-12 8 -22 -4 Z" {...S} />
    <path d="M84 110 q4 14 2 28 M96 108 v40 M108 110 q-4 14 -2 28" fill="none" stroke={INK} strokeWidth="0.6" />
    {/* boots */}
    <path d="M58 244 V256 H88 V244 Z M104 244 V256 H134 V244 Z" {...S} />
    <Flake x={176} y={60} r={8} /><Flake x={160} y={100} r={5} /><Flake x={60} y={40} r={5} /><Flake x={178} y={128} r={4.5} />
    <Cap lang={lang} x="100" y="266" size="3.6" fill="#777" he={foot('he')} ru={foot('ru')} />
  </Sheet>
}

export function SnegurochkaSheet({ lang = 'he', name }) {
  return <Sheet label={lang === 'ru' ? 'Раскраска: Снегурочка' : 'דף צביעה: סנגורוצ׳קה, נערת השלג'}>
    <Cap lang={lang} x="100" y="16" size="11" weight="800" he="סנגורוצ׳קה (נערת השלג)" ru="Снегурочка" />
    <Cap lang={lang} x={lang === 'ru' ? 12 : 188} y="27" size="4.6" anchor="start" he={nameLine('he', name)} ru={nameLine('ru', name)} />
    {/* braid */}
    <path d="M120 96 q22 20 14 60 q-4 14 -10 20" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    <path d="M120 96 q22 20 14 60 q-4 14 -10 20" fill="none" stroke="#fff" strokeWidth="4.8" strokeLinecap="round" />
    <path d="M128 112 l8 4 M131 126 l8 2 M131 140 l8 0 M128 154 l8 -2" stroke={INK} strokeWidth="0.7" />
    <path d="M118 176 l12 -4 l-2 14 Z" {...thin} />
    {/* coat */}
    <path d="M72 120 L44 238 H156 L128 120 Z" {...S} />
    <rect x="40" y="230" width="120" height="14" rx="4" {...S} />
    <path d="M94 120 V232 H106 V120" {...S} />
    <rect x="70" y="112" width="60" height="12" rx="6" {...S} />
    {/* sleeves and mittens */}
    <path d="M74 126 L48 176 L62 184 L84 146 Z" {...S} /><circle cx="52" cy="186" r="8.5" {...S} />
    <path d="M126 126 L152 176 L138 184 L116 146 Z" {...S} /><circle cx="148" cy="186" r="8.5" {...S} />
    {/* head and kokoshnik hat */}
    <circle cx="100" cy="86" r="21" {...S} />
    <path d="M74 76 q26 -50 52 0 Z" {...S} /><rect x="72" y="68" width="56" height="10" rx="5" {...S} />
    <Star x={100} y={56} r={6} />
    <circle cx="92" cy="86" r="1.8" fill={INK} /><circle cx="108" cy="86" r="1.8" fill={INK} />
    <path d="M88 80 q4 -3 8 0 M104 80 q4 -3 8 0 M93 96 q7 6 14 0" fill="none" stroke={INK} strokeWidth="0.9" />
    <circle cx="86" cy="93" r="3" {...thin} strokeDasharray="1 1.4" /><circle cx="114" cy="93" r="3" {...thin} strokeDasharray="1 1.4" />
    {/* coat pattern */}
    <Flake x={70} y={200} r={7} /><Flake x={130} y={200} r={7} /><Flake x={82} y={166} r={4.5} /><Flake x={118} y={166} r={4.5} />
    {/* boots */}
    <path d="M70 244 V256 H94 V244 Z M106 244 V256 H130 V244 Z" {...S} />
    <Flake x={28} y={70} r={9} /><Flake x={172} y={62} r={8} /><Flake x={24} y={130} r={5} /><Flake x={178} y={130} r={6} /><Flake x={40} y={36} r={4.5} /><Flake x={160} y={34} r={5} />
    <Cap lang={lang} x="100" y="266" size="3.6" fill="#777" he={foot('he')} ru={foot('ru')} />
  </Sheet>
}

// One greeting card, 190 × 127. The Russian greeting is always there; the Hebrew page adds how to say it.
function Card({ y, lang, to, from }) {
  return <g transform={`translate(5 ${y})`}>
    <rect x="0" y="0" width="190" height="127" rx="6" fill="#fff" stroke={INK} strokeWidth="0.9" />
    <rect x="4" y="4" width="182" height="119" rx="4" fill="none" stroke={INK} strokeWidth="0.35" strokeDasharray="2 1.6" />
    <g transform="translate(-30 8) scale(0.5)"><Tier top={104} bottom={150} half={34} /><Tier top={78} bottom={120} half={26} /><Star x={100} y={70} r={9} /><rect x="95" y="150" width="10" height="12" {...S} /></g>
    <g transform="translate(120 8) scale(0.5)"><Tier top={104} bottom={150} half={34} /><Tier top={78} bottom={120} half={26} /><Star x={100} y={70} r={9} /><rect x="95" y="150" width="10" height="12" {...S} /></g>
    <Flake x={66} y={22} r={5} /><Flake x={124} y={22} r={5} /><Flake x={95} y={15} r={6} />
    <T x="95" y="50" size="14" weight="800" direction="ltr" fill="none" stroke={INK} strokeWidth="0.5">С Новым годом!</T>
    {lang === 'ru'
      ? <T x="95" y="66" size="6.4" direction="ltr">Счастья, здоровья и удачи!</T>
      : <><T x="95" y="63" size="6">ס נוֹבִים גוֹדוֹם! שנה חדשה, אושר חדש</T><T x="95" y="72" size="4.6" fill="#555">נובי גוד שמח</T></>}
    {lang === 'ru'
      ? <><T x="14" y="100" size="5.4" anchor="start" direction="ltr">{`Кому: ${to || '______________________'}`}</T><T x="14" y="114" size="5.4" anchor="start" direction="ltr">{`От кого: ${from || '____________________'}`}</T></>
      : <><T x="176" y="100" size="5.4" anchor="start">{`בשביל: ${to || '______________________'}`}</T><T x="176" y="114" size="5.4" anchor="start">{`מאת: ${from || '______________________'}`}</T></>}
  </g>
}

export function CardSheet({ lang = 'he', to, from }) {
  return <Sheet label={lang === 'ru' ? 'Открытка «С Новым годом!», две на листе' : 'כרטיס ברכה לנובי גוד לצביעה, שני כרטיסים בדף'}>
    <Card y={5} lang={lang} to={to} from={from} />
    <Card y={138} lang={lang} to={to} from={from} />
    <path d="M2 135 H198" stroke="#888" strokeWidth="0.3" strokeDasharray="2.5 2" />
  </Sheet>
}

const LETTER = {
  he: { title: 'מכתב לדד מורוז', hi: 'שלום, סבא כפור!', me: 'קוראים לי', age: 'ואני בן/בת', good: 'השנה הצלחתי:', learn: 'השנה למדתי:', wish: 'לשנה החדשה אני מבקש/ת:', other: 'ולמישהו אחר אני מאחל/ת:', bye: 'תודה, ונובי גוד שמח!', draw: 'כאן מציירים' },
  ru: { title: 'Письмо Деду Морозу', hi: 'Здравствуй, Дедушка Мороз!', me: 'Меня зовут', age: 'Мне', good: 'В этом году у меня получилось:', learn: 'В этом году я научился (научилась):', wish: 'На Новый год я хочу:', other: 'А ещё я желаю своим близким:', bye: 'Спасибо! С Новым годом!', draw: 'Место для рисунка' },
}

export function LetterSheet({ lang = 'he', name }) {
  const t = LETTER[lang], ru = lang === 'ru', x = ru ? 14 : 186, dir = ru ? 'ltr' : 'rtl'
  const row = (label, y, n) => <g key={label}><T x={x} y={y} size="5.6" weight="700" anchor="start" direction={dir}>{label}</T><Lines x1={14} x2={186} y={y + 10} n={n} gap={9.5} /></g>
  return <Sheet label={t.title}>
    <rect x="5" y="5" width="190" height="260" rx="6" fill="none" stroke={INK} strokeWidth="0.8" />
    <Flake x={20} y={20} r={7} /><Flake x={180} y={20} r={7} /><Star x={100} y={15} r={6} />
    <T x="100" y="34" size="12" weight="800" direction={dir}>{t.title}</T>
    <T x={x} y="50" size="7" weight="700" anchor="start" direction={dir}>{t.hi}</T>
    <T x={x} y="64" size="5.6" anchor="start" direction={dir}>{ru ? `${t.me} ${name || '__________________'}.  ${t.age} ______ лет.` : `${t.me} ${name || '__________________'}  ${t.age} ______`}</T>
    {row(t.good, 80, 2)}{row(t.learn, 112, 2)}{row(t.wish, 144, 3)}{row(t.other, 186, 2)}
    <rect x={ru ? 116 : 14} y="216" width="70" height="40" rx="4" fill="none" stroke={INK} strokeWidth="0.5" strokeDasharray="2 1.6" />
    <T x={ru ? 151 : 49} y="238" size="4" fill="#9ca3af" direction={dir}>{t.draw}</T>
    <T x={ru ? 14 : 186} y="232" size="6.4" weight="700" anchor="start" direction={dir}>{t.bye}</T>
    <T x={ru ? 14 : 186} y="248" size="5" anchor="start" direction={dir}>{ru ? 'Подпись: ______________' : 'חתימה: ______________'}</T>
  </Sheet>
}

export function OrnamentsSheet({ lang = 'he' }) {
  const cells = [[35, 62], [100, 62], [165, 62], [35, 142], [100, 142], [165, 142], [35, 222], [100, 222], [165, 222]]
  const art = [
    (x, y) => <><circle cx={x} cy={y} r="24" {...S} /><path d={`M${x - 22} ${y - 8} q22 12 44 0 M${x - 22} ${y + 8} q22 12 44 0`} fill="none" stroke={INK} strokeWidth="0.7" /></>,
    (x, y) => <Star x={x} y={y} r={27} />,
    (x, y) => <><circle cx={x} cy={y} r="24" {...S} /><Flake x={x} y={y} r={14} /></>,
    (x, y) => <><path d={`M${x} ${y - 26} L${x + 22} ${y + 22} H${x - 22} Z`} {...S} /><circle cx={x} cy={y + 2} r="3" {...thin} /><circle cx={x - 8} cy={y + 14} r="3" {...thin} /><circle cx={x + 8} cy={y + 14} r="3" {...thin} /></>,
    (x, y) => <><path d={`M${x} ${y - 26} q22 12 12 34 q-4 12 -12 18 q-8 -6 -12 -18 q-10 -22 12 -34 Z`} {...S} /><path d={`M${x - 11} ${y - 2} h22 M${x - 9} ${y + 10} h18`} stroke={INK} strokeWidth="0.7" /></>,
    (x, y) => <><rect x={x - 21} y={y - 14} width="42" height="36" rx="2" {...S} /><rect x={x - 24} y={y - 22} width="48" height="10" rx="2" {...S} /><path d={`M${x} ${y - 22} V${y + 22}`} stroke={INK} strokeWidth="1.1" /></>,
    (x, y) => <><circle cx={x} cy={y + 8} r="17" {...S} /><circle cx={x} cy={y - 14} r="11" {...S} /><circle cx={x - 4} cy={y - 16} r="1.2" fill={INK} /><circle cx={x + 4} cy={y - 16} r="1.2" fill={INK} /><path d={`M${x} ${y - 12} l8 2 l-8 2 Z`} {...thin} /></>,
    (x, y) => <><circle cx={x} cy={y} r="24" {...S} /><path d={`M${x} ${y - 24} V${y + 24} M${x - 24} ${y} H${x + 24}`} stroke={INK} strokeWidth="0.7" /><circle cx={x} cy={y} r="8" {...thin} /></>,
    (x, y) => <><path d={`M${x - 18} ${y - 24} h36 l-6 18 h-24 Z`} {...S} /><circle cx={x} cy={y + 8} r="16" {...S} /><path d={`M${x} ${y - 8} v32`} stroke={INK} strokeWidth="0.7" /></>,
  ]
  return <Sheet label={lang === 'ru' ? 'Ёлочные игрушки для вырезания' : 'קישוטים ליולקה לצביעה ולגזירה'}>
    <Cap lang={lang} x="100" y="14" size="10" weight="800" he="קישוטים ליולקה" ru="Игрушки на ёлку" />
    <Cap lang={lang} x="100" y="22" size="4.4" fill="#444" he="צובעים, גוזרים, מנקבים בעיגול הקטן ותולים בחוט." ru="Раскрась, вырежи, проколи кружок и повесь на нитку." />
    {cells.map(([x, y], i) => <g key={i}>
      <circle cx={x} cy={y - 33} r="2.4" {...thin} /><path d={`M${x} ${y - 30.6} V${y - 26}`} stroke={INK} strokeWidth="0.7" />
      {art[i](x, y)}
    </g>)}
    <T x="100" y="266" size="3.6" fill="#777" direction={lang === 'ru' ? 'ltr' : 'rtl'}>{foot(lang)}</T>
  </Sheet>
}

export function WishClockSheet({ lang = 'he', name, year = 2027 }) {
  const ru = lang === 'ru'
  return <Sheet label={ru ? 'Часы двенадцати желаний' : 'שעון 12 המשאלות לשנה החדשה'}>
    <Cap lang={lang} x="100" y="15" size="10" weight="800" he={`שעון 12 המשאלות שלי לשנת ${year}`} ru={`Мои 12 желаний на ${year} год`} />
    <Cap lang={lang} x={ru ? 12 : 188} y="25" size="4.6" anchor="start" he={nameLine('he', name)} ru={nameLine('ru', name)} />
    <circle cx="100" cy="96" r="62" {...S} /><circle cx="100" cy="96" r="56" fill="none" stroke={INK} strokeWidth="0.4" />
    {Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6, x = 100 + 47 * Math.sin(a), y = 96 - 47 * Math.cos(a); return <T key={i} x={x.toFixed(1)} y={(y + 3).toFixed(1)} size="8" weight="800" direction="ltr">{i + 1}</T> })}
    <path d="M100 96 V62" stroke={INK} strokeWidth="2.4" strokeLinecap="round" /><path d="M100 96 V58" stroke={INK} strokeWidth="1.1" strokeLinecap="round" /><circle cx="100" cy="96" r="3" fill={INK} />
    <Star x={22} y={50} r={8} /><Star x={178} y={50} r={8} /><Flake x={22} y={140} r={7} /><Flake x={178} y={140} r={7} />
    <Cap lang={lang} x="100" y="170" size="4.6" fill="#444" he="בחצות השעון מצלצל 12 פעמים. כותבים או מציירים משאלה אחת לכל צלצול." ru="В полночь часы бьют 12 раз. Напиши или нарисуй по одному желанию на каждый удар." />
    {Array.from({ length: 12 }, (_, i) => { const col = i % 2, r = Math.floor(i / 2), x0 = (ru ? col : 1 - col) * 96 + 8, y = 184 + r * 13
      return <g key={i}><circle cx={ru ? x0 + 4 : x0 + 84} cy={y - 1.6} r="3.6" {...thin} /><T x={ru ? x0 + 4 : x0 + 84} y={y} size="4.2" weight="800" direction="ltr">{i + 1}</T><path d={`M${ru ? x0 + 10 : x0} ${y + 1} H${ru ? x0 + 88 : x0 + 78}`} stroke={LINE} strokeWidth="0.35" /></g> })}
    <T x="100" y="266" size="3.6" fill="#777" direction={ru ? 'ltr' : 'rtl'}>{foot(lang)}</T>
  </Sheet>
}

// Russian–Hebrew word cards (12 on a page, to cut out). The emoji prints in colour or grey, as the printer allows.
export function WordCardsSheet({ lang = 'he', words }) {
  return <Sheet label={lang === 'ru' ? 'Карточки: новогодние слова на русском и иврите' : 'כרטיסיות מילים לנובי גוד: רוסית ועברית'}>
    <Cap lang={lang} x="100" y="13" size="9" weight="800" he="מילים של נובי גוד: רוסית ועברית" ru="Новогодние слова: русский и иврит" />
    {words.slice(0, 12).map((w, i) => { const x = 6 + (lang === 'ru' ? i % 3 : 2 - (i % 3)) * 63, y = 20 + Math.floor(i / 3) * 61
      return <g key={w.ru}>
        <rect x={x} y={y} width="61" height="59" rx="4" fill="#fff" stroke={INK} strokeWidth="0.5" strokeDasharray="2 1.4" />
        <text x={x + 30.5} y={y + 20} fontSize="15" textAnchor="middle">{w.emoji}</text>
        <T x={x + 30.5} y={y + 32} size="6.6" weight="800" direction="ltr">{w.ru}</T>
        <T x={x + 30.5} y={y + 41} size="5">{w.say}</T>
        <T x={x + 30.5} y={y + 52} size="6.4" weight="700" fill="#1d4ed8">{w.he}</T>
      </g> })}
    <T x="100" y="268" size="3.4" fill="#777" direction={lang === 'ru' ? 'ltr' : 'rtl'}>{foot(lang)}</T>
  </Sheet>
}

// Six numbered cue cards for a pupil's talk in class (Hebrew only: /holidays/novy-god/class-talk).
const TALK = [
  { t: 'מה זה נובי גוד', l: ['ברוסית: "שנה חדשה"', 'חג חילוני ומשפחתי', 'חוגגים יוצאי ברית', 'המועצות לשעבר'] },
  { t: 'מתי חוגגים', l: ['ליל 31 בדצמבר', 'ארוחה גדולה בערב', 'בחצות: 12 צלצולים ומשאלה', '"ס נוֹבִים גוֹדוֹם!"'] },
  { t: 'מאיפה המסורת', l: ['1699: הצאר פיוטר הגדול', 'קבע שנה חדשה ב־1 בינואר', '1935: העץ חזר, בלי קשר לדת', 'שם העץ: יולקה'] },
  { t: 'מי זה דד מורוז', l: ['"סבא כפור", מביא מתנות', 'מעיל ארוך, זקן לבן ומטה', '1840: אגדה על מורוז', 'הנכדה: סנגורוצ׳קה'] },
  { t: 'למה חוגגים', l: ['נפרדים מהשנה שהייתה', 'מקווים לשנה טובה', 'שומרים על השפה, האוכל', 'והזיכרונות של המשפחה'] },
  { t: 'סיום', l: ['סיפור אחד משלי:', '________________', 'תודה שהקשבתם!', 'יש שאלות?'] },
]
export function TalkCardsSheet() {
  return <Sheet label="שש כרטיסיות להרצאה בכיתה על נובי גוד">
    <T x="100" y="13" size="9" weight="800">כרטיסיות להרצאה: נובי גוד ודד מורוז</T>
    {TALK.map((c, i) => { const x = i % 2 ? 5 : 102, y = 19 + Math.floor(i / 2) * 81
      return <g key={c.t}>
        <rect x={x} y={y} width="93" height="78" rx="4" fill="#fff" stroke={INK} strokeWidth="0.5" strokeDasharray="2 1.4" />
        <circle cx={x + 83} cy={y + 11} r="6" {...S} /><T x={x + 83} y={y + 13.6} size="7.4" weight="800">{i + 1}</T>
        <T x={x + 73} y={y + 14} size="8" weight="800" anchor="start">{c.t}</T>
        <path d={`M${x + 6} ${y + 21} H${x + 87}`} stroke={INK} strokeWidth="0.4" />
        {c.l.map((l, j) => <T key={l} x={x + 87} y={y + 33 + j * 12} size="6.2" anchor="start">{l}</T>)}
      </g> })}
    <T x="100" y="267" size="3.6" fill="#777">{foot('he')}</T>
  </Sheet>
}

export const SHEETS = [
  { id: 'yolka', emoji: '🎄', he: 'יולקה לצביעה', ru: 'Ёлка' },
  { id: 'ded', emoji: '🎅', he: 'דד מורוז לצביעה', ru: 'Дед Мороз' },
  { id: 'sneg', emoji: '❄️', he: 'סנגורוצ׳קה לצביעה', ru: 'Снегурочка' },
  { id: 'card', emoji: '💌', he: 'כרטיס ברכה', ru: 'Открытка' },
  { id: 'letter', emoji: '✉️', he: 'מכתב לדד מורוז', ru: 'Письмо Деду Морозу' },
  { id: 'ornaments', emoji: '🔴', he: 'קישוטים לגזירה', ru: 'Игрушки на ёлку' },
  { id: 'clock', emoji: '🕛', he: 'שעון 12 המשאלות', ru: 'Часы желаний' },
  { id: 'words', emoji: '🔤', he: 'כרטיסיות מילים', ru: 'Карточки слов' },
  { id: 'talk', emoji: '🎤', he: 'כרטיסיות להרצאה' }, // no `ru`: Hebrew only
]

export function sheetNodes({ lang, name, to, from, words, year }) {
  return {
    yolka: <YolkaSheet lang={lang} name={name} />, ded: <DedMorozSheet lang={lang} name={name} />, sneg: <SnegurochkaSheet lang={lang} name={name} />,
    card: <CardSheet lang={lang} to={to} from={from} />, letter: <LetterSheet lang={lang} name={name} />, ornaments: <OrnamentsSheet lang={lang} />,
    clock: <WishClockSheet lang={lang} name={name} year={year} />, words: <WordCardsSheet lang={lang} words={words} />,
    ...(lang === 'he' && { talk: <TalkCardsSheet /> }),
  }
}
