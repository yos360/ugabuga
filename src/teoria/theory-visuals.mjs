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

export const passingScenes = Object.freeze({
  'il-b-047': { setup:'queues', label:'כביש חד־סטרי עם שני טורים. הרכב שלך בכחול, והטור הימני מתקדם מעט מהר מהשמאלי.' },
  'il-b-052': { setup:'solid', label:'הרכב הכחול מאחורי רכב אחר. הקו הרצוף קרוב אליך, והקו המקוטע נמצא מצדו השני.' },
  'il-b-053': { setup:'oncoming', label:'הרכב הכחול טרם סטה מהנתיב. רכב נוסע לפניו, ורכב נוסף מתקרב ממול.' },
  'il-b-054': { setup:'being-passed', label:'הרכב שלך בכחול. נהג אחר כבר חולף לצדו משמאל.' },
  'il-b-055': { setup:'return-gap', label:'חזית הרכב הכחול כבר עברה את הרכב שלצדו, אך הרכבים עדיין קרובים.' },
});

export function getPassingLayout(setup) {
  const left = 82, center = 210, right = 338, scale = .47;
  const cars = [];
  function add(side, y, own=false, opposite=false) {
    const [l,r] = side === 'left' ? [left,center] : [center,right];
    const x = (l+r)/2 + (opposite ? 1 : -1)*27*scale;
    cars.push({x,y,angle:opposite?180:0,lane:[l,0,r,194],color:own?'#527fa0':'#b28d71'});
  }
  if (setup==='queues') {
    add('right',110,true); add('right',37); add('left',128); add('left',61);
  } else if (setup==='being-passed') {
    add('right',100,true); add('left',67);
  } else if (setup==='return-gap') {
    add('left',64,true); add('right',95);
  } else {
    add('right',124,true); add('right',57);
    if (setup==='oncoming') add('left',75,false,true);
  }
  return {left,center,right,scale,cars};
}

export const turnScenes = Object.freeze({
  'il-b-025': {setup:'one-way-entry',label:'הצומת במבט מלמעלה. הרחוב החד־סטרי שממנו מגיעים נמצא בתחתית התרשים.'},
  'il-b-027': {setup:'two-entry-lanes',label:'בדרך שמתחת לצומת יש שני נתיבים לכיוון הצומת, ונתיב נוסף לכיוון הנגדי.'},
  'il-b-029': {setup:'one-exit-lane',label:'מגיעים מלמטה ומתכוונים לפנות שמאלה. בכביש החוצה יש נתיב אחד לכל כיוון.'},
  'il-b-030': {setup:'two-exit-lanes',label:'מגיעים מלמטה ומתכוונים לפנות שמאלה. בכביש החוצה יש שני נתיבים לכיוון שמאלה.'},
  'il-b-031': {setup:'parallel-right',label:'בדרך אל הצומת שני נתיבים, ועל כל אחד מסומן חץ לפנייה ימינה.'},
});

export function getTurnLayout(setup) {
  const entry = setup==='one-way-entry' ? [164,256] : setup==='two-entry-lanes' ? [140,280] : [164,256];
  const cross = setup==='two-exit-lanes' ? [26,146] : [38,134];
  return {
    entry,cross,
    entryDividers: setup==='one-way-entry' ? [210] : setup==='two-entry-lanes' ? [233] : [],
    crossDividers: setup==='two-exit-lanes' ? [66] : [],
    entryCenter:setup==='two-entry-lanes' ? 186 : null,
    crossCenter:setup==='one-exit-lane' ? 86 : setup==='two-exit-lanes' ? 106 : null,
    rightLaneArrows:setup==='parallel-right',
  };
}

export const vehicleScenes = Object.freeze({
  'il-c-034': { kind:'pressure', label:'צמיג של רכב פרטי ומד לחץ ללא ערך מוצג.' },
  'il-c-035': { kind:'tread', label:'מבט מקרוב על צמיג עם חריצים רדודים.' },
  'il-c-039': { kind:'steering', label:'הגה במבט ממושב הנהג.' },
  'il-c-041': { kind:'sidewall', label:'סדקים נראים על דופן הצמיג.' },
  'il-c-042': { kind:'warning', label:'לוח מחוונים עם נורית כללית ללא סימון מזהה.' },
});

// Original diagrams show only the described setup, never a route or action.
export const supplementalScenes = Object.freeze({
  'il-a-moto-003': {kind:'motorcycle-obstructed',label:'אופנוע מאחורי רכב גבוה. הרכב מסתיר את המשך העיקול.'},
  'il-a-moto-025': {kind:'motorcycle-wet',label:'אופנוע לפני פנייה רחבה בכביש רטוב.'},
  'il-a-moto-016': {kind:'bus-leaving-stop',label:'אוטובוס מתחיל לצאת מתחנה; האופנוע מתקרב מאחור בנתיב הסמוך.'},
  'il-heavy-c-054': {kind:'loaded-truck-curve',label:'משאית עם משטחים כבדים מתקרבת לפנייה.'},
  'il-heavy-c-057': {kind:'truck-obstructed',label:'מהמשאית נראה רכב מסחרי גבוה מלפנים, שמסתיר את הטור שלפניו.'},
  'il-d-pro-011': {kind:'bus-cyclist',label:'אוטובוס מתקרב לפנייה ימינה. רוכבת אופניים נמצאת לצדו.'},
});

export function getTheoryVisual(question) {
  const supplemental = supplementalScenes[question.id];
  if (supplemental) return { supplemental };
  const sign = question.signId ?? signFallback[question.id];
  if (sign && /^[0-9A-Za-z_-]+$/.test(sign)) return { sign };
  const signal = signalScenes[question.id];
  if (signal) return { signal };
  const marking = markingScenes[question.id];
  if (marking) return { marking };
  const junction = junctionScenes[question.id];
  if (junction) return { junction };
  const passing = passingScenes[question.id];
  if (passing) return { passing };
  const turn = turnScenes[question.id];
  if (turn) return { turn };
  const vehicle = vehicleScenes[question.id];
  if (vehicle) return { vehicle };
  const scene = scenes[question.id];
  return scene ? { scene } : null;
}
