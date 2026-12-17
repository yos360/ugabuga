import { useState } from 'react';
import { getTheoryVisual, getJunctionLayout, getPassingLayout, getTurnLayout } from './theory-visuals.mjs';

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
function SignalHead({lamps, besideRoad}) {
  const flash = lamps.endsWith('-flash');
  const single = lamps === 'amber-flash';
  const left = lamps === 'green-left';
  const lenses = single ? [['amber', 42]] : [['red', 42], ['amber', 86], ['green', 130]];
  const active = color => lamps.startsWith(color) || (color === 'amber' && lamps === 'red-amber');
  const colors = { red: '#ec6158', amber: '#ffc553', green: '#61df9e' };
  return <g transform={besideRoad ? 'translate(302 13)' : 'translate(174 7)'}>
    <rect x="7" y={single ? 12 : 16} width="63" height={single ? 63 : 151} rx="14" fill="#b9c9bc" opacity=".52"/>
    <rect x="0" y="10" width="64" height={single ? 64 : 151} rx="14" fill="#263d38"/>
    {lenses.map(([color, y]) => <g key={color}>
      <circle cx="32" cy={y} r="16" fill={active(color) && !left ? colors[color] : '#48605a'}/>
      {left && color === 'green' && <path d="M44 127H31V120L18 130L31 140V133H44Z" fill={colors.green}/>}
      {flash && active(color) && <path d={`M-13 ${y}h7m-5-14 6 4m-6 24 6-4m75-10h7m-7-10 6-4m-6 24 6 4`} fill="none" stroke="#536e60" strokeWidth="2.4" strokeLinecap="round"/>}
    </g>)}
  </g>;
}
function SignalScene({visual}) {
  const road=visual.road;
  const line=road==='line'||road==='line-crossing';
  const crossing=['line-crossing','crossing','pedestrian'].includes(road);
  const carY=road==='inside'?35:road==='line-crossing'?126:119;
  return <svg viewBox="0 0 420 194" aria-hidden="true">
    <rect width="420" height="194" fill="#edf2e7"/>
    {road && <>
      <path d="M10 46H268V99H10ZM80 0H250V194H80Z" fill="#d2ded9"/>
      <path d="M149 0V43m0 108v43M16 72h56m184 0h12" stroke="#fafaf2" strokeWidth="2" strokeDasharray="11 8"/>
      {line && <path d={`M151 ${crossing ? 122 : 108}H247`} stroke="#fffdf6" strokeWidth="4"/>}
      {crossing && Array.from({length:12},(_,i)=><rect key={i} x={84+i*14} y="100" width="8" height="13" rx=".5" fill="#fcfbf2"/>)}
      {road==='lane-arrow' && <path d="M195 116V103Q195 94 204 94H217m-6-7 7 7-7 7" stroke="#fffdf6" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" fill="none"/>}
      {road !== 'bare' || visual.lamps!=='amber-flash' ? <g transform={`translate(177 ${carY}) scale(.68)`}><Car x={0} y={0} color="#7092ac"/></g> : null}
      {road==='pedestrian' && <g stroke="#384d43" strokeWidth="3" strokeLinecap="round" fill="none"><circle cx="215" cy="94" r="4" fill="#986b56" stroke="none"/><path d="m215 101 1 8m-7-4 7-3 6 4m-6 2-5 7m5-7 6 6"/></g>}
    </>}
    <SignalHead lamps={visual.lamps} besideRoad={Boolean(road)}/>
  </svg>;
}
function MarkingScene({kind}) {
  const center = kind === 'reversible' ? 125 : 207;
  const double = kind === 'double';
  const pair = ['broken-near','solid-near'].includes(kind);
  const special = ['transition','shoulder','stop-line'].includes(kind);
  const white = '#fcfcf3';
  return <svg viewBox="0 0 420 194" aria-hidden="true">
    <rect width="420" height="194" fill="#e9efe4"/>
    <path d="M66 0H354V194H66Z" fill="#9eafab"/>
    {kind === 'shoulder' && <path d="M309 0H354V194H309Z" fill="#c3cdc1"/>}
    <g stroke={white} strokeWidth="4" fill="none">
      {!pair && !special && <path d={`M${center} 0V194`} strokeDasharray={double ? undefined : '18 11'}/>}
      {double && <path d="M216 0V194"/>}
      {kind === 'reversible' && <path d="M134 0V194M276 0V194M285 0V194" strokeDasharray="18 11"/>}
      {pair && <>
        <path d="M207 0V194" strokeDasharray={kind==='solid-near'?'18 11':undefined}/>
        <path d="M216 0V194" strokeDasharray={kind==='broken-near'?'18 11':undefined}/>
      </>}
      {kind==='transition' && <><path d="M207 0V58M216 0V58"/><path d="M207 62V122" strokeDasharray="10 5"/><path d="M207 128V194" strokeDasharray="20 13"/></>}
      {kind==='shoulder' && <path d="M310 0V194" stroke="#ffd263"/>}
      {kind==='stop-line' && <path d="M207 83H354" strokeWidth="7"/>}
    </g>
    {kind!=='reversible' && <g transform="translate(250 112) scale(.74)"><Car x={0} y={0} color="#7092ac"/></g>}
    {kind==='oncoming' && <g transform="translate(160 88) rotate(180) scale(.74)"><Car x={0} y={0} color="#c6a28b"/></g>}
  </svg>;
}
function JunctionScene({visual}) {
  const { top, bottom, scale, cars } = getJunctionLayout(visual);
  return <svg viewBox="0 0 420 194" aria-hidden="true">
    <rect width="420" height="194" fill="#e9efe4"/>
    <path d={`M0 61H162V0H258V${top}H420V${bottom}H258V194H162V133H0Z`} fill="#a3b3ae"/>
    <path d="M210 0V56M210 138V194M0 97H150M270 97H420" stroke="#faf9ee" strokeWidth="2" strokeDasharray="9 7"/>
    {cars.map(({x,y,angle,color,lane}) => <g key={angle} data-lane={lane.join(' ')}
      transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <Car x={0} y={0} color={color}/>
    </g>)}
  </svg>;
}
function PassingScene({setup}) {
  const {left,center,right,scale,cars}=getPassingLayout(setup);
  return <svg viewBox="0 0 420 194" aria-hidden="true">
    <rect width="420" height="194" fill="#e9efe4"/>
    <rect x={left} width={right-left} height="194" fill="#a3b3ae"/>
    <path d={`M${left} 0V194M${right} 0V194`} stroke="#fcfbf2" strokeWidth="3"/>
    <path d={`M${setup==='solid'?center-8:center} 0V194`} stroke="#fcfbf2" strokeWidth="3" strokeDasharray="15 9"/>
    {setup==='solid' && <path d={`M${center} 0V194`} stroke="#fcfbf2" strokeWidth="3"/>}
    {cars.map(({x,y,angle,color,lane},i) => <g key={i} data-lane={lane.join(' ')}
      transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <Car x={0} y={0} color={color}/>
    </g>)}
  </svg>;
}
function TurnScene({setup}) {
  const {entry:[left,right],cross:[top,bottom],entryDividers,crossDividers,entryCenter,crossCenter,rightLaneArrows}=getTurnLayout(setup);
  return <svg viewBox="0 0 420 194" aria-hidden="true">
    <rect width="420" height="194" fill="#e9efe4"/>
    <g fill="#a3b3ae">
      {rightLaneArrows
        ? <path d="M164 194V112Q164 44 232 44H420V136H250Q256 136 256 145V194Z"/>
        : <path d={`M0 ${top}H420V${bottom}H${right}V194H${left}V${bottom}H0Z`}/>}
    </g>
    <g stroke="#faf9ee" strokeWidth="3" strokeDasharray="9 6" fill="none">
      {entryDividers.map(x=><path key={x} d={`M${x} ${bottom+2}V194`}/>)}
      {crossDividers.map(y=><path key={y} d={`M0 ${y}H${left-4}M${right+4} ${y}H420`}/>)}
      {rightLaneArrows && <path d="M210 194V142Q210 90 263 90H420"/>}
    </g>
    <g data-turn-centerline="" stroke="#faf9ee" strokeWidth="4" strokeDasharray="15 8" fill="none">
      {entryCenter!==null && <path d={`M${entryCenter} ${bottom+2}V194`}/>}
      {crossCenter!==null && <path d={`M0 ${crossCenter}H${left-4}M${right+4} ${crossCenter}H420`}/>}
    </g>
    {rightLaneArrows && [187,233].map(x=><path key={x} transform={`translate(${x} 171)`}
      d="M-5 12V0Q-5-10 6-10H11M6-15l5 5-5 5" fill="none" stroke="#fcfaf0" strokeWidth="3"
      strokeLinecap="round" strokeLinejoin="round"/>)}
  </svg>;
}
function VehicleScene({kind}) {
  const wheel = kind==='pressure' || kind==='sidewall';
  return <svg viewBox="0 0 420 194" aria-hidden="true" data-vehicle-scene={kind}>
    <rect width="420" height="194" fill="#e9efe4"/>
    <ellipse cx="210" cy="168" rx="118" ry="10" fill="#d4dfd1"/>
    {wheel && <g transform={kind==='pressure'?'translate(164 95)':'translate(210 95)'}>
      <circle r="69" fill="#334650" stroke="#233747" strokeWidth="5"/>
      <circle r="54" fill="none" stroke="#80929a" strokeWidth="2"/>
      <circle r="42" fill="#b9cbd5" stroke="#5b7788" strokeWidth="4"/>
      <path d="M0-36V36M-34-14L34 14M-29 23L29-23" stroke="#eef5f5" strokeWidth="8" strokeLinecap="round"/>
      <circle r="11" fill="#557f9a"/>
      {kind==='sidewall' && <path d="M44-38l7 4-2 7 8 4M50-11l7 3-3 7 9 3M43 25l7-4 5 7 6-2" stroke="#f1dab7" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>}
    </g>}
    {kind==='pressure' && <g>
      <path d="M219 119C245 159 262 147 276 126" stroke="#476571" strokeWidth="6" fill="none" strokeLinecap="round"/>
      <rect x="261" y="39" width="79" height="82" rx="17" fill="#517995" stroke="#2f4f66" strokeWidth="4"/>
      <rect x="274" y="56" width="53" height="37" rx="6" fill="#edf6f5"/>
      <path d="M288 75h25" stroke="#87969a" strokeWidth="3" strokeLinecap="round"/>
      <circle cx="300" cy="105" r="4" fill="#c7dbdf"/>
    </g>}
    {kind==='tread' && <g>
      <rect x="148" y="22" width="124" height="148" rx="32" fill="#455764" stroke="#294251" strokeWidth="5"/>
      <path d="M168 46l25 13-18 23 18 18-20 26 17 15M252 46l-25 13 18 23-18 18 20 26-17 15M210 39v119" stroke="#8d9aa0" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M163 43c-9 30-10 65-3 102M255 43c9 30 10 65 3 102" stroke="#c0cbd0" strokeWidth="2" fill="none" opacity=".5"/>
    </g>}
    {(kind==='steering'||kind==='warning') && <g>
      <path d="M73 148Q91 44 210 35Q329 44 347 148Z" fill="#6d8798" stroke="#3e5d72" strokeWidth="4"/>
      <rect x="128" y="56" width="164" height="75" rx="25" fill="#304450"/>
      <path d="M146 101a24 24 0 1 1 47 0m34 0a24 24 0 1 1 47 0" fill="none" stroke="#a8c3cf" strokeWidth="4" strokeLinecap="round"/>
      {kind==='warning' && <rect x="201" y="91" width="18" height="11" rx="5" fill="#f3bb63"/>}
      {kind==='steering' && <g transform="translate(210 118)" stroke="#274e69" strokeWidth="12">
        <circle r="47" fill="#e4eef0"/>
        <path d="M-43 0H43M0 2v44"/>
        <circle r="15" fill="#7399b1" strokeWidth="4"/>
      </g>}
    </g>}
  </svg>;
}
function RoadVehicle({x,y,kind,color}) {
  const bike = kind==='motorcycle' || kind==='bicycle';
  const length = kind==='bus' ? 77 : 59;
  return <g transform={'translate('+x+' '+y+')'} strokeLinecap="round">
    {bike ? <>
      <path d="M0 -14V14" stroke="#263d49" strokeWidth={kind==='motorcycle'?7:4}/>
      <rect x="-5" y="-8" width="10" height="17" rx="5" fill={color}/>
      <path d="M-8 -8H8" stroke="#375569" strokeWidth="3"/>
      <circle cy="2" r="4" fill="#f5e4b7"/>
    </> : <>
      <rect x="-17" y={-length/2} width="34" height={length} rx="7" fill={color} stroke="#425863" strokeWidth="2"/>
      <rect x="-12" y={-length/2+5} width="24" height="10" rx="3" fill="#dbe8e9"/>
      {kind==='bus' ? <path d="M-10 -10V22M10 -10V22" stroke="#dbe8e9" strokeWidth="3" strokeDasharray="6 4"/> :
        <rect x="-12" y="-9" width="24" height="32" rx="3" fill="#f1eeea" opacity=".52"/>}
    </>}
  </g>;
}
function SupplementalScene({kind}) {
  if (kind==='bus-leaving-stop') return <svg viewBox="0 0 420 194" aria-hidden="true" data-supplemental-scene={kind}>
    <rect width="420" height="194" fill="#e9efe4"/>
    <path d="M102 0H282V194H102Z" fill="#a3b3ae"/>
    <path d="M282 21H351V102L282 145Z" fill="#a3b3ae"/>
    <path d="M192 0V194" stroke="#f5f6ec" strokeWidth="3" strokeDasharray="12 13"/>
    <g transform="rotate(-13 294 78)"><RoadVehicle x={294} y={78} kind="bus" color="#a7826b"/></g>
    <RoadVehicle x={233} y={151} kind="motorcycle" color="#537fa0"/>
  </svg>;
  if (kind==='loaded-truck-curve') return <svg viewBox="0 0 420 194" aria-hidden="true" data-supplemental-scene={kind}>
    <rect width="420" height="194" fill="#e9efe4"/>
    <path d="M112 194V137Q112 18 269 18H420V94H273Q191 94 191 145V194Z" fill="#a3b3ae"/>
    <RoadVehicle x={151} y={150} kind="truck" color="#537fa0"/>
    {[143,153,163].map(y=><rect key={y} x="141" y={y} width="20" height="7" rx="1" fill="#b59574" stroke="#765e48"/>)}
  </svg>;
  const curve=kind.startsWith('motorcycle');
  const wet=kind==='motorcycle-wet';
  const bus=kind==='bus-cyclist';
  const road=curve?'M128 194V125Q128 32 272 0H420V59Q238 63 238 135V194Z':
    bus?'M125 194V73H420V132H228V194Z':'M118 0H302V194H118Z';
  return <svg viewBox="0 0 420 194" aria-hidden="true" data-supplemental-scene={kind}>
    <rect width="420" height="194" fill="#e9efe4"/>
    <path d={road} fill={wet?'#8dabb5':'#a3b3ae'}/>
    {wet&&<path d="M148 137q12 -10 26 0m24 24q12 -10 26 0m-39 -60q8 -8 16 0m36 -38q12 -10 26 0m46 -25q10 -8 23 0" stroke="#dbe9ea" strokeWidth="3" fill="none" strokeLinecap="round"/>}
    {curve ? <>
      {!wet && <RoadVehicle x={184} y={107} kind="van" color="#ad8b73"/>}
      <RoadVehicle x={185} y={wet?154:166} kind="motorcycle" color="#537fa0"/>
    </> : bus ? <>
      <RoadVehicle x={162} y={140} kind="bus" color="#537fa0"/>
      <RoadVehicle x={202} y={143} kind="bicycle" color="#ad8b73"/>
    </> : <>
      <RoadVehicle x={209} y={65} kind="van" color="#ad8b73"/>
      <RoadVehicle x={209} y={150} kind="truck" color="#537fa0"/>
    </>}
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
  if (visual.supplemental) return <figure className="il-theory-vector">
    <SupplementalScene kind={visual.supplemental.kind}/>
    <figcaption>{visual.supplemental.label}</figcaption>
  </figure>;
  if (visual.signal) return <figure className="il-theory-vector">
    <SignalScene visual={visual.signal}/>
    <figcaption>{visual.signal.label}</figcaption>
  </figure>;
  if (visual.marking) return <figure className="il-theory-vector">
    <MarkingScene kind={visual.marking.kind}/>
    <figcaption>{visual.marking.label}</figcaption>
  </figure>;
  if (visual.junction) return <figure className="il-theory-vector">
    <JunctionScene visual={visual.junction}/>
    <figcaption>{visual.junction.label}</figcaption>
  </figure>;
  if (visual.passing) return <figure className="il-theory-vector">
    <PassingScene setup={visual.passing.setup}/>
    <figcaption>{visual.passing.label}</figcaption>
  </figure>;
  if (visual.turn) return <figure className="il-theory-vector">
    <TurnScene setup={visual.turn.setup}/>
    <figcaption>{visual.turn.label}</figcaption>
  </figure>;
  if (visual.vehicle) return <figure className="il-theory-vector">
    <VehicleScene kind={visual.vehicle.kind}/>
    <figcaption>{visual.vehicle.label}</figcaption>
  </figure>;
  if (visual.sign) return <SignGraphic key={visual.sign} sign={visual.sign} description={question.signDescription} />;
  return <figure className="il-theory-vector">
    <Scene scene={visual.scene} answered={answered}/>
    <figcaption>{labels[visual.scene]}</figcaption>
  </figure>;
}
