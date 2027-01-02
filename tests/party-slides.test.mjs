import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DECKS,THEMES,getDeck,makeTheme,fitText,slideShapes,exportSlides,buildPptxFiles,makePptx,crc32,contrast,safeText,downloadName,W,H } from '../src/party-slides/core.js'
test('ten complete, distinct, independently localized decks in both languages',()=>{
 for(const l of ['en','he']){const decks=DECKS[l];assert.equal(decks.length,10);assert.equal(new Set(decks.map(d=>d.id)).size,10);for(const d of decks){assert.equal(d.slides.length,7);assert.equal(new Set(d.slides.map(s=>s.title)).size,7);for(const s of d.slides)assert.ok(s.title&&s.body&&s.kicker);assert.match(d.title,l==='he'?/[\u0590-\u05ff]/:/[A-Za-z]/)}}
 assert.deepEqual(DECKS.en.map(d=>d.id),DECKS.he.map(d=>d.id))
})
test('six design themes, custom contrast and all slide geometry fit widescreen',()=>{
 assert.equal(THEMES.length,6)
 for(const l of ['en','he']) for(const d of DECKS[l]) for(const t of THEMES) {
  const deck=getDeck(l,d.id),theme=makeTheme(t);assert.ok(contrast(theme.bg,theme.text)>=4.5)
  for(const [i,s] of deck.slides.entries()){const shapes=slideShapes({slide:s,index:i,total:7,theme,lang:l,host:'A & B'});assert.ok(shapes.length>=12);for(const x of shapes){assert.ok(x.x>=0&&x.y>=0&&x.x+x.w<=W&&x.y+x.h<=H,JSON.stringify(x));if(x.kind==='text')assert.ok(x.lines.length*x.size*x.lineHeight<=x.h+1)}}
 }
 assert.ok(contrast('#eeeeee',makeTheme(THEMES[0],{bg:'#eeeeee'}).text)>=4.5)
 const fit=fitText('x\n'.repeat(120),{width:1012,height:230,size:43,min:19});assert.ok(fit.lines.length*fit.size*fit.lineHeight<=230)
})
test('guessing answers hidden independently and exported as reveal slides',()=>{
 for(const l of ['en','he']){const d=getDeck(l,'guessing');assert.equal(d.slides.filter(s=>s.answer).length,5);assert.equal(exportSlides(d).length,12);const slides=exportSlides(d);assert.equal(slides[1].title,d.slides[1].title);assert.equal(slides[2].title,d.slides[1].answer);assert.notEqual(slides[1].kicker,d.slides[1].answer)}
})
function zipEntries(bytes){const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),out=new Map();let p=0;while(d.getUint32(p,true)===0x04034b50){const crc=d.getUint32(p+14,true),size=d.getUint32(p+18,true),nn=d.getUint16(p+26,true),extra=d.getUint16(p+28,true),name=new TextDecoder().decode(bytes.slice(p+30,p+30+nn)),start=p+30+nn+extra,body=bytes.slice(start,start+size);assert.equal(crc32(body),crc);out.set(name,new TextDecoder().decode(body));p=start+size}assert.equal(d.getUint32(p,true),0x02014b50);assert.equal(d.getUint32(bytes.length-22,true),0x06054b50);assert.equal(d.getUint16(bytes.length-12,true),out.size);return out}
test('native PPTX packages, relationships, editable text with correct RTL and escaped input',()=>{
 for(const l of ['en','he'])for(const d of DECKS[l]){const deck=getDeck(l,d.id);deck.slides[0].title='A & <B> "C"';const opts={deck,theme:THEMES[2],lang:l,host:'John <3 & friends'},f=buildPptxFiles(opts),zip=zipEntries(makePptx(opts));assert.equal(zip.size,Object.keys(f).length);assert.equal(zip.get('ppt/presentation.xml'),f['ppt/presentation.xml']);assert.match(zip.get('ppt/presentation.xml'),/cx="12192000" cy="6858000"/);const s=zip.get('ppt/slides/slide1.xml');assert.match(s,/A &amp; &lt;B&gt; &quot;C&quot;/);assert.match(s,/John &lt;3 &amp; friends/);assert.match(s,/<p:sp>/);assert.match(s,/<a:t /);assert.ok(!s.includes('<p:pic>'));assert.match(s,l==='he'?/rtl="1"/:/rtl="0"/);assert.ok(zip.has('ppt/slideMasters/slideMaster1.xml'));assert.ok(zip.has('ppt/theme/theme1.xml'))}
 assert.equal(downloadName('a/b:c'),'a b c.pptx');assert.equal(safeText('a\0b',5),'ab')
})
