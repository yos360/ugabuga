import { DECKS, THEMES, cloneDeck } from './decks.js'
export { DECKS, THEMES, cloneDeck }
export const W=1280,H=720, EMU=9525
export const safeText=(v,max=240)=>Array.from(String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'')).slice(0,max).join('')
const color=v=>/^#[\da-f]{6}$/i.test(v)?v:'#181846'
function lum(hex){const rgb=color(hex).match(/[a-f0-9]{2}/gi).map(n=>parseInt(n,16)/255).map(n=>n<=.03928?n/12.92:((n+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722}
export const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export const makeTheme=(t,changes={})=>{
 const bg=color(changes.bg??t.bg),accent=color(changes.accent??t.accent),accent2=color(changes.accent2??t.accent2)
 const text=contrast(bg,t.text)>=4.5?t.text:contrast(bg,'#FFFFFF')>contrast(bg,'#111827')?'#FFFFFF':'#111827'
 const accentText=contrast(bg,accent)>=4.5?accent:text
 return { ...t,bg,accent,accent2,text,accentText }
}
export function getDeck(lang,id){const list=DECKS[lang]||DECKS.en;const d=cloneDeck(list.find(x=>x.id===id)||list[0]);if(id==='guessing'){for(const s of d.slides){if((lang==='he'?s.kicker.startsWith('תשובה:'):s.kicker.startsWith('ANSWER:'))){s.answer=s.kicker;s.kicker=lang==='he'?'מנחשים לפני שמגלים':'GUESS BEFORE YOU REVEAL'}}}d.slides=d.slides.map((s,i)=>({...s,origin:i}));return d}
const approxChar=c=>/[\u0590-\u05ff]/u.test(c)?.58:/[MW@#%]/.test(c)?.85:/[il.,:;!|' ]/.test(c)?.3:.58
// Fit text to bounded boxes with deterministic line breaks; editable PowerPoint
// paragraphs use these exact lines. Long words are broken at codepoint boundaries.
function wrap(text,maxUnits){
 const lines=[];const units=str=>Array.from(str).reduce((n,c)=>n+approxChar(c),0)
 for(const original of safeText(text).split('\n')){
  let line=''
  for(const word of original.split(/\s+/).filter(Boolean)){
   let part=word
   if(units(line+(line?' ':'')+part)<=maxUnits){line+=(line?' ':'')+part;continue}
   if(line){lines.push(line);line=''}
   for(const ch of Array.from(part)){
    if(line&&units(line+ch)>maxUnits){lines.push(line);line=''}
    line+=ch
   }
  }
  if(line||!original)lines.push(line)
 }
 return lines.length?lines:['']
}
export function fitText(value,{width,height,size,min=16,lineHeight=1.18}){
 const text=safeText(value,240)
 let p=size,lines=[]
 for(;p>=min;p-=1){lines=wrap(text,width/p);if(lines.length*p*lineHeight<=height)break}
 if(p<min){const compact=text.replace(/\s+/g,' ').trim();p=size;for(;p>=8;p-=1){lines=wrap(compact,width/p);if(lines.length*p*lineHeight<=height)break}}
 return {lines,size:Math.max(8,p),lineHeight}
}
const rect=(x,y,w,h,fill,name='Rectangle')=>({kind:'rect',x,y,w,h,fill,name})
const ellipse=(x,y,w,h,fill,name='Circle')=>({kind:'ellipse',x,y,w,h,fill,name})
const text=(x,y,w,h,value,size,fill,{bold=false,align='left',rtl=false,name='Text',min=16}={})=>({kind:'text',x,y,w,h,fill,bold,align,rtl,name,...fitText(value,{width:w,height:h,size,min})})
function motif(t,x,i){
 const a=t.accent,b=t.accent2,swap=i%2===0?[a,b]:[b,a]
 switch(t.id){
 case 'mint':return [ellipse(x,93,114,114,a,'Mint circle'),rect(x+26,235,64,64,b,'Mint square'),ellipse(x+5,323,34,34,b,'Mint dot'),rect(x+68,383,36,36,a,'Mint mini square'),ellipse(x+12,473,80,80,a,'Mint large dot')]
 case 'candy':return [rect(x,96,114,32,a,'Candy bar'),rect(x+19,160,95,32,b,'Candy bar'),ellipse(x+12,246,88,88,b,'Candy bubble'),rect(x,373,114,32,a,'Candy bar'),rect(x+20,435,94,32,b,'Candy bar'),ellipse(x+32,520,50,50,a,'Candy dot')]
 case 'cosmic':return [ellipse(x+2,93,106,106,b,'Planet'),ellipse(x+29,120,52,52,t.bg,'Planet ring center'),ellipse(x+74,230,36,36,a,'Moon'),ellipse(x+4,298,70,70,a,'Planet'),ellipse(x+72,394,34,34,b,'Moon'),ellipse(x+12,481,86,86,b,'Planet')]
 case 'sunset':return [ellipse(x+4,93,106,106,a,'Sun'),rect(x,207,114,12,b,'Horizon'),rect(x+16,281,82,22,a,'Sunset stripe'),rect(x+2,338,108,22,b,'Sunset stripe'),rect(x+24,405,66,22,a,'Sunset stripe'),ellipse(x+32,510,50,50,b,'Low sun')]
 case 'check':return Array.from({length:8},(_,j)=>rect(x+(j%2)*52,97+Math.floor(j/2)*115,46,46,(j+Math.floor(j/2))%2?a:b,'Checker tile'))
 default:return [ellipse(x,93,114,114,swap[0],'Confetti circle'),rect(x+25,235,64,64,swap[1],'Confetti square'),ellipse(x+7,323,34,34,swap[1],'Confetti dot'),rect(x+68,383,36,36,swap[0],'Confetti mini square'),ellipse(x+12,473,80,80,swap[0],'Confetti large dot')]
 }
}
export function slideShapes({slide,index,total,theme,lang='en',host='',group='',reveal=false}){
 const t=makeTheme(theme),rtl=lang==='he',align=rtl?'right':'left',cover=index===0,closing=index===total-1
 const decorX=rtl?48:1112,bodyX=rtl?170:86,titleX=rtl?170:86
 const bodyText=reveal&&slide.answer?slide.answer:slide.body
 const objects=[
  rect(0,0,W,H,t.bg,'Background'),
  rect(rtl?1246:0,0,34,H,t.accent,'Accent stripe'),
  rect(52,46,1176,2,t.accent,'Top rule'),
  ...motif(t,decorX,index),
  rect(52,646,1176,2,t.accent,'Bottom rule'),
  text(titleX,86,1012,50,slide.kicker,25,t.accentText,{bold:true,align,rtl,name:'Section label',min:16}),
  text(titleX,154,1012,cover?231:190,slide.title,cover?76:66,t.text,{bold:true,align,rtl,name:'Slide title',min:22}),
  text(bodyX,cover?390:350,1012,230,bodyText,cover?39:43,t.text,{align,rtl,name:reveal?'Revealed answer':'Slide prompt',min:19}),
  text(rtl?674:62,666,rtl?536:610,44,safeText(host,80)||safeText(group,80),19,t.accentText,{bold:true,align:rtl?'right':'left',rtl,name:'Personal footer',min:13}),
  text(rtl?62:674,666,rtl?610:536,44,rtl?`${index+1} מתוך ${total}`:`${String(index+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}`,19,t.text,{bold:true,align:rtl?'left':'right',rtl,name:'Slide number',min:13}),
 ]
 if(closing)objects.push(rect(rtl?152:102,590,80,8,t.accent2,'Celebration accent'))
 return objects
}
export function exportSlides(deck){
 return deck.slides.flatMap((s,i)=>s.answer?[{...s,answer:undefined,source:i},{...s,title:s.answer,body:'',kicker:'',answer:undefined,source:i}]:[{...s,source:i}])
}
const xml=v=>safeText(v,10000).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')
const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const nsA='http://schemas.openxmlformats.org/drawingml/2006/main',nsP='http://schemas.openxmlformats.org/presentationml/2006/main',nsR='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const relRoot='http://schemas.openxmlformats.org/package/2006/relationships'
const pNs=`xmlns:a="${nsA}" xmlns:r="${nsR}" xmlns:p="${nsP}"`
const toEmu=v=>Math.round(v*EMU)
const srgb=v=>color(v).slice(1).toUpperCase()
const spTreeStart='<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name="Group"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
const lineNo='<a:ln><a:noFill/></a:ln>'
function pptShape(o,id,lang){
 const xfrm=`<a:xfrm><a:off x="${toEmu(o.x)}" y="${toEmu(o.y)}"/><a:ext cx="${toEmu(o.w)}" cy="${toEmu(o.h)}"/></a:xfrm>`
 const nv=`<p:nvSpPr><p:cNvPr id="${id}" name="${xml(o.name)}"/><p:cNvSpPr${o.kind==='text'?' txBox="1"':''}/><p:nvPr/></p:nvSpPr>`
 if(o.kind!=='text')return `<p:sp>${nv}<p:spPr>${xfrm}<a:prstGeom prst="${o.kind==='ellipse'?'ellipse':'rect'}"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${srgb(o.fill)}"/></a:solidFill>${lineNo}</p:spPr></p:sp>`
 const a=o.align==='right'?'r':o.align==='center'?'ctr':'l'
 const langCode=lang==='he'?'he-IL':'en-US'
 // SVG units are pixels; OOXML run sizes in hundredths of a point at 96dpi.
 const pts=Math.round(o.size*75), spacing= Math.round(o.size*o.lineHeight*75)
 const props=`lang="${langCode}" sz="${pts}" b="${o.bold?1:0}"`
 const run=`<a:rPr ${props}><a:solidFill><a:srgbClr val="${srgb(o.fill)}"/></a:solidFill><a:latin typeface="Arial"/><a:ea typeface="Arial"/><a:cs typeface="Arial"/></a:rPr>`
 const paras=o.lines.map(l=>`<a:p><a:pPr algn="${a}" rtl="${o.rtl?1:0}"><a:lnSpc><a:spcPts val="${spacing}"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="0"/></a:spcAft></a:pPr><a:r>${run}<a:t xml:space="preserve">${xml(l)}</a:t></a:r><a:endParaRPr ${props}/></a:p>`).join('')
 return `<p:sp>${nv}<p:spPr>${xfrm}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/>${lineNo}</p:spPr><p:txBody><a:bodyPr wrap="none" lIns="0" rIns="0" tIns="0" bIns="0" anchor="t"/><a:lstStyle/>${paras}</p:txBody></p:sp>`
}
const relationship=(id,type,target)=>`<Relationship Id="${id}" Type="${nsR}/${type}" Target="${target}"/>`
const rels=rows=>X+`<Relationships xmlns="${relRoot}">${rows.join('')}</Relationships>`
function slideXML(shapes,lang){return X+`<p:sld ${pNs}><p:cSld>${spTreeStart}${shapes.map((o,i)=>pptShape(o,i+2,lang)).join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`}
const colorMap='<p:clrMap accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" bg1="lt1" bg2="lt2" folHlink="folHlink" hlink="hlink" tx1="dk1" tx2="dk2"/>'
const themeXML=()=>{const colors={dk1:'101828',lt1:'FFFFFF',dk2:'243447',lt2:'F5F7FA',accent1:'FFD05B',accent2:'F68AA4',accent3:'7CE5E1',accent4:'4433CC',accent5:'ED7845',accent6:'4B826B',hlink:'0563C1',folHlink:'954F72'}
 const c=Object.entries(colors).map(([k,v])=>`<a:${k}><a:srgbClr val="${v}"/></a:${k}>`).join('')
 const font='<a:latin typeface="Arial"/><a:ea typeface="Arial"/><a:cs typeface="Arial"/>'
 const fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
 const ln='<a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>'
 return X+`<a:theme xmlns:a="${nsA}" name="Party slides"><a:themeElements><a:clrScheme name="Party">${c}</a:clrScheme><a:fontScheme name="Arial"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme><a:fmtScheme name="Party"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${ln.repeat(3)}</a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`}
export function buildPptxFiles({deck,theme,lang='en',host='',group=''}){
 const slides=exportSlides(deck),files={}
 if(!slides.length||slides.length>40)throw new Error('Invalid slides')
 const over=[['/ppt/presentation.xml','presentation.main'],['/ppt/slideMasters/slideMaster1.xml','slideMaster'],['/ppt/slideLayouts/slideLayout1.xml','slideLayout'],['/ppt/theme/theme1.xml','theme'],...slides.map((s,i)=>[`/ppt/slides/slide${i+1}.xml`,'slide'])]
 files['[Content_Types].xml']=X+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${over.map(([part,type])=>`<Override PartName="${part}" ContentType="application/vnd.openxmlformats-officedocument.${type==='theme'?'theme+xml':'presentationml.'+type+'+xml'}"/>`).join('')}</Types>`
 files['_rels/.rels']=rels([relationship('rId1','officeDocument','ppt/presentation.xml')])
 const refs=slides.map((_,i)=>`<p:sldId id="${256+i}" r:id="rId${i+2}"/>`).join('')
 files['ppt/presentation.xml']=X+`<p:presentation ${pNs}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${refs}</p:sldIdLst><p:sldSz cx="${W*EMU}" cy="${H*EMU}" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:defPPr/></p:defaultTextStyle></p:presentation>`
 files['ppt/_rels/presentation.xml.rels']=rels([relationship('rId1','slideMaster','slideMasters/slideMaster1.xml'),...slides.map((s,i)=>relationship(`rId${i+2}`,'slide',`slides/slide${i+1}.xml`))])
 files['ppt/slideMasters/slideMaster1.xml']=X+`<p:sldMaster ${pNs}><p:cSld name="Party"><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>${spTreeStart}</p:spTree></p:cSld>${colorMap}<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>`
 files['ppt/slideMasters/_rels/slideMaster1.xml.rels']=rels([relationship('rId1','slideLayout','../slideLayouts/slideLayout1.xml'),relationship('rId2','theme','../theme/theme1.xml')])
 files['ppt/slideLayouts/slideLayout1.xml']=X+`<p:sldLayout ${pNs} type="blank" preserve="1"><p:cSld name="Blank">${spTreeStart}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`
 files['ppt/slideLayouts/_rels/slideLayout1.xml.rels']=rels([relationship('rId1','slideMaster','../slideMasters/slideMaster1.xml')])
 files['ppt/theme/theme1.xml']=themeXML()
 slides.forEach((slide,i)=>{files[`ppt/slides/slide${i+1}.xml`]=slideXML(slideShapes({slide,index:i,total:slides.length,theme,lang,host,group}),lang);files[`ppt/slides/_rels/slide${i+1}.xml.rels`]=rels([relationship('rId1','slideLayout','../slideLayouts/slideLayout1.xml')])})
 return files
}
// Stored ZIP (no external dependencies or network, valid OOXML package).
const enc=new TextEncoder()
const table=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0})
export const crc32=bytes=>{let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
const ints=(...fields)=>{const b=new Uint8Array(fields.reduce((n,[size])=>n+size,0)),d=new DataView(b.buffer);let i=0;for(const [size,value] of fields){if(size===2)d.setUint16(i,value,true);else d.setUint32(i,value,true);i+=size}return b}
export function zipStore(files){const chunks=[],cent=[];let offset=0,centralBytes=0;const entries=Object.entries(files)
 for(const [name,data] of entries){const n=enc.encode(name),bytes=typeof data==='string'?enc.encode(data):data,crc=crc32(bytes)
 const local=ints([4,0x04034b50],[2,20],[2,0x800],[2,0],[2,0],[2,0x21],[4,crc],[4,bytes.length],[4,bytes.length],[2,n.length],[2,0])
 const center=ints([4,0x02014b50],[2,20],[2,20],[2,0x800],[2,0],[2,0],[2,0x21],[4,crc],[4,bytes.length],[4,bytes.length],[2,n.length],[2,0],[2,0],[2,0],[2,0],[4,0],[4,offset])
 chunks.push(local,n,bytes);cent.push(center,n);offset+=local.length+n.length+bytes.length;centralBytes+=center.length+n.length
 }
 const end=ints([4,0x06054b50],[2,0],[2,0],[2,entries.length],[2,entries.length],[4,centralBytes],[4,offset],[2,0])
 const out=new Uint8Array(offset+centralBytes+end.length);let pos=0
 for(const b of [...chunks,...cent,end]){out.set(b,pos);pos+=b.length}return out
}
export const makePptx=opts=>zipStore(buildPptxFiles(opts))
export const downloadName=title=>(safeText(title,80).replace(/[<>:"/\\|?*]/g,' ').trim()||'party-slides')+'.pptx'
