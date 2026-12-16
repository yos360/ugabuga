import { useState } from 'react';
import { getTheoryVisual } from './theory-visuals.mjs';

const labels = {
  parking:'מבט מלמעלה: הרכב שלך בכחול, חונה בין שני רכבים.',
  turn:'מבט מלמעלה: הרכב הכחול מתקרב לצומת שממנו אפשר לפנות ימינה.',
  'turn-traffic':'מבט מלמעלה: הרכב הכחול מתקרב לפנייה ימינה ורכב נוסף נע לצדו מימין.',
  tire:'תקריב וקטורי של גלגל וצמיג.',
  'tire-worn':'תקריב של גלגל עם צמיג שחריציו שחוקים.',
  'tire-cracks':'תקריב של סדקים בדופן צמיג הרכב.',
  steering:'הגה מתוך תא הנהג.', engine:'מבט סכמטי על המנוע.',
};
function Car({x,y,color}) {
  return <g transform={`translate(${x} ${y})`} style={{color}}><rect x="5" y="7" width="48" height="90" rx="14" fill="#28423c" opacity=".12"/><rect x="1" y="14" width="7" height="19" rx="3" fill="#223533"/><rect x="46" y="14" width="7" height="19" rx="3" fill="#223533"/><rect x="1" y="66" width="7" height="19" rx="3" fill="#223533"/><rect x="46" y="66" width="7" height="19" rx="3" fill="#223533"/><rect x="4" y="1" width="46" height="92" rx="14" fill="currentColor"/><path d="M12 25Q27 19 42 25L39 35H15Z M15 63H39L42 73Q27 78 12 73Z" fill="#264541"/><rect x="14" y="37" width="26" height="24" rx="6" fill="#fff" opacity=".18"/><path d="M10 11h8m18 0h8" fill="none" stroke="#fff7de" strokeWidth="4" strokeLinecap="round"/><path d="M10 82h7m20 0h7" fill="none" stroke="#b75042" strokeWidth="4" strokeLinecap="round"/></g>;
}

function Scene({scene, answered}) {
  if (scene === 'parking') return <svg viewBox="0 0 420 194" aria-hidden="true">

<rect width="420" height="194" fill="#e8e5da"/><path d="M0 17H420V135H0ZM0 143H420V194H0Z" fill="#dae4e0"/><path d="M0 136H420" stroke="#fcfbf0" strokeWidth="3"/><path d="M0 172H420" stroke="#fbfaf5" strokeDasharray="16 11" strokeWidth="2"/><path d="M84 29V134 M168 29V134 M252 29V134 M336 29V134" stroke="#fafaf1" strokeWidth="3"/><Car x={99} y={35} color="#99a99d" /><Car x={183} y={35} color="#7092ac" /><Car x={267} y={35} color="#c6a28b" />{answered && <path d="M187 133H233L262 183H158Z" fill="#30a985" fillOpacity=".22" stroke="#20694e" strokeWidth="2" strokeDasharray="6 4" />}</svg>;
  if (scene === 'turn' || scene === 'turn-traffic') return <svg viewBox="0 0 420 194" aria-hidden="true">
    <rect width="420" height="194" fill="#e8e5da"/><path d="M104 0H420V80H237V194H104Z" fill="#dae4e0"/>
    <path d="M170 80V194M237 40H420" stroke="#fcfbf0" strokeWidth="2" strokeDasharray="12 8"/>
    <Car x={scene === 'turn' ? 147 : 114} y={100} color="#7092ac"/>
    {scene === 'turn-traffic' && <Car x={177} y={89} color="#c6a28b"/>}
  </svg>;
  return <svg viewBox="0 0 420 194" aria-hidden="true">
    <rect width="420" height="194" fill="#eaf2ed"/>
    {scene.startsWith('tire') && <g>
      <ellipse cx="214" cy="167" rx="93" ry="10" fill="#d5e3dd"/>
      <circle cx="210" cy="95" r="67" fill="#2d4847"/><circle cx="210" cy="95" r="48" fill="#76958d"/>
      <circle cx="210" cy="95" r="35" fill="#d6e3dc"/><circle cx="210" cy="95" r="12" fill="#52766d"/>
      <path d="M210 62v22m29-7-19 13m20 25-19-13m-11 27v-22m-30 8 20-13m-20-25 20 13" stroke="#52766d" strokeWidth="5" strokeLinecap="round"/>
      {scene==='tire-worn' ? <path d="M149 78q-6 17-1 34m123-35q6 17 1 35" stroke="#91a39a" strokeWidth="2" fill="none" strokeDasharray="9 9"/> :
       <circle cx="210" cy="95" r="59" fill="none" stroke="#91a39a" strokeWidth="3" strokeDasharray="6 5"/>}
      {scene==='tire-cracks' && <path d="m238 54 4 7 7 1 2 9m-84 50 7 4-1 6 7 4" fill="none" stroke="#ffca9e" strokeWidth="3" strokeLinecap="round"/>}
    </g>}
    {scene==='steering' && <g fill="none" stroke="#3d6862" strokeWidth="12" strokeLinecap="round">
      <circle cx="210" cy="96" r="60"/><path d="m155 79 55 19 55-19m-55 19v55"/>
      <circle cx="210" cy="96" r="15" fill="#8eae9d" stroke="none"/>
    </g>}
    {scene==='engine' && <g stroke="#416b61" strokeWidth="4" strokeLinejoin="round">
      <path d="M130 75h27V58h93l31 25h19v48h-23l-15 15h-97l-15-19h-20Z" fill="#adc7b9"/>
      <rect x="175" y="72" width="77" height="44" rx="11" fill="#dce9e0"/>
      <path d="M189 84h48m-48 11h48m-48 11h48" strokeLinecap="round"/>
      <circle cx="267" cy="124" r="10" fill="#72998c"/>
    </g>}
  </svg>;
}
function SignGraphic({sign,description}) {
  const [failed,setFailed]=useState(false);
  if (failed) return <p role="status">תרשים התמרור לא נטען.</p>;
  return <figure className="il-theory-vector il-theory-vector-sign"><img alt={description || 'תמרור מספר ' + sign} src={'/signs/' + sign + '.svg'} onError={()=>setFailed(true)} /></figure>;
}
export default function TheoryVisual({question,answered=false}) {
  const visual=getTheoryVisual(question);
  if (!visual) return null;
  if (visual.sign) return <SignGraphic key={visual.sign} sign={visual.sign} description={question.signDescription} />;
  return <figure className="il-theory-vector">
    <Scene scene={visual.scene} answered={answered}/>
    <figcaption>{labels[visual.scene]}</figcaption>
  </figure>;
}
