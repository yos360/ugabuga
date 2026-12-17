// Only manually matched illustrations: do not infer an asset from a topic or ID.
export const signFallback = Object.freeze({
  'il-a-002':'106','il-a-004':'113','il-a-006':'121','il-a-007':'122','il-a-008':'127',
  'il-a-009':'130','il-a-010':'131','il-a-013':'138','il-a-014':'139','il-a-018':'146',
  'il-a-019':'152','il-a-025':'226','il-a-029':'306','il-a-034':'404','il-a-036':'413',
  'il-a-037':'416','il-a-038':'417','il-a-040':'427','il-a-042':'433',
});
export const scenes = Object.freeze({
  'il-b-037':'parking',
  'il-b-024':'turn-traffic',
  'il-c-034':'tire', 'il-c-035':'tire-worn', 'il-c-036':'tire', 'il-c-041':'tire-cracks', 'il-c-046':'tire',
  'il-c-039':'steering', 'il-c-043':'engine',
});
export const signalScenes = Object.freeze({
  'il-e-001': { lamps: 'red', road: 'line-crossing', label: 'אור אדום. קו העצירה מסומן לפני מעבר החציה.' },
  'il-e-002': { lamps: 'red', road: 'crossing', label: 'אור אדום ומעבר חציה ללא קו עצירה. הרכב מתקרב.' },
  'il-e-003': { lamps: 'red', road: 'bare', label: 'אור אדום בצומת ללא קו עצירה וללא מעבר חציה.' },
  'il-e-004': { lamps: 'red-amber', road: 'line', label: 'אור אדום וצהוב דולקים יחד. הרכב ממתין לפני הקו.' },
  'il-e-005': { lamps: 'green-flash', road: 'bare', label: 'אור ירוק מהבהב; הרכב עדיין לפני הצומת.' },
  'il-e-006': { lamps: 'green', road: 'lane-arrow', label: 'אור ירוק עגול. על הנתיב שבו נמצא הרכב מסומן חץ ימינה.' },
  'il-e-007': { lamps: 'green-left', label: 'ברמזור דולק חץ ירוק שמאלה בלבד.' },
  'il-e-008': { lamps: 'amber', road: 'line', label: 'אור צהוב קבוע; הרכב מתקרב לקו העצירה.' },
  'il-e-009': { lamps: 'amber', road: 'inside', label: 'אור צהוב קבוע; הרכב כבר בתוך הצומת.' },
  'il-e-010': { lamps: 'amber-flash', road: 'pedestrian', label: 'אור צהוב מהבהב ליד מעבר חציה. הולך רגל נמצא בנתיב הרכב.' },
  'il-e-011': { lamps: 'amber-flash', road: 'bare', label: 'אור צהוב מהבהב בצומת.' },
});
export const markingScenes = Object.freeze({
  'il-e-023': { kind:'oncoming', label:'כביש דו־סטרי עם קו מקוטע ורכב מתקרב ממול.' },
  'il-e-024': { kind:'reversible', label:'נתיב אמצעי המסומן בקו קטעים כפול, ללא אות המתיר כניסה.' },
  'il-e-025': { kind:'double', label:'קו הפרדה לבן כפול ורצוף בין כיווני הנסיעה.' },
  'il-e-027': { kind:'transition', label:'מנקודת המבט של הנהג: קו מקוטע, קטעים צפופים ואז קו כפול רצוף.' },
  'il-e-028': { kind:'broken-near', label:'מבין שני הקווים, הקו המקוטע קרוב יותר לרכב הכחול.' },
  'il-e-029': { kind:'solid-near', label:'מבין שני הקווים, הקו הרצוף קרוב יותר לרכב הכחול.' },
  'il-e-030': { kind:'shoulder', label:'קו צהוב רצוף בין הכביש לשול, ללא אבני שפה.' },
  'il-e-033': { kind:'stop-line', label:'קו לבן עבה לרוחב הנתיב שאליו מתקרב הרכב.' },
});

export const junctionScenes = Object.freeze({
  'il-b-001': { right:true, label:'הרכב שלך מגיע מלמטה. רכב נוסף מתקרב מימין ומתכוון לפנות.' },
  'il-b-002': { opposite:true, label:'הרכב שלך מגיע מלמטה ומתכוון לפנות שמאלה. רכב נוסף מגיע ממול.' },
  'il-b-003': { opposite:true, label:'הרכב שלך מגיע מלמטה ומתכוון לבצע פרסה שמאלה. רכב נוסף מגיע ממול.' },
  'il-b-018': { right:true, narrow:true, label:'הרכב שלך מגיע מלמטה. רכב נוסף מתקרב מימין, מרחוב צר יותר.' },
  'il-b-022': { right:true, opposite:true, label:'הרכב שלך מגיע מלמטה ומתכוון לפנות שמאלה. שני רכבים מתקרבים: מימין וממול.' },
});

// Use one set of road dimensions for both pavement and vehicle placement.
export function getJunctionLayout(visual) {
  const top = visual.narrow ? 67 : 61;
  const bottom = 194 - top;
  const scale = .51;
  const cars = [
    { x:220, y:140, angle:0, lane:[210,138,258,194], color:'#527fa0' },
    ...(visual.opposite ? [{ x:199, y:55, angle:180, lane:[162,0,210,56], color:'#b28d71' }] : []),
    ...(visual.right ? [{ x:278, y:(top + 97)/2 + 27.5*scale, angle:-90, lane:[258,top,420,97], color:'#b28d71' }] : []),
  ];
  return {top,bottom,scale,cars};
}

export function getTheoryVisual(question) {
  const sign = question.signId ?? signFallback[question.id];
  if (sign && /^[0-9A-Za-z_-]+$/.test(sign)) return { sign };
  const signal = signalScenes[question.id];
  if (signal) return { signal };
  const marking = markingScenes[question.id];
  if (marking) return { marking };
  const junction = junctionScenes[question.id];
  if (junction) return { junction };
  const scene = scenes[question.id];
  return scene ? { scene } : null;
}
