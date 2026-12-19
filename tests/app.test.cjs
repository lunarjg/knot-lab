const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('dist/index.html','utf8');
function boot(saved,narrow=true,Worker,preferences,storage,MessageChannel){
 const resizers=[],arcs=[],paths=[],texts=[],fills=[],strokes=[],paints=[],all=[],ids=new Map(),listeners={},rafs=[],timers=new Map(),store=new Map(saved?[[JSON.parse(saved).format==='knot-lab-workspace'?'knot-lab:workspace':'knot-lab:autosave',saved]]:[]);let tid=0,clock=1000;
 if(preferences !== undefined)store.set('knot-lab:preferences',preferences);
 class El{
  constructor(tag='div',attrs={}){this.tagName=tag.toUpperCase();this.attrs=attrs;this.id=attrs.id||'';this.dataset={};Object.entries(attrs).forEach(([k,v])=>{if(k.startsWith('data-'))this.dataset[k.slice(5)]=v;});this.checked='checked'in attrs;this.hidden='hidden'in attrs;this.value=attrs.value||'';this.style={setProperty(k,v){this[k]=v}};this.textContent='';this.children=[];this.events={};const classes=new Set((attrs.class||'').split(' '));this.classList={add:c=>classes.add(c),remove:c=>classes.delete(c),toggle:(c,v)=>v?classes.add(c):classes.delete(c),contains:c=>classes.has(c)};}
  addEventListener(k,f){(this.events[k]??=[]).push(f)}
  setAttribute(k,v){this.attrs[k]=String(v)} removeAttribute(k){delete this.attrs[k]} getAttribute(k){return this.attrs[k]}
  querySelector(q){return this.children.find(x=>x.classList.contains(q.slice(1)))||new El()}
  getBoundingClientRect(){if(this.id==='dock')return {left:0,top:12,width:400,height:ids.get('toolopts').hidden?54:116};return {left:0,top:0,width:this.id==='inspector'?parseFloat(doc.documentElement.style['--panel-width']||'400'):(narrow?768:1400),height:900}}
  getContext(){return new Proxy({beginPath:()=>paths.push([]),moveTo:(x,y)=>paths.at(-1).push({x,y,move:true}),lineTo:(x,y)=>paths.at(-1).push({x,y,move:false}),arc:(...a)=>{assert(a.every(Number.isFinite));arcs.push(a)},measureText:t=>({width:t.length*8}),fillText:function(txt,x,y){assert(Number.isFinite(x)&&Number.isFinite(y));texts.push(String(txt))},fill:function(){fills.push({style:this.fillStyle,alpha:this.globalAlpha});paints.push({type:'fill'})},stroke:function(){strokes.push(this.strokeStyle);paints.push({type:'stroke',path:paths.at(-1)})}},{get:(t,k)=>t[k]||((...a)=>{for(const x of a)if(typeof x==='number')assert(Number.isFinite(x),'Non-finite canvas '+k);}),set:(t,k,v)=>{t[k]=v;return true}})}
  focus(){doc.activeElement=this} blur(){if(doc.activeElement===this)doc.activeElement=doc.body} scrollIntoView(){} appendChild(x){this.children.push(x)} replaceChildren(...xs){this.children=xs} remove(){} select(){} setPointerCapture(){} releasePointerCapture(){} contains(e){return e===this} click(){if(this.onclick)this.onclick({target:this});}
 }
 for(const match of html.matchAll(/<([a-z]+)\b([^>]*)>/g)){const attrs={};for(const a of match[2].matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]||'';const el=new El(match[1],attrs);all.push(el);if(el.id)ids.set(el.id,el);}
 const doc={body:new El('body'),documentElement:new El('html'),activeElement:null,visibilityState:'visible',getElementById:id=>ids.get(id)||null,createElement:t=>new El(t),querySelectorAll:q=>all.filter(e=>q==='[data-tool]'?e.dataset.tool:q==='.views button'?e.dataset.view:q==='#lassoModes button'?e.dataset.lasso:q==='#lassoShapes button'?e.dataset.shape:q==='#eraseModes button'?e.dataset.erase:false),addEventListener:(k,f)=>(listeners[k]??=[]).push(f)};
 const context={console,Worker,document:doc,navigator:{},location:{protocol:'https:'},performance:{now:()=>clock},MessageChannel,AbortController,File,Blob,URL,ResizeObserver:class{constructor(f){resizers.push(f)}observe(){}},getComputedStyle:()=>({getPropertyValue:n=>n==='--sans'?'sans-serif':n}),localStorage:storage||{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},requestAnimationFrame:f=>{rafs.push(f);return rafs.length},cancelAnimationFrame:()=>{},setTimeout:(f,ms)=>{timers.set(++tid,{f,ms});return tid},clearTimeout:id=>timers.delete(id),addEventListener:(k,f)=>(listeners[k]??=[]).push(f),matchMedia:q=>({matches:q.includes('max-width')&&narrow,addEventListener(){}}),confirm:()=>true,innerWidth:narrow?768:1400,devicePixelRatio:2};context.window=context;context.globalThis=context;
 vm.createContext(context);vm.runInContext(fs.readFileSync('dist/pd-import.js','utf8'),context);
 for(const match of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)){if(match[1]==='./pd-import.js')continue;vm.runInContext(match[1]?fs.readFileSync('dist/'+match[1].replace('./',''),'utf8'):match[2],context);}
 // Virtual display time advances between frames, not with CI CPU speed.
 function step(){const f=rafs.shift();if(f){clock+=1000/60;f(clock);}}
 function flush(){let n=0;while(rafs.length&&n++<200)step();assert(n<200,'Animation did not stop');}
 flush();return {ctx:context,doc,ids,resize:()=>resizers.forEach(f=>f()),store,timers,arcs,paths,texts,fills,strokes,paints,flush,step,advance:ms=>{clock+=ms;},fire:(el,name,event)=>{for(const f of el.events[name]||[])f(event)},
  key:(type,props)=>{for(const f of listeners[type]||[])f({target:doc.body,preventDefault(){},stopPropagation(){},...props})}};
}
const t=boot(),lab=t.ctx.knotLab,pd='[[1,4,2,5],[3,6,4,1],[5,2,6,3]]';
assert.equal(lab.analysis.c,0);assert(t.ids.get('inspector').inert);
t.ids.get('pdOpen').click();assert(!t.ids.get('inspector').inert);assert.equal(t.doc.activeElement,t.ids.get('pdInput'));
t.ids.get('pdInput').value=pd;t.ids.get('pdImport').click();assert.equal(lab.analysis.c,3);assert(t.ids.get('pdError').hidden);assert(t.ids.get('inspector').inert);
const stateJSON=()=>{const {savedAt,...s}=lab.serialize();return JSON.stringify(s);};const before=stateJSON();
t.ids.get('pdInput').value='[[1,2,1,2]]';t.ids.get('pdImport').click();assert(!t.ids.get('pdError').hidden);assert.equal(stateJSON(),before);
const saved=JSON.stringify(lab.serialize()),restored=lab.deserialize(JSON.parse(saved));assert.equal(restored.crossings.length,3);
t.ids.get('undo').click();assert.equal(lab.analysis.c,0);t.ids.get('redo').click();assert.equal(lab.analysis.c,3);
for(const name of ['mirrorBtn','clearBtn']){t.ids.get(name).click();t.ids.get('undo').click();assert.equal(lab.analysis.c,3);}
for(const button of t.doc.querySelectorAll('.views button'))button.click();
for(const {f,ms} of t.timers.values())if(ms===700)f();assert(t.store.has('knot-lab:workspace'));
const reload=boot(t.store.get('knot-lab:workspace'),false);assert.equal(reload.ctx.knotLab.analysis.c,3);assert.equal(reload.ctx.knotLab.analysis.writhe,lab.analysis.writhe);
assert(!reload.ids.get('inspector').inert);
// Imported geometry must still support the original crossing switch tool.
const flip=t.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='flip');flip.click();
const cr=lab.state.crossings[0],old=cr.over,e={pointerType:'mouse',pointerId:1,clientX:cr.x*lab.view.s+lab.view.ox,clientY:cr.y*lab.view.s+lab.view.oy,button:0,preventDefault(){}};
t.fire(t.ids.get('cv'),'pointerdown',e);t.fire(t.ids.get('cv'),'pointerup',e);assert.equal(cr.over,1-old);t.ids.get('undo').click();
console.log('App initialization, PD UI, error isolation, undo/redo, mirror/clear, all state views, autosave/reload, panel and crossing flip: PASS');

// The alternating decomposition has its own state view and inspector section.
// An alternating diagram is a single vertex with no edges; flipping one crossing
// of the trefoil turns it into the doubled 2-cycle of Turaev genus one.
{
 const p=boot(),api=p.ctx.knotLab;api.importPD(pd);
 const ad=p.doc.querySelectorAll('.views button').find(b=>b.dataset.view==='AD');
 assert(ad,'Alternating decomposition view button');
 ad.click();assert.equal(ad.getAttribute('aria-pressed'),'true');
 assert.equal(p.ids.get('adEdges').textContent,0);
 assert.equal(p.ids.get('adGraph').textContent,'1 vertex, 0 edges');
 assert.equal(p.ids.get('adGenus').textContent,'0');
 const flip=p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='flip');flip.click();
 const cr=api.state.crossings[0];
 const e={pointerType:'mouse',pointerId:1,clientX:cr.x*api.view.s+api.view.ox,clientY:cr.y*api.view.s+api.view.oy,button:0,preventDefault(){}};
 p.fire(p.ids.get('cv'),'pointerdown',e);p.fire(p.ids.get('cv'),'pointerup',e);
 assert.equal(api.analysis.gT,1);
 assert.equal(p.ids.get('adEdges').textContent,4);
 assert.equal(p.ids.get('adCurves').textContent,2);
 assert.equal(p.ids.get('adRegions').textContent,2);
 assert.equal(p.ids.get('adGraph').textContent,'2 vertices, 4 edges');
 assert.equal(p.ids.get('adGenus').textContent,'1');
 // Drawing the overlay goes through the same canvas guard as every other view.
 p.flush();
 // G is drawn in the inspector too: a disk per vertex and an arc per edge, with
 // the arcs of a parallel class interleaved by sign so each stays countable.
 const figure=p.ids.get('adGraphView');
 assert(!figure.hidden,'The graph figure is shown');
 assert.equal((figure.innerHTML.match(/<circle/g)||[]).length,2);
 assert.equal((figure.innerHTML.match(/<path/g)||[]).length,4);
 const signs=[...figure.innerHTML.matchAll(/stroke="var\(--c([01])\)"/g)].map(m=>m[1]);
 assert.equal(signs.length,4);
 assert.equal(signs.filter(x=>x==='1').length,2,'two overstrand edges');
 assert(signs.every((x,i)=>i===0||x!==signs[i-1]),'the signs alternate across the class');
 p.ids.get('undo').click();
 assert.equal(p.ids.get('adEdges').textContent,0);
 assert.equal((p.ids.get('adGraphView').innerHTML.match(/<path/g)||[]).length,0,'an alternating diagram has no edges to draw');
}
console.log('Alternating decomposition view and inspector section: PASS');

// Wait for the overlay to finish, then inspect a fresh cached render: its
// temporary plain-diagram fallback must not hide a missing-component bug.
{
 const circle=Array.from({length:24},(_,i)=>[900+80*Math.cos(i*Math.PI/12),900+80*Math.sin(i*Math.PI/12)]);
 for(const mixed of [0,1,2]){
  const p=boot(),api=p.ctx.knotLab;
  if(mixed)api.importPD(pd);
  if(mixed===2)api.state.crossings[0].over=1-api.state.crossings[0].over;
  const saved=api.serialize();saved.comps.push(circle);
  api.openTab(api.deserialize(saved),'Crossing-free piece');api.opts.grid=false;api.opts.arrows=false;
  const ad=p.doc.querySelectorAll('.views button').find(x=>x.dataset.view==='AD');ad.click();
  for(let i=0;i<10000;i++){
   p.flush();const jobs=[...p.timers].filter(([,v])=>v.ms===0);if(!jobs.length)break;
   assert(i<9999,'decomposition must finish');for(const [id,v]of jobs){p.timers.delete(id);v.f();}
  }
  p.paths.length=0;p.strokes.length=0;p.paints.length=0;ad.click();
  const circleStroke=p.paints.findIndex(x=>x.type==='stroke'&&x.path.length>20&&x.path.every(q=>q.x>=819&&q.y>=819));
  assert(circleStroke>=0,'The cached decomposition must still draw the crossing-free circle');
  assert(circleStroke>p.paints.findLastIndex(x=>x.type==='fill'),'Region shading must not paint out the crossing-free piece');
  if(mixed<2)assert.equal(p.ids.get('adGraph').textContent,mixed?'2 vertices, 0 edges':'1 vertex, 0 edges');
  else assert(p.paints.some(x=>x.type==='fill'),'Exercise a nonalternating region with opaque shading too');
  assert.equal(api.analysis.mu,mixed?2:1);
 }
}
console.log('Crossing-free components remain visible and count as isolated decomposition vertices: PASS');

// Auto-relax has to finish in the decomposition view too. Relaxing the curves
// against the whole diagram costs a moment, and doing it on every frame of the
// run turned a second into half a minute, which reads as a hang; anything thrown
// while stepping now ends the run rather than breaking the chain of frames.
{
 const p=boot(),api=p.ctx.knotLab;api.importPD(pd);
 p.doc.querySelectorAll('.views button').find(b=>b.dataset.view==='AD').click();
 p.flush();
 const runs=api.__decompRuns;
 p.ids.get('smoothBtn').click();
 assert.equal(p.ids.get('smoothBtn').textContent,'Stop relaxing');
 p.flush();
 assert.equal(p.ids.get('smoothBtn').textContent,'Auto-relax','Auto-relax must stop on its own');
 // The run takes 25 frames. Relaxing the curves once per frame is what made it
 // look hung, so the overlay may be rebuilt once at the end and no more.
 assert(api.__decompRuns - runs <= 1,
  `The decomposition was rebuilt ${api.__decompRuns - runs} times during one auto-relax run`);
 p.ids.get('undo').click();
}
console.log('Auto-relax finishes in the alternating decomposition view: PASS');

// The signs on the overlay are an annotation on the edges of G, not the edges
// themselves, so they switch off on their own: the bar stays, drawn neutral,
// and the + and - go. The shading has a strength, down to none at all. The
// marked points need no dot of their own, since the two ends of a bar are
// exactly where they are.
{
 const p=boot(),api=p.ctx.knotLab;api.importPD(pd);
 // Everything pending is run first -- the overlay is worked out off a timer --
 // and only then is the log cleared and one synchronous repaint forced, so what
 // is recorded is one frame of the settled view rather than the fallbacks on the
 // way to it.
 const draw=()=>{
  p.flush();for(const f of p.timers.values())if(f.ms===0)f.f();p.flush();
  p.texts.length=0;p.fills.length=0;p.strokes.length=0;p.arcs.length=0;
  p.ids.get('grid').onchange({target:{checked:true}});
 };
 // An alternating diagram has no decomposition curves, so its one region is the
 // whole picture and nothing bounds it. Shading is opaque, so filling that
 // region would paint the diagram out and leave a blank canvas.
 p.doc.querySelectorAll('.views button').find(b=>b.dataset.view==='AD').click();
 p.flush();draw();
 assert.equal(p.ids.get('adCurves').textContent,'0','the trefoil as imported is alternating');
 assert.equal(p.ids.get('adFill').checked,true,'with the shading on');
 assert.equal(p.fills.length,0,'an alternating diagram is not painted out by its own region');
 assert(p.paths.length>0,'and the diagram itself is still drawn');
 p.doc.querySelectorAll('.views button').find(b=>b.dataset.view==='diagram').click();
 // One crossing flipped, so there is something to decompose.
 const flip=p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='flip');flip.click();
 const cr=api.state.crossings[0];
 const at={pointerType:'mouse',pointerId:1,clientX:cr.x*api.view.s+api.view.ox,clientY:cr.y*api.view.s+api.view.oy,button:0,preventDefault(){}};
 p.fire(p.ids.get('cv'),'pointerdown',at);p.fire(p.ids.get('cv'),'pointerup',at);
 p.doc.querySelectorAll('.views button').find(b=>b.dataset.view==='AD').click();
 p.flush();
 const edges=+p.ids.get('adEdges').textContent;
 assert(edges>0,'the flipped trefoil has edges of G to sign');
 const signs=()=>p.texts.filter(t=>t==='+'||t==='\u2212').length;
 const tinted=()=>p.fills.filter(f=>f.style==='--c5'&&f.alpha>0).length;
 // A shaded region is painted opaque paper first, so the tangle under it is
 // gone, and the tint goes over that -- so it reads exactly as it used to.
 const hidden=()=>p.fills.filter(f=>f.style==='--paper'&&f.alpha===1).length;
 // Defaults: signed, shaded, and no dot at a marked point.
 assert.equal(p.ids.get('adSigns').checked,true);
 assert.equal(p.ids.get('adFill').checked,true);
 draw();
 assert.equal(signs(),edges,`one + or - per edge of G, got ${signs()} for ${edges}`);
 assert(tinted()>0,'the alternating regions are shaded');
 assert.equal(hidden(),tinted(),'and painted out under the tint, so the tangle inside does not show');
 assert(p.strokes.includes('--c0')||p.strokes.includes('--c1'),'the edges of G are drawn in their sign colour');
 assert.equal(p.arcs.length,0,'nothing is drawn as a disk on the decomposition overlay');
 // Signs off: the bars stay, in a neutral colour, and the glyphs go.
 p.ids.get('adSigns').onchange({target:{checked:false}});
 draw();
 assert.equal(signs(),0,'the + and - go with the setting');
 assert(p.strokes.includes('--accent'),'the edges of G are still drawn, neutrally');
 assert(!p.strokes.includes('--c0')&&!p.strokes.includes('--c1'),'and not in a sign colour');
 assert(tinted()>0,'the shading is untouched by the signs setting');
 // How much of the diagram a shaded region covers is a strength. Only the
 // paper pass carries it -- that is the one that hides the tangle -- so the
 // colour over it stays the one the region has always had.
 assert.equal(p.ids.get('adSolid').value,'100');
 p.ids.get('adSolid').oninput({target:{value:'40'}});
 assert.equal(p.ids.get('adSolidV').textContent,'40%');
 draw();
 assert.equal(p.fills.filter(f=>f.style==='--paper'&&Math.abs(f.alpha-0.4)<1e-9).length,tinted(),
  'the region is covered as far as the strength says');
 assert.equal(tinted(),p.fills.filter(f=>f.style==='--c5'&&Math.abs(f.alpha-0.22)<1e-9).length,
  'and the tint over it is untouched');
 p.ids.get('adSolid').oninput({target:{value:'100'}});
 draw();
 assert.equal(hidden(),tinted(),'back at full strength the tangle is hidden again');
 // Shading off, signs back on.
 p.ids.get('adFill').onchange({target:{checked:false}});
 p.ids.get('adSigns').onchange({target:{checked:true}});
 draw();
 assert.equal(tinted(),0,'nothing is shaded with the setting off');
 assert.equal(hidden(),0,'and nothing is painted out, so the diagram shows');
 assert.equal(signs(),edges,'the signs come back');
}
console.log('Overlay signs and region shading switch off on their own, the shading has a strength, a shaded region hides its tangle, an alternating diagram is not painted out, and the marked points carry no dot: PASS');

// Import PD, Save and Fit used to sit under the view bar, which on a phone is a
// row of header taken off the drawing. They belong with Open files.
{
 const acts=html.slice(html.indexOf('<div class="fileacts">'),html.indexOf('<div class="bar"'));
 assert(acts&&acts.length<900,'the file actions are one group');
 for(const id of ['openBtn','pdOpen','saveBtn','fit'])
  assert(acts.includes(`id="${id}"`),`${id} sits with Open files, above the view bar`);
 const bar=html.slice(html.indexOf('<div class="bar"'),html.indexOf('<div class="canvaswrap"'));
 assert(!bar.includes('class="iconbtn"'),'and the view bar carries nothing but the views');
 // Five view names do not fit across a phone, so the long ones have a short
 // form. The full name stays on the button for anything reading it aloud.
 for(const [view,brief] of [['A','all-A'],['B','all-B'],['AD','Alt. dec.']]){
  const at=html.indexOf(`data-view="${view}"`),end=html.indexOf('</button>',at);
  const markup=html.slice(at,end);
  assert(markup.includes(`<span class="brief">${brief}</span>`),`the ${view} view has a short name`);
  assert(/aria-label="[^"]+"/.test(markup),`and keeps its full name for a reader`);
 }
}
console.log('Import PD, Save and Fit share the row with Open files, and the view names have a short form: PASS');

// Full screen is the app's own chrome going away: the title, the file tabs and
// the view bar, and the inspector with them, leaving the canvas, the toolbar
// floating on it and the arrow that brings the inspector back.
{
 const p=boot(undefined,false),api=p.ctx.knotLab;api.importPD(pd);
 const full=()=>p.doc.body.classList.contains('stage-full');
 const panel=()=>p.doc.body.classList.contains('panel-open');
 assert(!full());assert(panel(),'the inspector starts open on a wide window');
 p.ids.get('fullBtn').onclick();
 assert(full(),'the button turns full screen on');
 assert.equal(p.ids.get('fullBtn').getAttribute('aria-pressed'),'true');
 assert(!panel(),'the inspector goes with the rest of the chrome');
 assert(p.doc.body.classList.contains('panel-hidden'),'so its arrow is there to bring it back');
 // Escape is the way out when nothing else is open to close.
 p.key('keydown',{key:'Escape'});
 assert(!full(),'Escape leaves full screen');
 assert(panel(),'and the inspector comes back as it was');
 // So is the shortcut, and it is a toggle.
 p.key('keydown',{key:'f'});assert(full(),'F turns it on');
 p.key('keydown',{key:'f'});assert(!full(),'and off again');
 assert.equal(p.ids.get('fullBtn').getAttribute('aria-pressed'),'false');
 // A diagram left closed stays closed on the way out.
 p.ids.get('panelToggle').onclick();
 assert(!panel(),'the inspector is closed by hand');
 p.ids.get('fullBtn').onclick();p.ids.get('fullBtn').onclick();
 assert(!full()&&!panel(),'and full screen does not open it on the way out');
 // The toolbar is the one thing that has to survive, or there is no way back.
 assert(p.ids.get('fullBtn'),'the way out is on the toolbar itself');
 assert(html.indexOf('id="fullBtn"')>html.indexOf('<div class="toolbar"'));
 assert(html.indexOf('id="fullBtn"')<html.indexOf('<div class="toolopts"'));
}
console.log('Full screen hides the header, the tabs, the view bar and the inspector, and the toolbar keeps the way out: PASS');

// A property that holds, one that does not, and a note are three different
// things in the inspector, so the note must not read as a property that failed.
{
 const p=boot(),api=p.ctx.knotLab;api.importPD('[[1,5,2,4],[3,1,4,6],[5,3,6,2]]');
 const s=api.serialize();s.open=[[[10,10],[60,40]]];api.openTab(api.deserialize(s),'with open');p.flush();
 const html=p.ids.get('flags').innerHTML;
 assert(html.includes('<span role="listitem" class="flag on">Alternating diagram</span>'),html);
 // a screen reader hears them as a list with a count, not as run-on text
 assert.equal(p.ids.get('flags').attrs.role,'list');assert.equal(p.ids.get('adFlags').attrs.role,'list');
 assert.equal(html.match(/<span /g).length,html.match(/<span role="listitem" /g).length,html);
 assert(/<span role="listitem" class="flag note">Open curves excluded from calculations: 1<\/span>/.test(html),html);
 assert(!/class="flag (on )?(false|true)/.test(html),'no stray boolean in the class list');
 // A property that fails keeps the plain class, with neither the on nor the note look.
 api.openTab(vm.runInContext('KC.fromCurves3D(KC.braidCurves([1,2,1,2]),440)',p.ctx),'mixed');p.flush();
 const mixed=p.ids.get('flags').innerHTML;
 assert(mixed.includes('<span role="listitem" class="flag">Non-alternating diagram</span>'),mixed);
}
console.log('Diagram flags tell a property that holds from a note: PASS');

// The "+" tab lives inside the scrollable tab strip itself, immediately
// after the last tab, not as a fixed button outside it — so it always
// stays right after the last tab and scrolls together with them.
{
 const p=boot(),api=p.ctx.knotLab,strip=p.ids.get('documentTabs'),plus=p.ids.get('newTab');
 const last=()=>strip.children[strip.children.length-1];
 assert.equal(last(),plus,'The + tab must be the last child of the tab strip');
 api.openTab();api.openTab();
 assert.equal(last(),plus,'The + tab must stay last after opening more tabs');
 assert.equal(strip.children.filter(c=>c!==plus).length,3);
 plus.click();assert.equal(api.tabs.length,4);
 assert.equal(last(),plus,'The + tab must stay last after clicking it to open a tab');
}
console.log('The + tab stays as the last item in the scrollable tab strip: PASS');

// Tap the active title to rename in place. Selecting another tab remains one
// tap; renaming changes neither the diagram nor its undo/redo history.
{
 const p=boot(),api=p.ctx.knotLab;api.importPD(pd);const id=api.activeTabId;
 const diagram=JSON.stringify(api.serialize().comps),original=api.tabs[0].title;
 const item=()=>p.ids.get('documentTabs').children.find(i=>i.children[0].getAttribute('aria-selected')==='true'||i.children[0].tagName==='INPUT');
 const key=(field,name,composing=false)=>p.fire(field,'keydown',{key:name,isComposing:composing,preventDefault(){},stopPropagation(){}});
 item().children[0].click();let field=item().children[0];assert.equal(field.tagName,'INPUT');assert.equal(field.value,original);
 field.value='  My trefoil  ';key(field,'Enter',true);assert.equal(api.tabs[0].title,original,'IME Enter must not prematurely commit');key(field,'Enter');
 assert.equal(api.tabs[0].title,'My trefoil');assert.equal(p.ids.get('fileName').value,'My trefoil');assert.equal(JSON.stringify(api.serialize().comps),diagram);
 item().children[0].click();field=item().children[0];field.value='Canceled';key(field,'Escape');assert.equal(api.tabs[0].title,'My trefoil');
 item().children[0].click();field=item().children[0];field.value='   ';p.fire(field,'blur',{});assert.equal(api.tabs[0].title,'My trefoil');
 p.fire(item().children[0],'keydown',{key:'F2',preventDefault(){},stopPropagation(){}});field=item().children[0];field.value='Renamed <knot>';p.fire(field,'blur',{});assert.equal(api.tabs[0].title,'Renamed <knot>');
 assert.equal(item().children[1].getAttribute('aria-label'),'Close tab Renamed <knot>');
 const second=api.openTab();p.ids.get('documentTabs').children[0].children[0].click();assert.equal(api.activeTabId,id);assert.equal(item().children[0].tagName,'BUTTON');
 item().children[0].click();field=item().children[0];field.value='Saved on switch';api.activateTab(second);assert.equal(api.tabs[0].title,'Saved on switch');
 api.activateTab(id);assert.equal(p.ids.get('fileName').value,'Saved on switch');
 for(const {f,ms} of p.timers.values())if(ms===700)f();const restored=boot(p.store.get('knot-lab:workspace'));assert.equal(restored.ctx.knotLab.tabs[0].title,'Saved on switch');
 p.ids.get('undo').click();assert.equal(api.analysis.c,0);assert.equal(api.tabs[0].title,'Saved on switch');p.ids.get('redo').click();assert.equal(api.analysis.c,3);
}
console.log('Tab title rename: tap/F2, Enter/blur, cancel, IME, switching, autosave and independent diagram history: PASS');

// Resize and hide gestures use the same handlers for finger, Pencil and mouse.
for (const pointerType of ['touch','pen','mouse']) {
 const p=boot(),h=p.ids.get('panelResize'),toggle=p.ids.get('panelToggle');
 toggle.click();assert(!p.ids.get('inspector').inert);
 const ev=(x)=>({button:0,pointerId:22,pointerType,clientX:x,preventDefault(){},stopPropagation(){}});
 p.fire(h,'pointerdown',ev(400));p.fire(h,'pointermove',ev(300));p.fire(h,'pointerup',ev(300));
 assert.equal(h.getAttribute('aria-valuenow'),'500');assert.equal(p.store.get('knot-lab:panel-width'),'500');
 p.fire(h,'pointerdown',ev(300));p.fire(h,'pointermove',ev(760));
 assert(p.doc.body.classList.contains('panel-will-hide'));
 p.fire(h,'pointerup',ev(760));assert(p.ids.get('inspector').inert);assert.equal(toggle.getAttribute('aria-expanded'),'false');
 toggle.click();assert.equal(h.getAttribute('aria-valuenow'),'500');assert(!p.ids.get('inspector').inert);
 p.fire(h,'pointerdown',ev(300));p.fire(h,'pointermove',ev(400));p.fire(h,'pointercancel',ev(400));assert.equal(h.getAttribute('aria-valuenow'),'500');
 assert(!p.doc.body.classList.contains('panel-resizing'));assert.equal(p.ids.get('inspector').style.transform,'');
 p.fire(h,'keydown',{key:'Home',preventDefault(){},stopPropagation(){}});assert.equal(h.getAttribute('aria-valuenow'),'280');
 p.fire(h,'keydown',{key:'Enter',preventDefault(){},stopPropagation(){}});assert(p.ids.get('inspector').inert);
}
console.log('Touch, pen and mouse resize, drag-to-hide, edge-arrow reopen, width retention, cancellation and keyboard controls: PASS');

(async()=>{
 const p=boot(),api=p.ctx.knotLab,original=api.activeTabId;
 api.importPD(pd);
 const originalDoc=JSON.stringify(api.serialize()),w=api.analysis.writhe;
 // File loading creates a new tab without overwriting the first document.
 assert(await api.openFile(new File([originalDoc],'trefoil.json',{type:'application/json'})));
 const second=api.activeTabId;assert.notEqual(second,original);assert.equal(api.tabs.length,2);assert.equal(api.tabs[1].title,'trefoil');
 p.ids.get('mirrorBtn').click();assert.equal(api.analysis.writhe,-w);
 api.activateTab(original);assert.equal(api.analysis.writhe,w);
 p.ids.get('undo').click();assert.equal(api.analysis.c,0);p.ids.get('redo').click();assert.equal(api.analysis.c,3);
 api.activateTab(second);assert.equal(api.analysis.writhe,-w);
 p.ids.get('undo').click();assert.equal(api.analysis.writhe,w);
 const before=api.tabs.length;assert.equal(await api.openFile(new File(['not json'],'bad.json')),false);assert.equal(api.tabs.length,before);assert.equal(api.activeTabId,second);
 // A crossing flip stays in its own document and undo restores it.
 const flip=p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='flip');flip.click();
 const cr=api.state.crossings[0],ev={pointerType:'mouse',pointerId:4,clientX:cr.x*api.view.s+api.view.ox,clientY:cr.y*api.view.s+api.view.oy,button:0,preventDefault(){}};
 const wPlain=api.analysis.writhe;
 p.fire(p.ids.get('cv'),'pointerdown',ev);p.fire(p.ids.get('cv'),'pointerup',ev);
 const wFlipped=api.analysis.writhe;assert.notEqual(wFlipped,wPlain);
 p.ids.get('undo').click();assert.equal(api.analysis.writhe,wPlain);p.ids.get('redo').click();assert.equal(api.analysis.writhe,wFlipped);
 api.activateTab(original);assert.equal(api.analysis.writhe,w);api.activateTab(second);assert.equal(api.analysis.writhe,wFlipped);
 // Workspace reload retains every tab, the selected tab and geometry.
 for(const {f,ms} of p.timers.values())if(ms===700)f();
 const r=boot(p.store.get('knot-lab:workspace'));assert.equal(r.ctx.knotLab.tabs.length,2);assert.equal(r.ctx.knotLab.activeTabId,second);assert.equal(r.ctx.knotLab.analysis.writhe,wFlipped);
 r.ctx.knotLab.activateTab(original);assert.equal(r.ctx.knotLab.analysis.writhe,w);
 r.ctx.knotLab.closeTab(second);assert.equal(r.ctx.knotLab.tabs.length,1);
 r.ctx.knotLab.closeTab(original);assert.equal(r.ctx.knotLab.tabs.length,1);assert.equal(r.ctx.knotLab.analysis.c,0);
 const migrated=boot(originalDoc);assert.equal(migrated.ctx.knotLab.analysis.c,3);assert.equal(migrated.ctx.knotLab.tabs.length,1);
 console.log('New-file tabs, invalid-file isolation, independent geometry and history, workspace reload, closing and legacy migration: PASS');
})().catch(e=>{console.error(e);process.exitCode=1});

// The precise eraser outline follows every pressed sample, even before hover,
// over empty space, and when the final pointer-up position has no move event.
for (const pointerType of ['mouse','pen','touch']) {
 const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='erase').click();
 p.doc.querySelectorAll('#eraseModes button').find(e=>e.dataset.erase==='precise').click();
 p.ids.get('palm').onchange({target:{checked:false}});
 api.view.s=1;api.view.ox=0;api.view.oy=0;
 api.state.open=[{pts:Array.from({length:41},(_,i)=>({x:100+i*5,y:100}))}];
 const ev=(x,y,type)=>({pointerType,pointerId:80,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
 const fire=(type,e)=>{p.arcs.length=0;p.fire(canvas,type,e);const last=p.arcs.at(-1);assert(last,'Eraser outline must be rendered');assert.equal(last[0],e.clientX);assert.equal(last[1],e.clientY);};
 fire('pointerdown',ev(120,100,'pointerdown'));
 assert(api.state.open.every(st=>st.pts.every(q=>Math.abs(q.x-120)>=12)));
 const moving=ev(180,100,'pointermove');moving.getCoalescedEvents=()=>[ev(150,100,'pointermove'),ev(165,100,'pointermove')];
 fire('pointermove',moving);
 assert(api.state.open.every(st=>st.pts.every(q=>q.x<=108||q.x>=192)),'Pressed movement must erase the entire path');
 fire('pointermove',ev(180,160,'pointermove'));
 fire('pointerup',ev(210,160,'pointerup'));
 p.ids.get('undo').click();assert.equal(api.state.open.length,1);assert.equal(api.state.open[0].pts.length,41,'One stroke is one undo');
 p.ids.get('redo').click();assert(api.state.open[0].pts.length<41);
 fire('pointerdown',ev(250,100,'pointerdown'));fire('pointerup',ev(250,100,'pointerup'));
 assert(api.state.open.every(st=>st.pts.every(q=>Math.abs(q.x-250)>=12)),'Repeated clicks erase at the new cursor position');
}
console.log('Precise eraser cursor, click/drag/coalesced/up samples, empty-space movement and undo for mouse/pen/touch: PASS');

(async()=>{
 const p=boot(),api=p.ctx.knotLab,original=api.activeTabId;
 api.importPD(pd);const originalJSON=JSON.stringify(api.serialize()),originalW=api.analysis.writhe;
 const fileA=new File([originalJSON],'first.json'),fileB=new File([originalJSON],'second.json');
 await p.ids.get('fileInput').onchange({target:{files:[fileA,new File(['broken'],'invalid.json'),fileB]}});
 assert.equal(api.tabs.length,3);assert.deepEqual(Array.from(api.tabs,t=>t.title).slice(1),['first','second']);
 assert.equal(p.ids.get('documentTabs').children.filter(c=>c!==p.ids.get('newTab')).length,3);
 assert.equal(p.ids.get('documentTabs').children[2].children[0].getAttribute('aria-selected'),'true');
 api.activateTab(original);assert.equal(api.analysis.writhe,originalW);
 p.ids.get('newTab').click();assert.equal(api.tabs.length,4);assert.equal(api.analysis.c,0);
 api.activateTab(original);assert.equal(api.analysis.c,3);
 console.log('File picker batch opens, failed-file isolation, visible selected tabs and New tab: PASS');
})().catch(e=>{console.error(e);process.exitCode=1});

// Curling a strand over its own immediate neighbourhood is the slack the
// in-drag smoothing exists to absorb, so it only forms a new self-crossing
// with "Smooth corners" off; crossing a strand somewhere else is unaffected
// (covered below). Move counts, undo and redo follow the curl either way.
{
 const curl=(cornerFix)=>{
  const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv'),d=api.serialize();
  d.comps=[[[-20,0],[-2,0],[-1,3],[1,3],[2,0],[20,0],[20,20],[-20,20]].map(([x,y])=>[400+5*x,200+5*y])];
  api.openTab(api.deserialize(d),'new self-crossing');api.view.s=1;api.view.ox=0;api.view.oy=0;p.flush();assert.equal(api.analysis.c,0);
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();
  p.ids.get('cornerFix').onchange({target:{checked:cornerFix}});
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
  p.ids.get('sigma').oninput({target:{value:'10'}});
  const ev=(x,y,type)=>({pointerType:'mouse',pointerId:12,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
  p.fire(canvas,'pointerdown',ev(395,215,'pointerdown'));p.fire(canvas,'pointermove',ev(465,185,'pointermove'));
  for(let i=0;i<20;i++){p.step();if(api.analysis.c>=1)break;}
  p.fire(canvas,'pointerup',ev(465,185,'pointerup'));p.flush();
  return p;
 };
 assert.equal(curl(true).ctx.knotLab.analysis.c,0,'With Smooth corners on, the grip takes up that slack instead of curling');
 const p=curl(false),api=p.ctx.knotLab;
 const finalC=api.analysis.c;
 assert(finalC>=1,'A self-crossing must form');
 p.ids.get('undo').click();assert.equal(api.analysis.c,0);
 p.ids.get('redo').click();assert.equal(api.analysis.c,finalC);
}
console.log('New R1 self-crossing with Smooth corners off, undo and redo: PASS');

// Crossing a different strand, or a part of the same strand far enough away
// along its length, is untouched by the in-drag smoothing: its reach is
// measured along the strand, so only the slack beside the grip is absorbed.
for(const cornerFix of [true,false]) {
 const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv'),d=api.serialize();
 const ring=(cx,cy)=>{const o=[];for(let i=0;i<60;i++){const t=2*Math.PI*i/60;o.push([cx+90*Math.cos(t),cy+90*Math.sin(t)]);}return o;};
 d.comps=[ring(200,300),ring(600,300)];
 api.openTab(api.deserialize(d),'two rings');api.view.s=1;api.view.ox=0;api.view.oy=0;p.flush();
 assert.equal(api.analysis.c,0);
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();
 p.ids.get('cornerFix').onchange({target:{checked:cornerFix}});
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
 const ev=(x,y,type)=>({pointerType:'mouse',pointerId:18,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
 p.fire(canvas,'pointerdown',ev(290,300,'pointerdown'));p.fire(canvas,'pointermove',ev(640,300,'pointermove'));
 for(let i=0;i<40;i++){p.step();if(api.analysis.c>=2)break;}
 p.fire(canvas,'pointerup',ev(640,300,'pointerup'));p.flush();
 assert(api.analysis.c>=2,`Dragging one strand across another must still make crossings (cornerFix=${cornerFix})`);
}
console.log('Dragging one strand across another still makes crossings either way: PASS');

// Holding Shift while dragging reverses underneath for that gesture only,
// live for as long as it is held, without changing the base setting.
{
 const birth=(withShift)=>{
  const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv'),d=api.serialize();
  d.comps=[[[-20,0],[-2,0],[-1,3],[1,3],[2,0],[20,0],[20,20],[-20,20]].map(([x,y])=>[400+5*x,200+5*y])];
  api.openTab(api.deserialize(d),'shift drag');api.view.s=1;api.view.ox=0;api.view.oy=0;p.flush();
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();
  p.ids.get('cornerFix').onchange({target:{checked:false}});   // let the curl form
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
  p.ids.get('sigma').oninput({target:{value:'10'}});
  const ev=(x,y,type)=>({pointerType:'mouse',pointerId:12,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
  p.fire(canvas,'pointerdown',ev(395,215,'pointerdown'));
  if(withShift)p.key('keydown',{key:'Shift'});
  p.fire(canvas,'pointermove',ev(465,185,'pointermove'));
  for(let i=0;i<20;i++){p.step();if(api.analysis.c>=1)break;}
  if(withShift)p.key('keyup',{key:'Shift'});
  p.fire(canvas,'pointerup',ev(465,185,'pointerup'));p.flush();
  assert(api.analysis.c>=1);
  // The first-born crossing reflects the approach direction/weight Shift flips.
  return api.state.crossings.reduce((a,b)=>a.id<b.id?a:b).over;
 };
 assert.notEqual(birth(false),birth(true),'Shift held during the drag must flip which strand ends up on top');
 // The base setting itself must be unchanged after the gesture.
 const p=boot(),api=p.ctx.knotLab;assert.equal(p.ids.get('under').checked,false);
}
console.log('Shift held during a drag reverses underneath for that gesture only: PASS');

// The move tool's own options bar carries drag radius, underneath and its own
// Auto-relax button, so they are reachable without opening settings. Drag
// radius defaults to 60.
{
 const p=boot(),api=p.ctx.knotLab;
 assert.equal(p.ids.get('sigma').value,'60');
 assert.equal(api.opts.sigma,60);
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();
 assert(p.ids.get('optMove').hidden);
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
 assert(!p.ids.get('optMove').hidden);assert(!p.ids.get('toolopts').hidden);
 assert.equal(p.ids.get('optDraw').hidden,true);assert.equal(p.ids.get('optErase').hidden,true);assert.equal(p.ids.get('optLasso').hidden,true);
 p.ids.get('sigma').oninput({target:{value:'80'}});assert.equal(p.ids.get('sigmaV').textContent,'80');
 assert(p.ids.has('relaxMove'),'The move options bar carries its own Auto-relax button');
}
console.log('The move tool options bar shows drag radius, underneath and Auto-relax: PASS');

// Auto-relax is reachable from the move options bar and from the A shortcut,
// and both track the same run: either one stops it again, and both labels
// follow along.
{
 const p=boot(),api=p.ctx.knotLab;api.importPD(pd);
 const geometry=()=>JSON.stringify(api.serialize().comps);
 const labels=()=>[p.ids.get('smoothBtn').textContent,p.ids.get('relaxMove').textContent];
 const before=geometry();
 p.ids.get('relaxMove').onclick();p.step();
 assert.notEqual(geometry(),before,'The options bar button must start relaxing');
 assert.deepEqual(labels(),['Stop relaxing','Stop relaxing'],'Both buttons show the running state');
 p.key('keydown',{key:'a'});p.flush();
 assert.deepEqual(labels(),['Auto-relax','Auto-relax'],'A stops a run started from the options bar');
 const stopped=geometry();
 p.key('keydown',{key:'a'});p.step();
 assert.notEqual(geometry(),stopped,'A starts a run as well');
 assert.deepEqual(labels(),['Stop relaxing','Stop relaxing']);
 p.ids.get('smoothBtn').onclick();p.flush();
 assert.deepEqual(labels(),['Auto-relax','Auto-relax']);
 // A typed into a text field must stay text, not a shortcut.
 const quiet=geometry();
 p.key('keydown',{key:'a',target:p.ids.get('pdInput')});p.step();
 assert.equal(geometry(),quiet,'A inside a text field must not start relaxing');
}
console.log('Auto-relax from the move options bar and the A shortcut: PASS');

// A drag tidies up the kinks it leaves behind when it ends, in the same undo
// step, without changing the diagram's topology.
{
 const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 api.importPD(pd);api.view.s=1;api.view.ox=0;api.view.oy=0;p.flush();
 const maxTurn=()=>Math.max(...api.state.comps.flatMap(c=>c.pts.map((q,i,a)=>{
  const prev=a[(i+a.length-1)%a.length],next=a[(i+1)%a.length];
  const ux=q.x-prev.x,uy=q.y-prev.y,vx=next.x-q.x,vy=next.y-q.y;
  return Math.abs(Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy));
 })));
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
 p.ids.get('sigma').oninput({target:{value:'10'}});
 const hit=api.state.comps[0].pts[10],crossingsBefore=api.analysis.c;
 const ev=(x,y,type)=>({pointerType:'mouse',pointerId:31,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
 p.fire(canvas,'pointerdown',ev(hit.x,hit.y,'pointerdown'));
 p.fire(canvas,'pointermove',ev(hit.x+70,hit.y+50,'pointermove'));
 for(let i=0;i<12;i++)p.step();
 const kinkedWhileHeld=maxTurn();
 p.fire(canvas,'pointerup',ev(hit.x+70,hit.y+50,'pointerup'));p.flush();
 assert(maxTurn()<=kinkedWhileHeld,'Releasing the strand must not leave it sharper than it was mid-drag');
 assert.equal(api.analysis.c,crossingsBefore,'Tidying up must not add or remove a crossing');
 const settled=JSON.stringify(api.serialize().comps);
 p.ids.get('undo').click();
 assert.equal(api.analysis.c,crossingsBefore);
 assert.notEqual(JSON.stringify(api.serialize().comps),settled,'One undo takes back the drag and its tidy-up together');
 p.ids.get('redo').click();
 assert.equal(JSON.stringify(api.serialize().comps),settled);
}
console.log('A finished drag smooths its own sharp corners inside the drag undo step: PASS');

// Cleanup belongs to the dragged component. Both open arcs and another
// closed component must stay byte-for-byte unchanged, with either setting.
for(const cornerFix of [false,true]){
 const p=boot(),api=p.ctx.knotLab;
 const circle=Array.from({length:24},(_,i)=>[300+100*Math.cos(i*Math.PI/12),300+100*Math.sin(i*Math.PI/12)]);
 const arc=[[600,600],[620,600],[620,620],[640,620],[640,600],[660,600]];
 const other=[[800,600],[810,600],[810,610],[820,610],[820,640],[800,640]];
 api.openTab(api.deserialize({format:'knot-lab',version:1,comps:[circle,other],crossings:[],open:[arc]}),'Cleanup scope');
 api.view.s=1;api.view.ox=api.view.oy=0;api.opts.cornerFix=cornerFix;api.opts.separate=false;
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
 const snapshot=()=>JSON.stringify({open:api.serialize().open,other:api.serialize().comps[1]});
 const before=snapshot(),original=JSON.stringify(api.serialize().comps);
 const ev=(x,y,type)=>({pointerType:'mouse',pointerId:1,clientX:x,clientY:y,button:0,type,preventDefault(){}});
 p.fire(p.ids.get('cv'),'pointerdown',ev(400,300,'pointerdown'));
 p.fire(p.ids.get('cv'),'pointermove',ev(410,305,'pointermove'));for(let i=0;i<6;i++)p.step();
 assert.equal(snapshot(),before);
 p.fire(p.ids.get('cv'),'pointerup',ev(410,305,'pointerup'));p.flush();
 assert.equal(snapshot(),before,'Releasing one strand must not smooth unrelated geometry');
 const settled=JSON.stringify(api.serialize().comps);assert.notEqual(settled,original);
 p.ids.get('undo').click();assert.equal(JSON.stringify(api.serialize().comps),original);
 p.ids.get('redo').click();assert.equal(JSON.stringify(api.serialize().comps),settled);assert.equal(snapshot(),before);
 p.ids.get('cornerBtn').click();assert.notEqual(snapshot(),before,'Explicit whole-diagram smoothing still handles open arcs');
}
console.log('Drag release preserves unrelated arcs and closed components; undo/redo and explicit smoothing work: PASS');

// Working an already-stretched strand takes up its slack: the smoothing pass
// that runs around the grip while dragging draws the strand back in instead
// of only ever paying out more of it. "Smooth corners" turns it off.
{
 const whip=(cornerFix)=>{
  const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
  api.importPD(pd);api.view.s=1;api.view.ox=0;api.view.oy=0;p.flush();
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();
  p.ids.get('cornerFix').onchange({target:{checked:cornerFix}});
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
  // pin the radius so this measures the slack pass, not whatever the default is
  p.ids.get('sigma').oninput({target:{value:'80'}});
  const total=()=>api.state.comps.reduce((a,c)=>a+c.len,0);
  const ev=(x,y,type)=>({pointerType:'mouse',pointerId:44,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
  const hit=api.state.comps[0].pts[10];
  p.fire(canvas,'pointerdown',ev(hit.x,hit.y,'pointerdown'));
  // stretch a finger out, then whip it around so the strand folds up
  for(const [dx,dy] of [[260,40],[120,220],[-140,90],[60,-180]]) {
   p.fire(canvas,'pointermove',ev(hit.x+dx,hit.y+dy,'pointermove'));
   for(let i=0;i<12;i++)p.step();
  }
  p.fire(canvas,'pointerup',ev(hit.x+60,hit.y-180,'pointerup'));p.flush();
  return total();
 };
 const loose=whip(false), takenUp=whip(true);
 assert(takenUp<loose,`Dragging with Smooth corners on must take up slack (${takenUp.toFixed(0)} vs ${loose.toFixed(0)})`);
}
console.log('Dragging an already-stretched strand takes up its slack, and Smooth corners switches that off: PASS');

// Momentary crossing-switch: holding C acts like the Flip tool without
// discarding whichever tool was active, and releasing C restores it.
{
 const p=boot();
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();
 p.key('keydown',{key:'c'});
 assert.equal(p.doc.querySelectorAll('[data-tool]').find(e=>e.getAttribute('aria-pressed')==='true').dataset.tool,'flip');
 p.key('keydown',{key:'c',repeat:true});
 assert.equal(p.doc.querySelectorAll('[data-tool]').find(e=>e.getAttribute('aria-pressed')==='true').dataset.tool,'flip');
 p.key('keyup',{key:'c'});
 assert.equal(p.doc.querySelectorAll('[data-tool]').find(e=>e.getAttribute('aria-pressed')==='true').dataset.tool,'draw');
}
console.log('Holding C is a momentary crossing-switch that restores the previous tool on release: PASS');

// The canvas itself isn't focusable, so focus left on a text field (PD
// code, braid word, a rename, ...) would otherwise keep swallowing every
// single-letter shortcut even after the user moved on to the diagram.
// A pointerdown on the canvas must reclaim focus so shortcuts work again.
{
 const p=boot(),canvas=p.ids.get('cv'),pressedTool=()=>p.doc.querySelectorAll('[data-tool]').find(e=>e.getAttribute('aria-pressed')==='true').dataset.tool;
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();
 p.ids.get('pdInput').focus();
 assert.equal(p.doc.activeElement, p.ids.get('pdInput'));
 p.key('keydown',{key:'c',target:p.ids.get('pdInput')});
 assert.equal(pressedTool(),'draw','A shortcut must stay suppressed while a text field looks focused');
 p.key('keyup',{key:'c'});
 const ev={pointerType:'mouse',pointerId:1,clientX:100,clientY:100,button:0,buttons:1,preventDefault(){}};
 p.fire(canvas,'pointerdown',ev);p.fire(canvas,'pointerup',{...ev,buttons:0});
 assert.equal(p.doc.activeElement, p.doc.body,'A canvas interaction must reclaim focus from a stale text field');
 p.key('keydown',{key:'c'});
 assert.equal(pressedTool(),'flip','The shortcut must work again once focus has moved off the text field');
 p.key('keyup',{key:'c'});
}
console.log('A canvas interaction reclaims focus so shortcuts are not silently swallowed by a stale text field: PASS');

function arcSession(pointerType='mouse',fix=true,saved) {
 const p=boot(saved),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 api.view.s=1;api.view.ox=0;api.view.oy=0;
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();
 p.ids.get('autoClose').onchange({target:{checked:false}});p.ids.get('cornerFix').onchange({target:{checked:fix}});
 p.ids.get('palm').onchange({target:{checked:false}});
 p.draw=ps=>{
  const ev=([x,y],type)=>({pointerType,pointerId:80,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
  p.fire(canvas,'pointerdown',ev(ps[0],'pointerdown'));for(const q of ps.slice(1))p.fire(canvas,'pointermove',ev(q,'pointermove'));
  p.paths.length=0;p.fire(canvas,'pointerup',ev(ps.at(-1),'pointerup'));p.flush();
 };
 return p;
}
const openArcs=paths=>paths.map(ps=>({pts:ps.map(([x,y])=>({x,y}))}));
// Join two open arcs across a third: the connector is below it in either
// direction, with mouse/pen/touch, and is visibly broken at the crossing.
for(const pointer of ['mouse','pen','touch'])for(const reverse of [false,true]) {
 const p=arcSession(pointer),api=p.ctx.knotLab;
 api.state.open=openArcs([[[200,50],[200,100]],[[200,300],[200,350]],[[100,200],[300,200]]]);
 const points=[[200,100],[200,150],[200,200],[200,250],[200,300]];p.draw(reverse?points.reverse():points);
 assert.equal(api.state.open.length,2);assert.equal(api.analysis.c,0,'Open arcs stay excluded from invariants');
 const m=api.state.memory.find(m=>Math.hypot(m.x-200,m.y-200)<1);assert(m&&Math.abs(m.ox)>.99&&Math.abs(m.oy)<.01,'Existing horizontal arc must be over');
 assert(p.paths.some(path=>path.some(q=>q.move&&Math.abs(q.x-200)<.01&&Math.abs(Math.abs(q.y-200)-8)<.1)),'The connector must resume after its undercrossing gap');
 const saved=JSON.stringify(api.serialize()),loaded=api.deserialize(JSON.parse(saved));assert.equal(loaded.memory.length,api.state.memory.length);
 p.ids.get('undo').click();assert.equal(api.state.open.length,3);assert.equal(api.state.memory.length,0);
 p.ids.get('redo').click();assert.equal(api.state.open.length,2);assert.equal(api.state.memory.length,1);
 api.openTab();api.activateTab(api.tabs[0].id);assert.equal(api.state.memory.length,1);
 for(const {f,ms} of p.timers.values())if(ms===700)f();const restored=boot(p.store.get('knot-lab:workspace'));assert.equal(restored.ctx.knotLab.state.memory.length,1);
}
// Closing either component first must give the same final heights, including
// persistence between drawing steps and both smoothing settings.
for(const attachAtStart of [false,true]) {
 const p=arcSession(),api=p.ctx.knotLab;
 api.state.open=openArcs([[[200,50],[200,100]],[[100,200],[300,200]]]);
 const path=[[200,100],[200,150],[200,200],[200,250],[200,300]];p.draw(attachAtStart?path:path.reverse());
 const m=api.state.memory.find(m=>Math.hypot(m.x-200,m.y-200)<1);assert(m&&Math.abs(m.ox)>.99,'One-ended connections also go underneath');
}
for(const fix of [false,true])for(const horizontalFirst of [false,true]) {
 let p=arcSession('mouse',fix),api=p.ctx.knotLab;
 api.state.open=openArcs([[[100,100],[100,50],[300,50],[300,100]],[[50,200],[350,200]]]);
 const closeHorizontal=[[350,200],[400,200],[400,450],[0,450],[0,200],[50,200]];
 const closeVertical=[[300,100],[300,200],[300,300],[200,300],[100,300],[100,200],[100,100]];
 if(horizontalFirst)p.draw(closeHorizontal);
 p.draw(closeVertical);
 if(!horizontalFirst){p=arcSession('mouse',fix,JSON.stringify(api.serialize()));api=p.ctx.knotLab;p.draw(closeHorizontal);}
 assert.equal(api.state.comps.length,2);assert.equal(api.state.open.length,0);assert.equal(api.state.crossings.length,2);
 for(const X of api.state.crossings){const o=X.occ[X.over];assert(Math.abs(o.dx)>.99&&Math.abs(o.dy)<.01,'Existing horizontal arc stays over after closure');}
 const prior=JSON.stringify(api.serialize().crossings);p.ids.get('undo').click();p.ids.get('redo').click();assert.equal(JSON.stringify(api.serialize().crossings),prior);
}
// The new connecting part also passes under an older part of the same arc.
{
 const p=arcSession('mouse',false),api=p.ctx.knotLab;
 api.state.open=openArcs([[[100,100],[300,100],[300,300]]]);
 p.draw([[300,300],[100,300],[100,50],[200,50],[200,200],[100,200],[100,100]]);
 const X=api.state.crossings.find(X=>Math.hypot(X.x-200,X.y-100)<3);assert(X);assert(Math.abs(X.occ[X.over].dx)>.99);
}
console.log('Arc connectors pass under existing open/closed/self arcs, visual gaps, both closure orders, JSON/autosave, tabs and undo/redo: PASS');

// Squeezing a bigon down to a tiny gap must not be blocked mid-drag. On
// release, "Separate overlapping crossings" eases the two crossings the drag
// pushed together back apart; with the setting off they stay exactly where
// the drag left them. Either way both crossings survive and undo restores.
{
 const squeeze=separate=>{
  const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
  const d=api.serialize();d.comps=[
  [[-80,-40],[-40,0],[0,20],[40,0],[80,-40],[80,-100],[-80,-100]],
  [[-80,40],[-40,0],[0,-20],[40,0],[80,40],[80,100],[-80,100]]
  ].map(ps=>ps.map(([x,y])=>[x+200,y+200]));
  api.openTab(api.deserialize(d),'bigon');api.view.s=1;api.view.ox=0;api.view.oy=0;
  p.ids.get('separate').onchange({target:{checked:separate}});
  // pin the distance so this tests the mechanism, not whatever the default is
  p.ids.get('sepGap').oninput({target:{value:'24'}});
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
  const ev=(y,type)=>({pointerType:'mouse',pointerId:20,clientX:200,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
  p.fire(canvas,'pointerdown',ev(220,'pointerdown'));p.fire(canvas,'pointermove',ev(182,'pointermove'));
  for(let i=0;i<8;i++)p.step();
  const held=api.state.crossings.map(X=>({x:X.x,y:X.y}));
  assert.equal(held.length,2,'The squeeze itself must not be blocked or collapse the bigon');
  const squeezed=Math.hypot(held[0].x-held[1].x,held[0].y-held[1].y);
  p.fire(canvas,'pointerup',ev(182,'pointerup'));p.flush();
  assert.equal(api.state.crossings.length,2,'A tiny genuine bigon must keep both crossings, not collapse');
  const [a,b]=api.state.crossings;
  return {p,api,squeezed,released:Math.hypot(a.x-b.x,a.y-b.y)};
 };
 const off=squeeze(false);
 assert(off.squeezed<16,'The drag must be able to squeeze the bigon tight in the first place');
 assert(off.released<16,'With separation off, nothing may nudge the crossings back apart on release');
 const on=squeeze(true);
 assert(on.released>off.released,'Separation must push the squeezed crossings apart');
 assert(on.released>=20,'Separation must clear the drawn undercrossing breaks');
 // The nudge rides the drag's own undo step, and cannot change the topology.
 on.p.ids.get('undo').click();
 assert.equal(on.api.state.crossings.length,2);
 const [ua,ub]=on.api.state.crossings;
 assert(Math.hypot(ua.x-ub.x,ua.y-ub.y)>on.released,'Undo must restore the pre-drag geometry, not the separated one');
 off.p.ids.get('undo').click();
 assert.equal(off.api.state.crossings.length,2);
}
console.log('A drag that squeezes a bigon is not blocked, and release-time crossing separation can be switched off: PASS');

// The Separation distance slider sets how far apart the release pass pushes
// crossings, and the crossings it moves are left at a readable angle rather
// than stretched flat.
{
 const squeeze=gap=>{
  const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
  const d=api.serialize();d.comps=[
  [[-80,-40],[-40,0],[0,20],[40,0],[80,-40],[80,-100],[-80,-100]],
  [[-80,40],[-40,0],[0,-20],[40,0],[80,40],[80,100],[-80,100]]
  ].map(ps=>ps.map(([x,y])=>[x+200,y+200]));
  api.openTab(api.deserialize(d),'bigon');api.view.s=1;api.view.ox=0;api.view.oy=0;
  p.ids.get('sepGap').oninput({target:{value:String(gap)}});
  assert.equal(p.ids.get('sepGapV').textContent,String(gap),'The slider must show its value');
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
  const ev=(y,type)=>({pointerType:'mouse',pointerId:21,clientX:200,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
  p.fire(canvas,'pointerdown',ev(220,'pointerdown'));p.fire(canvas,'pointermove',ev(182,'pointermove'));
  for(let i=0;i<8;i++)p.step();
  p.fire(canvas,'pointerup',ev(182,'pointerup'));p.flush();
  assert.equal(api.state.crossings.length,2);
  const [a,b]=api.state.crossings;
  const deg=X=>{const [u,v]=X.occ;const n1=Math.hypot(u.dx,u.dy)||1,n2=Math.hypot(v.dx,v.dy)||1;
   return Math.acos(Math.min(1,Math.abs((u.dx*v.dx+u.dy*v.dy)/(n1*n2))))*180/Math.PI;};
  return {apart:Math.hypot(a.x-b.x,a.y-b.y),minAngle:Math.min(deg(a),deg(b))};
 };
 const near=squeeze(14), far=squeeze(50);
 assert(far.apart>near.apart+10,`A larger separation distance must push further (${near.apart.toFixed(1)} vs ${far.apart.toFixed(1)})`);
 assert(near.apart>=12,`Separation must roughly reach the requested 14 (got ${near.apart.toFixed(1)})`);
 assert(far.apart>=45,`Separation must roughly reach the requested 50 (got ${far.apart.toFixed(1)})`);
 // the wider push is what flattens crossings, so it is the one that matters here
 assert(far.minAngle>=30,`Separated crossings must stay readable, not flat (got ${far.minAngle.toFixed(0)} degrees)`);
 assert(near.minAngle>=30,`Separated crossings must stay readable, not flat (got ${near.minAngle.toFixed(0)} degrees)`);
}
console.log('Separation distance is adjustable, and separated crossings keep a readable angle: PASS');

// The lasso can resize a selection. Auto-relax slowly shrinks a diagram (about
// 12% over 600 steps, with no floor), and a small diagram is harder to edit, so
// scaling it back up has to be available without redrawing it.
{
 const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 const d=api.serialize();
 // a plain square loop and a second one beside it, both well inside the canvas
 d.comps=[[[120,120],[320,120],[320,320],[120,320]],[[360,140],[520,140],[520,300],[360,300]]];
 api.openTab(api.deserialize(d),'scale');api.view.s=1;api.view.ox=0;api.view.oy=0;
 const span=()=>{let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0;
  api.state.comps.forEach(c=>c.pts.forEach(q=>{x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y);}));
  return {x0,x1,y0,y1,w:x1-x0,h:y1-y0};};
 const start=span();
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='lasso').click();
 const ev=(x,y,type,extra)=>({pointerType:'mouse',pointerId:77,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){},...extra});
 // lasso a rectangle around whatever is currently on the canvas
 const lassoAll=()=>{
  const b=span(),m=40;
  const ring=[[b.x0-m,b.y0-m],[b.x1+m,b.y0-m],[b.x1+m,b.y1+m],[b.x0-m,b.y1+m],[b.x0-m,b.y0-m]];
  p.fire(canvas,'pointerdown',ev(ring[0][0],ring[0][1],'pointerdown'));
  for(const [x,y] of ring.slice(1))p.fire(canvas,'pointermove',ev(x,y,'pointermove'));
  p.fire(canvas,'pointerup',ev(ring[4][0],ring[4][1],'pointerup'));p.flush();
 };
 lassoAll();
 const handle=api.__sh();
 assert(handle,'The lasso must have a selection with a resize handle');
 assert(p.ids.get('selmenu').hidden,'Selection alone must not open the menu');
 p.fire(canvas,'pointerdown',ev(220,220,'pointerdown'));p.fire(canvas,'pointerup',ev(220,220,'pointerup'));
 assert(!p.ids.get('selmenu').hidden,'A tap inside the selection opens the menu');
 // drag the handle away from the selection centre to roughly double the size
 const c={x:(start.x0+start.x1)/2,y:(start.y0+start.y1)/2};
 const d0=Math.hypot(handle.x-c.x,handle.y-c.y);
 p.fire(canvas,'pointerdown',ev(handle.x,handle.y,'pointerdown'));
 const tx=c.x+(handle.x-c.x)*2, ty=c.y+(handle.y-c.y)*2;
 p.fire(canvas,'pointermove',ev(tx,ty,'pointermove'));
 p.fire(canvas,'pointerup',ev(tx,ty,'pointerup'));p.flush();
 assert(p.ids.get('selmenu').hidden,'Resizing must hide the menu');
 const big=span();
 const k=big.w/start.w;
 assert(k>1.6&&k<2.4,`The selection should have roughly doubled (got ${k.toFixed(2)}x)`);
 assert(Math.abs(big.h/start.h-k)<0.05,'Scaling must be uniform, not stretched');
 // the centre stays put, so the diagram grows in place rather than walking off
 assert(Math.abs((big.x0+big.x1)/2-c.x)<6&&Math.abs((big.y0+big.y1)/2-c.y)<6,'Scaling should keep the selection centred');
 assert.equal(api.state.comps.length,2,'Both components must survive');
 // one undo takes the whole resize back
 p.ids.get('undo').click();
 const back=span();
 assert(Math.abs(back.w-start.w)<2&&Math.abs(back.h-start.h)<2,`Undo must restore the original size (${back.w.toFixed(0)} vs ${start.w.toFixed(0)})`);
 p.ids.get('redo').click();
 assert(Math.abs(span().w-big.w)<2,'Redo must bring the resize back');
 // shrinking works the same way (undo/redo clears the selection, so re-lasso)
 lassoAll();
 const h2=api.__sh();
 assert(h2,'Re-lassoing must give a selection again');
 const c2={x:(big.x0+big.x1)/2,y:(big.y0+big.y1)/2};
 p.fire(canvas,'pointerdown',ev(h2.x,h2.y,'pointerdown'));
 const sx=c2.x+(h2.x-c2.x)*0.5, sy=c2.y+(h2.y-c2.y)*0.5;
 p.fire(canvas,'pointermove',ev(sx,sy,'pointermove'));
 p.fire(canvas,'pointerup',ev(sx,sy,'pointerup'));p.flush();
 assert(span().w<big.w*0.7,'Dragging the handle inward must shrink the selection');
}
console.log('The lasso resizes a selection, uniformly and in place, with one undo step: PASS');
// Handles and the selection menu stay on the canvas and clear of the dock. On
// a landscape phone the canvas is about 190 px tall and the dock covers the
// middle 134 px of it, so beside the dock the top must stay usable.
{
 const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv'),menu=p.ids.get('selmenu');
 menu.offsetWidth=200;menu.offsetHeight=40;
 let H=200;const rect=()=>({left:0,top:0,width:768,height:H});
 p.ids.get('wrap').getBoundingClientRect=rect;canvas.getBoundingClientRect=rect;p.resize();
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='lasso').click();
 const ev=(x,y,type)=>({pointerType:'mouse',pointerId:78,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
 // the harness dock spans x 0..400 and ends at y 128 with the lasso options open
 const select=(x0,y0,x1,y1)=>{
  const d=api.serialize();d.comps=[[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]];
  api.openTab(api.deserialize(d),'edge'+x0);api.view.s=1;api.view.ox=0;api.view.oy=0;
  const ring=[[x0-30,y0-30],[x1+30,y0-30],[x1+30,y1+30],[x0-30,y1+30],[x0-30,y0-30]];
  p.fire(canvas,'pointerdown',ev(...ring[0],'pointerdown'));
  for(const q of ring.slice(1))p.fire(canvas,'pointermove',ev(...q,'pointermove'));
  p.fire(canvas,'pointerup',ev(...ring[4],'pointerup'));p.flush();
  assert(api.__sh(),'The lasso must select the square');
 };
 const onCanvas=(h,what)=>assert(h.y>=0&&h.y<=H-34,`${what} at y=${h.y} is off a ${H}px canvas`);
 // beside the dock the rotate handle can sit above a selection near the top
 select(520,70,640,120);
 assert.equal(api.__h().side,'top','Beside the dock the rotate handle goes above the selection');
 onCanvas(api.__h(),'Rotate handle');onCanvas(api.__sh(),'Resize handle');
 // the menu's corner fallback lands under the dock's span, so it must clear it
 p.fire(canvas,'pointerdown',ev(580,95,'pointerdown'));p.fire(canvas,'pointerup',ev(580,95,'pointerup'));
 assert(!menu.hidden,'A tap inside the selection opens the menu');
 const mx=parseFloat(menu.style.left),my=parseFloat(menu.style.top);
 assert(mx>424||my>=128,`The menu at (${mx}, ${my}) overlaps the dock`);
 assert(my>=0&&my+40<=H,`The menu at y=${my} is off a ${H}px canvas`);
 // a selection panned below the canvas keeps its handles and menu on it
 H=400;p.resize();api.view.oy=500;p.resize();
 onCanvas(api.__h(),'Rotate handle of an offscreen selection');onCanvas(api.__sh(),'Resize handle of an offscreen selection');
 const oy=parseFloat(menu.style.top);
 assert(oy>=0&&oy+40<=H,`The menu at y=${oy} is off a ${H}px canvas`);
 // a canvas shorter than the dock still keeps the handles on it
 H=150;p.resize();api.view.oy=0;select(100,40,300,100);
 onCanvas(api.__h(),'Rotate handle on a short canvas');onCanvas(api.__sh(),'Resize handle on a short canvas');
}
console.log('Selection handles and menu stay on the canvas and clear of the dock: PASS');

// Display defaults, and Clear all reachable from the eraser's own options bar.
{
 const p=boot(),api=p.ctx.knotLab;
 assert.equal(api.opts.arrows,false,'Orientation arrows default off');
 assert.equal(api.opts.grid,true,'Background grid defaults on');
 assert.equal(p.ids.get('arrows').checked,false);
 assert.equal(p.ids.get('grid').checked,true);
 api.importPD('[[1,4,2,5],[3,6,4,1],[5,2,6,3]]');p.flush();
 assert.equal(api.analysis.c,3);
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='erase').click();
 assert(!p.ids.get('optErase').hidden,'The eraser options bar should be showing');
 p.ids.get('clearErase').click();p.flush();
 assert.equal(api.state.comps.length,0,'Clear all in the eraser bar must empty the diagram');
 assert.equal(api.analysis.c,0);
 p.ids.get('undo').click();p.flush();
 assert.equal(api.analysis.c,3,'Clear all must be one undo step');
 // and the inspector's own Clear all still works
 p.ids.get('clearBtn').click();p.flush();
 assert.equal(api.state.comps.length,0);
}
console.log('Arrows default off, grid default on, and Clear all works from the eraser bar: PASS');

// Erase curve removes the whole component under the pointer, which is how you
// take one ring off a link without disturbing the rest.
{
 const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 const ring=(cx,cy,r)=>{const a=[];for(let i=0;i<64;i++){const t=i/64*Math.PI*2;a.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);}return a;};
 const d=api.serialize();d.comps=[ring(300,300,120),ring(480,300,120)];
 api.openTab(api.deserialize(d),'link');api.view.s=1;api.view.ox=0;api.view.oy=0;p.flush();
 assert.equal(api.state.comps.length,2);
 assert.equal(api.analysis.c,2,'The two rings should cross twice');
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='erase').click();
 p.doc.querySelectorAll('#eraseModes button').find(e=>e.dataset.erase==='component').click();
 assert.equal(api.opts.eraseMode,'component');
 assert(p.ids.get('eraseSizeWrap').hidden,'The size slider is only for Erase segment');
 // tap the far-left point of the left ring, well away from the other one
 const ev=(x,y,type)=>({pointerType:'mouse',pointerId:91,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
 p.fire(canvas,'pointerdown',ev(180,300,'pointerdown'));
 p.fire(canvas,'pointerup',ev(180,300,'pointerup'));p.flush();
 assert.equal(api.state.comps.length,1,'Erase curve must remove the whole component');
 assert.equal(api.analysis.c,0,'Removing one ring leaves no crossings');
 const left=api.state.comps[0].pts.reduce((m,q)=>Math.min(m,q.x),Infinity);
 assert(left>300,'The surviving ring should be the right-hand one');
 p.ids.get('undo').click();p.flush();
 assert.equal(api.state.comps.length,2,'Undo must bring the component back');
 assert.equal(api.analysis.c,2);
 // an empty tap erases nothing
 p.fire(canvas,'pointerdown',ev(700,700,'pointerdown'));
 p.fire(canvas,'pointerup',ev(700,700,'pointerup'));p.flush();
 assert.equal(api.state.comps.length,2,'Tapping empty space must not erase anything');
 // E cycles all three eraser modes
 p.key('keydown',{key:'e'});assert.equal(api.opts.eraseMode,'strand');
 p.key('keydown',{key:'e'});assert.equal(api.opts.eraseMode,'precise');
 p.key('keydown',{key:'e'});assert.equal(api.opts.eraseMode,'component');
}
console.log('Erase curve removes one whole component of a link, and undo restores it: PASS');

// The lasso can be a dragged rectangle instead of a freehand loop.
{
 const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 const ring=(cx,cy,r)=>{const a=[];for(let i=0;i<64;i++){const t=i/64*Math.PI*2;a.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);}return a;};
 const d=api.serialize();d.comps=[ring(250,300,90),ring(600,300,90)];
 api.openTab(api.deserialize(d),'two');api.view.s=1;api.view.ox=0;api.view.oy=0;p.flush();
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='lasso').click();
 p.doc.querySelectorAll('#lassoShapes button').find(e=>e.dataset.shape==='rect').click();
 assert.equal(api.opts.lassoShape,'rect');
 const ev=(x,y,type)=>({pointerType:'mouse',pointerId:92,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
 // two corners are enough: no tracing the outline
 p.fire(canvas,'pointerdown',ev(140,190,'pointerdown'));
 p.fire(canvas,'pointermove',ev(360,410,'pointermove'));
 p.fire(canvas,'pointerup',ev(360,410,'pointerup'));p.flush();
 assert(api.__sh(),'The rectangle must make a selection');
 // only the left ring is inside it
 p.ids.get('mDelete').click();p.flush();
 assert.equal(api.state.comps.length,1,'Only the enclosed ring should be selected');
 assert(api.state.comps[0].pts.reduce((m,q)=>Math.min(m,q.x),Infinity)>400,'The right-hand ring must survive');
 p.ids.get('undo').click();p.flush();
 assert.equal(api.state.comps.length,2);
 // a rectangle that encloses nothing selects nothing
 p.fire(canvas,'pointerdown',ev(700,600,'pointerdown'));
 p.fire(canvas,'pointermove',ev(780,680,'pointermove'));
 p.fire(canvas,'pointerup',ev(780,680,'pointerup'));p.flush();
 assert(!api.__sh(),'An empty rectangle selects nothing');
 // and the freehand shape still works
 p.doc.querySelectorAll('#lassoShapes button').find(e=>e.dataset.shape==='free').click();
 assert.equal(api.opts.lassoShape,'free');
 const ringPath=[[140,190],[360,190],[360,410],[140,410],[140,190]];
 p.fire(canvas,'pointerdown',ev(ringPath[0][0],ringPath[0][1],'pointerdown'));
 for(const [x,y] of ringPath.slice(1))p.fire(canvas,'pointermove',ev(x,y,'pointermove'));
 p.fire(canvas,'pointerup',ev(140,190,'pointerup'));p.flush();
 assert(api.__sh(),'Freehand selection must still work');
}
console.log('The lasso selects with a dragged rectangle as well as a freehand loop: PASS');

// + and - step the drag radius from anywhere, and the slider follows.
{
 const p=boot(),api=p.ctx.knotLab;
 assert.equal(api.opts.sepGap,30,'Separation distance defaults to 30');
 assert.equal(p.ids.get('sepGap').value,'30');
 assert.equal(api.opts.sigma,60);
 p.key('keydown',{key:'+',preventDefault(){}});
 assert.equal(api.opts.sigma,70,'+ raises the radius');
 assert.equal(p.ids.get('sigma').value,'70','the slider must follow the keys');
 assert.equal(p.ids.get('sigmaV').textContent,70,'the readout must follow too');
 p.key('keydown',{key:'-',preventDefault(){}});
 p.key('keydown',{key:'-',preventDefault(){}});
 assert.equal(api.opts.sigma,50,'- lowers it');
 // the unshifted keys work as well
 p.key('keydown',{key:'=',preventDefault(){}});
 assert.equal(api.opts.sigma,60);
 p.key('keydown',{key:'_',preventDefault(){}});
 assert.equal(api.opts.sigma,50);
 // and it clamps to the slider's own range rather than running off
 for(let i=0;i<40;i++)p.key('keydown',{key:'-',preventDefault(){}});
 assert.equal(api.opts.sigma,10,'must stop at the slider minimum');
 for(let i=0;i<40;i++)p.key('keydown',{key:'+',preventDefault(){}});
 assert.equal(api.opts.sigma,160,'must stop at the slider maximum');
 // typing into a text field must not be stolen
 api.opts.sigma=60;
 const field=p.ids.get('fileName');
 p.key('keydown',{key:'+',target:{tagName:'INPUT'},preventDefault(){}});
 assert.equal(api.opts.sigma,60,'+ typed into a field must stay text');
}
console.log('Plus and minus step the drag radius, clamped to the slider range: PASS');

// Copy and paste must leave the diagram that was already on the canvas exactly
// as it was. Pasting integrates a whole curve, which is not a Reidemeister
// move; judging it as one made reconcile reject the match, and the fallback
// renumbered every crossing and re-derived its height -- so pasting beside a
// diagram silently flipped that diagram's crossings.
{
 const p=boot(),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 api.importPD('[[1,4,2,5],[3,6,4,1],[5,2,6,3]]');p.flush();
 api.view.s=1;api.view.ox=0;api.view.oy=0;
 const mark=()=>api.state.crossings.map(X=>`${X.x.toFixed(3)},${X.y.toFixed(3)}:${X.over}`).sort();
 const before=mark(),beforeC=api.analysis.c,beforeW=api.analysis.writhe;
 assert.equal(beforeC,3);
 const span=()=>{let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0;
  api.state.comps.forEach(c=>c.pts.forEach(q=>{x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y);}));
  return {x0,x1,y0,y1};};
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='lasso').click();
 const ev=(x,y,type)=>({pointerType:'mouse',pointerId:88,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
 const b=span(),m=30;
 const ring=[[b.x0-m,b.y0-m],[b.x1+m,b.y0-m],[b.x1+m,b.y1+m],[b.x0-m,b.y1+m],[b.x0-m,b.y0-m]];
 p.fire(canvas,'pointerdown',ev(ring[0][0],ring[0][1],'pointerdown'));
 for(const [x,y] of ring.slice(1))p.fire(canvas,'pointermove',ev(x,y,'pointermove'));
 p.fire(canvas,'pointerup',ev(ring[4][0],ring[4][1],'pointerup'));p.flush();
 assert(api.__sh(),'The lasso must have selected the diagram');
 p.ids.get('mCopy').click();p.flush();
 p.ids.get('mPaste').click();p.flush();
 assert.equal(api.state.comps.length,2,'Paste must add a second component');
 const after=mark(),set=new Set(after);
 const lost=before.filter(k=>!set.has(k));
 assert.equal(lost.length,0,`Pasting changed ${lost.length} of the original crossings: ${lost.slice(0,3).join(' ')}`);
 assert(api.analysis.c>beforeC,'The pasted copy must add crossings of its own');
 assert.equal(api.analysis.writhe,beforeW*2,'Two disjointly-signed copies should double the writhe');
 // and undo puts it back
 p.ids.get('undo').click();p.flush();
 assert.equal(api.state.comps.length,1);
 assert.deepEqual(mark(),before,'Undo must restore the original crossings exactly');
}
console.log('Copy and paste leaves the existing diagram untouched: PASS');

// Saving must never dead-end. Desktop Chrome and Edge report canShare({files})
// as true, so preferring the share sheet there sent every save into an OS
// dialog instead of a download: a share that failed lost the export, one that
// hung looked like a freeze, and a cancelled one did nothing at all.
(async()=>{
 const run=async(navPatch)=>{
  const p=boot(),api=p.ctx.knotLab;
  api.importPD('[[1,4,2,5],[3,6,4,1],[5,2,6,3]]');p.flush();
  let shared=0;
  Object.assign(p.ctx.navigator,navPatch(()=>shared++));
  const got=[],realCreate=p.doc.createElement;
  p.doc.createElement=t=>{const e=realCreate(t);if(t==='a')e.click=()=>got.push(e.download);return e;};
  await p.ids.get('saveBtn').onclick();
  return {shared,got};
 };
 const failing=bump=>({canShare:()=>true,
   share:()=>{bump();return Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'}));}});
 // desktop: canShare says yes, but the share sheet must not be used at all
 const desk=await run(failing);
 assert.equal(desk.shared,0,'Desktop must not open a share sheet');
 assert.equal(desk.got.length,1,'Desktop must download the file');
 assert(/\.json$/.test(desk.got[0]),'The download must be a .json file');
 // iPad: the share sheet is tried first, and a failed share still downloads
 const ipad=await run(bump=>Object.assign({userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) Safari/604.1'},failing(bump)));
 assert.equal(ipad.shared,1,'iPad should try the share sheet first');
 assert.equal(ipad.got.length,1,'A failed share must fall back to a download, not lose the export');
 // iPad: a share the user cancels is deliberate, so it must not also download
 const cancelled=await run(bump=>({userAgent:'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) Safari/604.1',
   canShare:()=>true,share:()=>{bump();return Promise.reject(Object.assign(new Error('x'),{name:'AbortError'}));}}));
 assert.equal(cancelled.shared,1);
 assert.equal(cancelled.got.length,0,'Cancelling the share sheet must not force a download');
 console.log('Saving downloads on desktop, shares only on iPhone/iPad, and never dead-ends: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});

// Worker lifecycle: cancellation and stale results cannot leak across changes/tabs.
{
 const workers=[];class FakeWorker{
  constructor(url){assert.equal(url,'./invariants-worker.js');this.terminated=false;workers.push(this);}
  postMessage(data){this.data=data;}terminate(){this.terminated=true;}
  complete(){const result=require('../dist/invariants.js').calculate(this.data.analysis);this.onmessage({data:{id:this.data.id,result}});}
 }
 const p=boot(undefined,true,FakeWorker),api=p.ctx.knotLab,button=p.ids.get('calculateInvariants');
 assert(button.disabled);api.importPD(pd);assert(!button.disabled);button.click();
 assert(button.disabled);assert(!p.ids.get('cancelInvariants').hidden);workers.at(-1).complete();
 assert.equal(p.ids.get('knotDeterminant').textContent,'3');assert.equal(p.ids.get('coloringCount').textContent,'9');
 assert.equal(p.ids.get('tricolorable').textContent,'Yes');assert.equal(p.ids.get('jonesPolynomial').textContent,'t⁻¹ + t⁻³ − t⁻⁴');
 assert(!p.ids.get('invariantResults').hidden);
 p.ids.get('mirrorBtn').click();assert(p.ids.get('invariantResults').hidden);button.click();const stale=workers.at(-1);
 api.openTab();assert(stale.terminated);stale.complete();assert(p.ids.get('invariantResults').hidden);assert(button.disabled);
 api.activateTab(api.tabs[0].id);button.click();const canceled=workers.at(-1);p.ids.get('cancelInvariants').click();assert(canceled.terminated);canceled.complete();assert(p.ids.get('invariantResults').hidden);
 button.click();workers.at(-1).complete();assert.equal(p.ids.get('jonesPolynomial').textContent,'−t⁴ + t³ + t');
 button.click();const errored=workers.at(-1);errored.onerror();assert(!button.disabled);assert(p.ids.get('invariantStatus').textContent.includes('Could not calculate'));
 // Converting changes only crossing heights, with one undo step and stale
 // invariant work canceled. Open arcs and Reidemeister counts are untouched.
 const alt=p.ids.get('makeAlternating');assert(alt.disabled,'An alternating diagram needs no conversion');
 api.state.open=openArcs([[[600,600],[650,650]]]);
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='flip').click();
 const crossing=api.state.crossings[0],ev={pointerType:'mouse',pointerId:70,clientX:crossing.x*api.view.s+api.view.ox,clientY:crossing.y*api.view.s+api.view.oy,button:0,preventDefault(){}};
 p.fire(p.ids.get('cv'),'pointerdown',ev);p.fire(p.ids.get('cv'),'pointerup',ev);
 assert(!api.analysis.alternating);assert(!alt.disabled);
 const before=api.serialize(),originalId=api.activeTabId,nextId=api.state.nextId;
 button.click();const calculating=workers.at(-1);alt.click();
 assert(calculating.terminated);calculating.complete();assert(p.ids.get('invariantResults').hidden);
 assert(api.analysis.alternating);assert(alt.disabled);assert.equal(api.state.nextId,nextId);
 const after=api.serialize();
 // Exactly one crossing changes height, and nothing about the geometry moves.
 assert.equal(after.crossings.length,before.crossings.length);
 const changedHeights=after.crossings.filter((X,i)=>JSON.stringify(X)!==JSON.stringify(before.crossings[i])).length;
 assert.equal(changedHeights,1,'Making this diagram alternating needs exactly one flip');
 for(const key of ['comps','open','crossingMemory'])assert.equal(JSON.stringify(after[key]),JSON.stringify(before[key]));
 p.ids.get('undo').click();assert(!api.analysis.alternating);assert.equal(JSON.stringify(api.serialize().crossings),JSON.stringify(before.crossings));
 p.ids.get('redo').click();assert(api.analysis.alternating);
 alt.click();p.ids.get('undo').click();assert(!api.analysis.alternating,'Already-alternating conversion must not add an undo entry');p.ids.get('redo').click();
 api.activateTab(api.tabs.find(t=>t.id!==originalId).id);assert(alt.disabled);api.activateTab(originalId);assert(api.analysis.alternating);
 for(const {f,ms} of p.timers.values())if(ms===700)f();const restored=boot(p.store.get('knot-lab:workspace'));assert(restored.ctx.knotLab.analysis.alternating);assert.equal(JSON.stringify(restored.ctx.knotLab.serialize().crossings),JSON.stringify(after.crossings));
 console.log('Make alternating: button state, minimal flips, fixed geometry, open arcs, undo/redo, tabs, autosave and canceled stale invariants: PASS');
 console.log('Invariant UI: exact results, mirror, tab switch, stale messages, cancel and retry after worker error: PASS');
}

// Inspector page navigation must reveal the PD target even from another page.
{
 const p=boot();
 p.ids.get('navSettings').click();
 assert(!p.ids.get('pageSettings').hidden);assert(p.ids.get('pageDiagram').hidden);assert(p.ids.get('pageFiles').hidden);
 p.ids.get('pdOpen').click();assert(!p.ids.get('pageFiles').hidden);assert(p.ids.get('pageSettings').hidden);
 assert.equal(p.ids.get('navFiles').getAttribute('aria-pressed'),'true');assert.equal(p.doc.activeElement,p.ids.get('pdInput'));
 assert(!p.ids.has('saveBtn2'));assert(!p.ids.has('openBtn2'));
}
// A pending native share must not replace a newer document name or clear newer edits.
(async()=>{
 const p=boot(),api=p.ctx.knotLab;api.importPD(pd);
 // the share sheet is only used on iPhone/iPad, so present as one to reach it
 let finish;p.ctx.navigator.userAgent='Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) Safari/604.1';
 p.ctx.navigator.canShare=()=>true;p.ctx.navigator.share=()=>new Promise(resolve=>finish=resolve);
 const saving=p.ids.get('saveBtn').onclick();
 const item=p.ids.get('documentTabs').children[0];item.children[0].click();const field=item.children[0];
 field.value='Renamed during export';p.fire(field,'blur',{});p.ids.get('mirrorBtn').click();
 const id=api.activeTabId;api.openTab();finish();await saving;
 const tab=api.tabs.find(t=>t.id===id);assert.equal(tab.title,'Renamed during export');assert(tab.dirty);
 api.activateTab(id);assert.equal(p.ids.get('fileName').value,'Renamed during export');
 console.log('Inspector navigation, duplicate actions removed and async export rename/edit race: PASS');
})().catch(e=>{console.error(e);process.exitCode=1});

// Hit the actual strand between vertices at high zoom, not just vertex disks.
{
 const p=boot(),api=p.ctx.knotLab,d=api.serialize();
 d.comps=[[[0,0],[100,0],[100,100],[0,100]]];api.openTab(api.deserialize(d),'segment hit');
 api.view.s=6;api.view.ox=0;api.view.oy=0;
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
 const ev=y=>({pointerType:'mouse',pointerId:53,clientX:300,clientY:y,button:0,preventDefault(){}});
 p.fire(p.ids.get('cv'),'pointerdown',ev(0));p.fire(p.ids.get('cv'),'pointermove',ev(-30));
 for(let i=0;i<4;i++)p.step();
 p.fire(p.ids.get('cv'),'pointerup',ev(-30));p.flush();
 assert.equal(api.view.oy,0,'Dragging a segment must not pan the canvas');assert(api.state.comps[0].pts.some(q=>q.y<-.1));
 p.ids.get('undo').click();assert(api.state.comps[0].pts.every(q=>q.y>=0));
}
// Queued relaxation frames cannot modify an undo, a new run or another tab.
{
 const p=boot(),api=p.ctx.knotLab;api.importPD(pd);
 const geometry=()=>JSON.stringify(api.serialize().comps),before=geometry();
 p.ids.get('smoothBtn').click();p.step();assert.notEqual(geometry(),before);
 p.ids.get('undo').click();p.flush();assert.equal(geometry(),before);
 p.ids.get('redo').click();const partial=geometry();p.flush();assert.equal(geometry(),partial);
 p.ids.get('smoothBtn').click();p.ids.get('smoothBtn').click();p.flush();assert.equal(geometry(),partial);
 p.ids.get('smoothBtn').click();p.ids.get('undo').click();p.ids.get('smoothBtn').click();p.flush();
 assert.equal(p.ids.get('smoothBtn').textContent,'Auto-relax');
 p.ids.get('smoothBtn').click();p.ids.get('newTab').click();p.flush();assert.equal(api.analysis.c,0);
}
console.log('Segment dragging at high zoom and relaxation cancel/undo/redo/restart/tab isolation: PASS');

// The near-coincident pair previously lost one crossing and blocked every drag.
for(const pointerType of ['mouse','pen','touch']) {
 const p=boot(),api=p.ctx.knotLab,d=api.serialize();
 d.comps=[[[380,210],[399,201],[400,199.999],[401,201],[420,210],[420,220],[380,220]],[[370,200],[430,200],[430,180],[370,180]]];
 api.openTab(api.deserialize(d),'crowded crossings');assert.equal(api.analysis.c,2);
 // Make the pair non-R2 by setting opposite overstrands.
 api.state.crossings[0].over=0;api.state.crossings[1].over=1;
 api.view.s=1;api.view.ox=0;api.view.oy=0;
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='move').click();
 const ev=y=>({pointerType,pointerId:54,clientX:400,clientY:y,button:0,width:1,height:1,preventDefault(){}});
 p.fire(p.ids.get('cv'),'pointerdown',ev(199.999));p.fire(p.ids.get('cv'),'pointermove',ev(185));
 for(let i=0;i<5;i++)p.step();p.fire(p.ids.get('cv'),'pointerup',ev(185));p.flush();
 assert.equal(api.analysis.c,2);assert(api.state.comps[0].pts.some(q=>q.y<195));
 p.ids.get('undo').click();assert.equal(api.analysis.c,2);assert(api.state.comps[0].pts.every(q=>q.y>=199.999));
 p.ids.get('redo').click();assert.equal(api.analysis.c,2);assert(api.state.comps[0].pts.some(q=>q.y<195));
}
console.log('Crowded crossing escape through mouse/pen/touch, undo and redo: PASS');

// Strand eraser removes a crossing-bounded arc, never its entire component.
for(const pointerType of ['mouse','pen','touch'])for(const wrap of [false,true]) {
 const p=boot(),api=p.ctx.knotLab,K=vm.runInContext('KC',p.ctx);api.importPD(pd);
 api.view.s=1;api.view.ox=0;api.view.oy=0;
 p.ids.get('palm').onchange({target:{checked:false}});
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='erase').click();
 assert.equal(p.doc.querySelectorAll('#eraseModes button').find(e=>e.dataset.erase==='strand').getAttribute('aria-pressed'),'true');
 const c=api.state.comps[0],L=c.len,cuts=api.state.crossings.flatMap(X=>X.occ.map(o=>o.s)).sort((a,b)=>a-b);
 const i=wrap?cuts.length-1:0,start=cuts[i],end=wrap?cuts[0]+L:cuts[i+1],hit=K.pointAtS(c,(start+end)/2);
 const original=JSON.stringify(api.serialize().comps),oldCrossings=api.state.crossings.map(X=>({x:X.x,y:X.y,over:X.occ[X.over]}));
 const ev=()=>({pointerType,pointerId:81,clientX:hit.x,clientY:hit.y,button:0,width:1,height:1,preventDefault(){}});
 p.fire(p.ids.get('cv'),'pointerdown',ev());
 const afterDown=JSON.stringify(api.serialize().open);
 for(let j=0;j<4;j++)p.fire(p.ids.get('cv'),'pointermove',ev());
 p.fire(p.ids.get('cv'),'pointerup',ev());p.flush();
 assert.equal(JSON.stringify(api.serialize().open),afterDown,'Repeated samples cannot cascade into neighboring strands');
 assert.equal(api.state.comps.length,0);assert.equal(api.state.open.length,1);
 const points=api.state.open[0].pts,remaining=points.slice(1).reduce((sum,q,j)=>sum+Math.hypot(q.x-points[j].x,q.y-points[j].y),0);
 assert(Math.abs(remaining-(L-(end-start)))<4.01);assert(remaining>L*.4);
 assert(oldCrossings.every(X=>api.state.memory.some(m=>Math.hypot(m.x-X.x,m.y-X.y)<1e-6&&Math.abs(m.ox*X.over.dy-m.oy*X.over.dx)<1e-6)),'Remember crossing heights for reconnection');
 const restored=api.deserialize(api.serialize());assert.equal(restored.open.length,1);
 p.ids.get('undo').click();assert.equal(JSON.stringify(api.serialize().comps),original);assert.equal(api.analysis.c,3);
 p.ids.get('redo').click();assert.equal(api.state.open.length,1);
}
// Open arcs are cut only at their own crossing boundaries; other curves survive.
{
 const p=boot(),api=p.ctx.knotLab;api.view.s=1;api.view.ox=0;api.view.oy=0;
 api.state.open=[{pts:[{x:100,y:200},{x:500,y:200}]},{pts:[{x:200,y:100},{x:200,y:300}]},{pts:[{x:400,y:100},{x:400,y:300}]}];
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='erase').click();
 const ev=x=>({pointerType:'mouse',pointerId:82,clientX:x,clientY:200,button:0,preventDefault(){}});
 p.fire(p.ids.get('cv'),'pointerdown',ev(300));p.fire(p.ids.get('cv'),'pointerup',ev(300));
 assert.equal(api.state.open.length,4);assert(api.state.open.some(s=>s.pts[0].x===200&&s.pts[0].y===100));
 const horizontal=api.state.open.filter(s=>s.pts.every(q=>q.y===200));assert.equal(horizontal.length,2);
 assert(horizontal[0].pts.at(-1).x<200);assert(horizontal[1].pts[0].x>400);
 p.ids.get('undo').click();assert.equal(api.state.open.length,3);
 // At a crossing, choose the visually upper (later drawn) vertical strand only.
 p.fire(p.ids.get('cv'),'pointerdown',ev(200));p.fire(p.ids.get('cv'),'pointerup',ev(200));
 assert(api.state.open.some(s=>s.pts[0].x===100&&s.pts.at(-1).x===500));
 assert(api.state.open.some(s=>s.pts[0].x===400&&s.pts.at(-1).y===300));
 p.ids.get('undo').click();
 // Drag across two separate strands in one gesture; one undo restores both.
 const v=(x,y)=>({...ev(x),clientY:y});
 p.fire(p.ids.get('cv'),'pointerdown',v(200,150));p.fire(p.ids.get('cv'),'pointermove',v(400,150));p.fire(p.ids.get('cv'),'pointerup',v(400,150));
 assert(api.state.open.filter(s=>s.pts[0].x===200||s.pts[0].x===400).every(s=>s.pts[0].y>200));
 p.ids.get('undo').click();assert.equal(api.state.open.length,3);
}
console.log('Strand eraser: mouse/pen/touch, cyclic arcs, stable gesture boundaries, open crossings, upper-strand hit, multi-delete, memory, JSON and undo/redo: PASS');
// Reconnect a strand-erased knot and retain a surviving crossing's height.
{
 const p=arcSession('mouse',false),api=p.ctx.knotLab,K=vm.runInContext('KC',p.ctx);api.importPD(pd);api.view.s=1;api.view.ox=0;api.view.oy=0;
 const cm=K.cloneComps(api.state.comps)[0],xs=api.state.crossings.map(X=>({x:X.x,y:X.y,over:{...X.occ[X.over]}}));
 const cut=api.state.crossings.flatMap(X=>X.occ.map(o=>o.s)).sort((a,b)=>a-b),a=cut[0],b=cut[1],hit=K.pointAtS(cm,(a+b)/2);
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='erase').click();
 const ev={pointerType:'mouse',pointerId:83,clientX:hit.x,clientY:hit.y,button:0,preventDefault(){}};
 p.fire(p.ids.get('cv'),'pointerdown',ev);p.fire(p.ids.get('cv'),'pointerup',ev);
 const rem=api.state.open[0].pts,path=[[rem.at(-1).x,rem.at(-1).y]];
 for(let s=a;s<b;s+=4){const q=K.pointAtS(cm,s);path.push([q.x,q.y]);}path.push([rem[0].x,rem[0].y]);
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();p.draw(path);
 assert.equal(api.state.open.length,0);assert.equal(api.state.comps.length,1);assert.equal(api.analysis.c,3);
 const boundary=[K.pointAtS(cm,a),K.pointAtS(cm,b)];
 const survivor=xs.find(X=>boundary.every(q=>Math.hypot(q.x-X.x,q.y-X.y)>10));assert(survivor);
 const now=api.state.crossings.find(X=>Math.hypot(X.x-survivor.x,X.y-survivor.y)<1);assert(now);
 const over=now.occ[now.over];assert(Math.abs(over.dx*survivor.over.dy-over.dy*survivor.over.dx)<.01);
 p.ids.get('undo').click();assert.equal(api.state.open.length,1);
}
// Crossing-free loops still constitute a single strand; other components survive.
{
 const p=boot(),api=p.ctx.knotLab,d=api.serialize();d.comps=[[[100,100],[200,100],[200,200],[100,200]],[[400,100],[500,100],[500,200],[400,200]]];
 api.openTab(api.deserialize(d));api.view.s=1;api.view.ox=0;api.view.oy=0;
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='erase').click();
 const ev={pointerType:'mouse',pointerId:84,clientX:150,clientY:100,button:0,preventDefault(){}};
 p.fire(p.ids.get('cv'),'pointerdown',ev);p.fire(p.ids.get('cv'),'pointerup',ev);
 assert.equal(api.state.comps.length,1);assert(api.state.comps[0].pts.every(q=>q.x>=400));
 p.ids.get('undo').click();assert.equal(api.state.comps.length,2);
}
console.log('Strand erase/rejoin preserves surviving crossing heights; isolated loops and other components: PASS');

// Research analysis/selection is read-only, shares exact invariant results and
// invalidates certificates when the finalized diagram or active tab changes.
{
 const workers=[];class ResearchWorker{
  constructor(url){this.url=url;workers.push(this);}postMessage(data){this.data=data;}terminate(){this.terminated=true;}
  complete(){this.onmessage({data:{id:this.data.id,result:require('../dist/invariants.js').calculate(this.data.analysis)}});}
  row(record){this.onmessage({data:{id:this.data.id,type:'row',record,completed:1,total:2}});}
 }
 const p=boot(undefined,false,ResearchWorker),api=p.ctx.knotLab;api.importPD(pd);p.ids.get('navResearch').click();
 const state=()=>JSON.stringify([api.state.comps,api.state.crossings,api.state.open]),before=state();
 assert.equal(api.research.record.isHomogeneousDiagram,true);assert.equal(api.research.record.certifiedKnotGenus,1);
 assert.equal(p.ids.get('researchStatus').textContent,'This diagram is homogeneous.');
 assert.equal((p.ids.get('researchGraph').innerHTML.match(/data-kind="edge"/g)||[]).length,3);
 api.research.select('circle',api.research.record.seifertCircles[0].id);assert.equal(p.doc.querySelectorAll('.views button').find(b=>b.dataset.view==='S').getAttribute('aria-pressed'),'true');
 const colorBeforePan=api.research.circleColor(0);p.doc.querySelectorAll('[data-tool]').find(b=>b.dataset.tool==='move').click();
 const panEvent={pointerType:'mouse',pointerId:90,button:0,clientX:5,clientY:50,preventDefault(){}};
 p.fire(p.ids.get('cv'),'pointerdown',panEvent);assert.equal(api.research.record.status,'ready');assert.equal(api.research.circleColor(0),colorBeforePan);
 p.fire(p.ids.get('cv'),'pointermove',{...panEvent,clientX:9});p.fire(p.ids.get('cv'),'pointerup',{...panEvent,clientX:9});assert.equal(state(),before);
 api.research.select('block','B1');assert.equal(state(),before);
 p.ids.get('researchCalculate').click();assert.equal(workers.at(-1).url,'./invariants-worker.js');assert(p.ids.get('researchCalculate').disabled);workers.at(-1).complete();
 assert.equal(api.research.record.jonesSpan,3);assert.equal(api.research.record.determinant,'3');assert.equal(api.research.record.isTrivialJones,false);
 p.ids.get('researchPick').checked=true;
 for(const pointerType of ['mouse','touch','pen']){
  p.ids.get('palm').onchange({target:{checked:false}});const x=api.state.crossings[0],e={pointerType,pointerId:32,button:0,clientX:x.x*api.view.s+api.view.ox,clientY:x.y*api.view.s+api.view.oy,preventDefault(){}};
  p.fire(p.ids.get('cv'),'pointerdown',e);p.fire(p.ids.get('cv'),'pointerup',e);assert.equal(api.research.selection.kind,'edge');assert.equal(state(),before);
 }
 p.ids.get('researchPick').checked=false;
 const flip=p.doc.querySelectorAll('[data-tool]').find(b=>b.dataset.tool==='flip');flip.click();const x=api.state.crossings[0],e={pointerType:'mouse',pointerId:1,button:0,clientX:x.x*api.view.s+api.view.ox,clientY:x.y*api.view.s+api.view.oy,preventDefault(){}};
 p.fire(p.ids.get('cv'),'pointerdown',e);p.fire(p.ids.get('cv'),'pointerup',e);
 assert.equal(api.research.record.isHomogeneousDiagram,false);assert.equal(api.research.record.certifiedKnotGenus,null);assert.equal(api.research.record.isTrivialJones,null);assert(p.ids.get('researchMeaning').textContent.includes('does NOT prove'));
 p.ids.get('undo').click();assert.deepEqual(JSON.parse(state()),JSON.parse(before));assert.equal(api.research.record.isHomogeneousDiagram,true);
 p.ids.get('researchCalculate').click();const stale=workers.at(-1);api.openTab();stale.complete();assert.equal(api.research.record,null);assert(p.ids.get('researchJSON').disabled);
 api.activateTab(api.tabs[0].id);p.ids.get('researchCalculate').click();const canceled=workers.at(-1);p.ids.get('researchCancelJones').click();canceled.complete();assert.equal(api.research.record.isTrivialJones,null);
 // A hidden Research page must never keep intercepting editing gestures.
 p.ids.get('researchPick').checked=true;p.ids.get('panelClose').click();const xx=api.state.crossings[0],old=xx.over;
 const ev={...e,clientX:xx.x*api.view.s+api.view.ox,clientY:xx.y*api.view.s+api.view.oy};p.fire(p.ids.get('cv'),'pointerdown',ev);p.fire(p.ids.get('cv'),'pointerup',ev);assert.equal(xx.over,1-old);
 p.ids.get('panelToggle').click();assert.equal(p.ids.get('researchStatus').textContent,'This diagram is not homogeneous.');p.ids.get('undo').click();
 p.ids.get('researchPick').checked=false;
 const stateBeforeBatch=state();p.ids.get('researchBatchInput').value=pd;p.ids.get('researchBatchRun').click();const batch=workers.at(-1);assert.equal(batch.url,'./research-worker.js');
 batch.row({name:'one',status:'ready',canonicalSeifertGenus:3,isHomogeneousDiagram:true,componentCount:1});p.flush();assert.equal(api.research.batchRows.length,1);
 p.ids.get('researchGenus3').click();assert.equal(api.research.filteredRows.length,1);
 p.ids.get('researchBatchCancel').click();assert(batch.terminated);batch.row({name:'stale'});assert.equal(api.research.batchRows.length,1);assert.equal(state(),stateBeforeBatch);
 assert(p.ids.get('researchBatchStatus').textContent.startsWith('Canceled'));
 console.log('Research UI: certificates, read-only graph and mouse/pen/touch picks, editing/undo, exact Jones reuse, stale/canceled work, tab isolation, hidden-panel editing and isolated batch cancellation: PASS');
}

// Open-arc crossings are visual draft crossings, not S.crossings. Clipboard
// operations must preserve them too, without adding them to knot invariants.
for(const pointerType of ['mouse','pen','touch']) {
 const p=arcSession(pointerType,false),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 const record=()=>{const {savedAt,...data}=api.serialize();return JSON.stringify(data);};
 const source={format:'knot-lab',version:1,comps:[],crossings:[],open:[[[100,200],[300,200]],[[200,100],[200,300]]],crossingMemory:[[200,200,1,0]]};
 api.openTab(api.deserialize(source),'Unfinished crossing');api.view.s=1;api.view.ox=api.view.oy=0;
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='lasso').click();
 const ev=(x,y,type)=>({pointerType,pointerId:94,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
 const gesture=points=>{p.fire(canvas,'pointerdown',ev(...points[0],'pointerdown'));for(const q of points.slice(1))p.fire(canvas,'pointermove',ev(...q,'pointermove'));p.fire(canvas,'pointerup',ev(...points.at(-1),'pointerup'));p.flush();};
 gesture([[50,50],[350,50],[350,350],[50,350],[50,50]]);
 assert(p.ids.get('selmenu').hidden,'Lasso release must leave the menu hidden');
 const original=record();p.key('keydown',{key:'c',metaKey:true});assert(p.ids.get('selmenu').hidden,'Keyboard copy must not open the menu');
 gesture([[200,200]]);assert(!p.ids.get('selmenu').hidden,'Click/tap opens the selection menu');p.ids.get('mCopy').click();assert.equal(record(),original,'Copy must be read-only');
 api.openTab();api.view.s=1;api.view.ox=api.view.oy=0;p.paths.length=0;p.key('keydown',{key:'v',metaKey:true});p.flush();assert(p.ids.get('selmenu').hidden,'Pasting must leave the new selection menu hidden');
 const dx=api.state.open[0].pts[0].x-100,dy=api.state.open[0].pts[0].y-200;
 const remembered=(x,y)=>api.state.memory.find(m=>Math.hypot(m.x-x,m.y-y)<1e-6&&Math.abs(m.ox)>.99&&Math.abs(m.oy)<.01);
 const visibleGap=(x,y)=>p.paths.some(path=>path.some(q=>q.move&&Math.abs(q.x-x)<.01&&Math.abs(q.y-y-8)<.1));
 assert(remembered(200+dx,200+dy),'Paste must retain the horizontal overstrand of the unfinished crossing');
 assert(visibleGap(200+dx,200+dy),'The pasted vertical understrand must still have a visible crossing gap');
 assert.equal(api.analysis.c,0);assert.equal(api.state.open.length,2);
 const pasted=record();p.ids.get('undo').click();assert.equal(api.state.open.length,0);p.ids.get('redo').click();assert.equal(record(),pasted);
 // Re-select after undo/redo, then move the pasted arcs away from their memory.
 gesture([[50+dx,50+dy],[350+dx,50+dy],[350+dx,350+dy],[50+dx,350+dy],[50+dx,50+dy]]);
 p.paths.length=0;gesture([[200+dx,200+dy],[260+dx,240+dy]]);
 assert(p.ids.get('selmenu').hidden,'Moving must not reopen the menu');
 assert(remembered(260+dx,240+dy),'Moving a pasted open selection must carry its crossing heights');assert(visibleGap(260+dx,240+dy));
 const moved=record();p.ids.get('undo').click();p.ids.get('redo').click();assert.equal(record(),moved);
 assert.deepEqual(JSON.parse(JSON.stringify(api.deserialize(JSON.parse(moved)).memory)),JSON.parse(JSON.stringify(api.state.memory)),'Saved open crossings must survive reloading');
 // Rotating about the crossing must replace its old direction at that point,
 // rather than letting the old memory win a nearest-position tie.
 const cx=260+dx,cy=240+dy;
 gesture([[cx-150,cy-150],[cx+150,cy-150],[cx+150,cy+150],[cx-150,cy+150],[cx-150,cy-150]]);
 const handle=api.__h();p.paths.length=0;gesture([[handle.x,handle.y],[cx-(handle.y-cy),cy+(handle.x-cx)]]);
 const rotatedGap=()=>p.paths.some(path=>path.some(pt=>pt.move&&Math.hypot(pt.x-cx+8,pt.y-cy)<.1));
 assert(p.ids.get('selmenu').hidden,'Rotating must not reopen the menu');
 assert(rotatedGap(),'Rotation must preserve the overstrand at the unchanged crossing centre');
 const scale=api.__sh();p.paths.length=0;gesture([[scale.x,scale.y],[cx+(scale.x-cx)*1.5,cy+(scale.y-cy)*1.5]]);
 assert(rotatedGap(),'Resizing must preserve the crossing after rotation');assert(Math.abs(Math.hypot(api.state.memory.at(-1).ox,api.state.memory.at(-1).oy)-1)<1e-6,'Transformed crossing directions remain normalized');

}
console.log('Unfinished crossing copy/paste and selection movement preserve heights, visual gaps, JSON and undo/redo with mouse/pen/touch: PASS');
// Include self crossings, mixed closed/open selections, cut/paste, and defaults
// not yet materialized in crossing memory; exclude unselected crossing partners.
{
 const q=Math.SQRT1_2;
 const fixtures=[
  {name:'self',comps:[],open:[[[100,100],[300,300],[100,300],[300,100]]],memory:[[200,200,q,q]],expected:[[200,200,q,q]],gaps:[[200+8*q,200-8*q]]},
  {name:'default self',comps:[],open:[[[100,100],[300,300],[100,300],[300,100]]],memory:[],expected:[[200,200,q,-q]],gaps:[[200+8*q,200+8*q]]},
  {name:'mixed',comps:[[[100,100],[300,100],[300,300],[100,300]]],open:[[[50,200],[350,200]]],memory:[[100,200,0,1],[300,200,0,1]],expected:[[100,200,0,1],[300,200,0,1]],gaps:[[108,200],[308,200]]}
 ];
 for(const fixture of fixtures)for(const cut of [false,true]) {
  const p=arcSession('mouse',false),api=p.ctx.knotLab,canvas=p.ids.get('cv');
  api.openTab(api.deserialize({format:'knot-lab',version:1,comps:fixture.comps,crossings:[],open:fixture.open,crossingMemory:fixture.memory}),fixture.name);api.view.s=1;api.view.ox=api.view.oy=0;
  p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='lasso').click();
  const ev=(x,y,type)=>({pointerType:'mouse',pointerId:95,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1,type,preventDefault(){}});
  const ring=[[20,50],[380,50],[380,350],[20,350],[20,50]];
  p.fire(canvas,'pointerdown',ev(...ring[0],'pointerdown'));for(const point of ring.slice(1))p.fire(canvas,'pointermove',ev(...point,'pointermove'));p.fire(canvas,'pointerup',ev(...ring.at(-1),'pointerup'));p.flush();
  p.key('keydown',{key:cut?'x':'c',metaKey:true});if(cut){assert.equal(api.state.comps.length,0);assert.equal(api.state.open.length,0);p.ids.get('undo').click();assert.equal(api.state.open.length,fixture.open.length);}
  api.openTab();api.view.s=1;api.view.ox=api.view.oy=0;p.paths.length=0;p.key('keydown',{key:'v',metaKey:true});p.flush();
  const dx=api.state.open[0].pts[0].x-fixture.open[0][0][0],dy=api.state.open[0].pts[0].y-fixture.open[0][0][1];
  for(const [x,y,ox,oy] of fixture.expected)assert(api.state.memory.some(m=>Math.hypot(m.x-x-dx,m.y-y-dy)<1e-6&&Math.abs(m.ox*oy-m.oy*ox)<1e-6),fixture.name+' crossing height');
  for(const [x,y] of fixture.gaps)assert(p.paths.some(path=>path.some(pt=>pt.move&&Math.hypot(pt.x-x-dx,pt.y-y-dy)<.1)),fixture.name+' rendered crossing gap');
  assert.equal(api.state.comps.length,fixture.comps.length);assert.equal(api.state.open.length,fixture.open.length);assert.equal(api.analysis.c,0);
  if(fixture.name==='mixed') {
   p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='draw').click();p.draw([[350,200],[400,200],[400,450],[0,450],[0,200],[50,200]].map(([x,y])=>[x+dx,y+dy]));
   assert.equal(api.state.open.length,0);assert.equal(api.analysis.c,2);for(const X of api.state.crossings)assert(Math.abs(X.occ[X.over].dy)>.99,'Pasted closed strand stays over after closing the copied open arc');
  }
 }
 const p=arcSession('mouse',false),api=p.ctx.knotLab,canvas=p.ids.get('cv');
 api.openTab(api.deserialize({format:'knot-lab',version:1,comps:fixtures[2].comps,crossings:[],open:fixtures[2].open,crossingMemory:fixtures[2].memory}));api.view.s=1;api.view.ox=api.view.oy=0;
 p.doc.querySelectorAll('[data-tool]').find(e=>e.dataset.tool==='lasso').click();p.doc.querySelectorAll('#lassoModes button').find(e=>e.dataset.lasso==='curve').click();
 const ev=(x,y,type)=>({pointerType:'mouse',pointerId:96,clientX:x,clientY:y,button:0,type,preventDefault(){}});
 const ring=[[20,180],[380,180],[380,220],[20,220],[20,180]];p.fire(canvas,'pointerdown',ev(...ring[0],'pointerdown'));for(const point of ring.slice(1))p.fire(canvas,'pointermove',ev(...point,'pointermove'));p.fire(canvas,'pointerup',ev(...ring.at(-1),'pointerup'));
 p.ids.get('mCopy').click();api.openTab();p.ids.get('mPaste').click();assert.equal(api.state.comps.length,0);assert.equal(api.state.open.length,1);assert.equal(api.state.memory.length,0,'Crossings with unselected curves must not enter the clipboard');
}
console.log('Clipboard preserves explicit/default self crossings and mixed closed/open heights, cut/keyboard paste and later closure; unselected partners stay excluded: PASS');

// Personal controls survive reopening independently of saved diagrams.
{
 const key='knot-lab:preferences',p=boot(),api=p.ctx.knotLab;
 const check=(p,id,value)=>{const el=p.ids.get(id);el.checked=value;el.onchange({target:el});};
 const slide=(id,value)=>{const el=p.ids.get(id);el.value=String(value);el.oninput({target:el});};
 const flags={under:true,arrows:true,signs:true,adSigns:false,adFill:false,grid:false,autoClose:true,cornerFix:false,separate:false,penOnly:true,palm:false,autoPen:false,fingerDrag:false};
 for(const [id,value]of Object.entries(flags))check(p,id,value);
 slide('sigma',95);p.key('keydown',{key:'+'});const radius=api.opts.sigma;assert(radius>95,'Keyboard changes persist too');
 slide('sepGap',48);slide('eraseSize',56);slide('adSolid',37);
 p.doc.querySelectorAll('#lassoModes button').find(b=>b.dataset.lasso==='region').click();
 p.doc.querySelectorAll('#lassoShapes button').find(b=>b.dataset.shape==='rect').click();
 p.doc.querySelectorAll('#eraseModes button').find(b=>b.dataset.erase==='precise').click();
 api.importPD(pd);const geometry=JSON.stringify(api.serialize().comps);
 for(const {f,ms}of p.timers.values())if(ms===700)f();const workspace=p.store.get('knot-lab:workspace');
 const saved=p.store.get(key),r=boot(workspace,false,undefined,saved),opts=r.ctx.knotLab.opts;
 assert.equal(r.ctx.knotLab.analysis.c,3);assert.equal(JSON.stringify(r.ctx.knotLab.serialize().comps),geometry);
 assert.equal(opts.sigma,radius);assert.equal(r.ids.get('sigma').value,String(radius));assert.equal(r.ids.get('sigmaV').textContent,radius);
 for(const [id,value]of Object.entries(flags))assert.equal(r.ids.get(id).checked,value,id+' restored');
 for(const [id,value]of Object.entries({sepGap:48,eraseSize:56,adSolid:.37}))assert.equal(opts[id],value);
 assert.equal(r.ids.get('adSolid').value,'37');assert.equal(r.ids.get('adSolidV').textContent,'37%');assert.equal(r.ids.get('sepGapV').textContent,48);
 assert(!r.ids.get('eraseSizeWrap').hidden);
 for(const [group,data,value]of [['lassoModes','lasso','region'],['lassoShapes','shape','rect'],['eraseModes','erase','precise']]){
  const active=r.doc.querySelectorAll('#'+group+' button').filter(b=>b.getAttribute('aria-pressed')==='true');assert.equal(active.length,1);assert.equal(active[0].dataset[data],value);
 }
 r.ctx.knotLab.openTab();r.ids.get('undo').click();assert.equal(opts.sigma,radius);assert.equal(opts.lassoShape,'rect');
 assert(!('preferences' in r.ctx.knotLab.serialize()),'Personal settings must not enter shared diagram files');
 assert.deepEqual(Object.keys(JSON.parse(saved).input).sort(),['autoPen','fingerDrag','palm','penOnly'],'Never store pointer IDs or pen detection state');
 check(p,'autosave',false);assert(!p.store.has('knot-lab:workspace'));assert(p.store.has(key),'Disabling diagram autosave keeps preferences');
 const off=boot(undefined,true,undefined,p.store.get(key));assert(!off.ids.get('autosave').checked);assert.equal(off.ids.get('saveStatus').textContent,'Autosave off');assert.equal(off.ctx.knotLab.opts.sigma,radius);
 off.ctx.knotLab.importPD(pd);for(const {f,ms}of off.timers.values())if(ms===700)f();assert(!off.store.has('knot-lab:workspace'),'Autosave remains disabled after reload');
 check(off,'autosave',true);for(const {f,ms}of off.timers.values())if(ms===700)f();assert(off.store.has('knot-lab:workspace'));
 assert.equal(JSON.parse(off.store.get(key)).autosave,true);
 // Partial old records, corrupt JSON, unsupported versions and wrong values
 // must not prevent startup or replace unrelated settings with unsafe values.
 for(const bad of ['{','null','[]',JSON.stringify({version:99,options:{sigma:150}})]){
  const b=boot(undefined,true,undefined,bad);assert.equal(b.ctx.knotLab.opts.sigma,60);assert.equal(b.ctx.knotLab.opts.autoClose,false);assert.equal(b.ctx.knotLab.opts.lassoShape,'free');
 }
 const invalid=boot(undefined,true,undefined,JSON.stringify({version:1,options:{sigma:'110',sepGap:999,eraseSize:-10,adSolid:0,adFill:'false',grid:false,lassoShape:'ellipse',lassoMode:'all',eraseMode:'everything'},input:{penOnly:'true',palm:0},autosave:'false'}));
 assert.equal(invalid.ctx.knotLab.opts.grid,false,'Valid settings survive beside invalid ones');
 for(const [id,value]of Object.entries({sigma:60,sepGap:30,eraseSize:24,adSolid:1,adFill:true,lassoShape:'free',lassoMode:'curve',eraseMode:'strand'}))assert.equal(invalid.ctx.knotLab.opts[id],value);
 assert.equal(invalid.ids.get('penOnly').checked,false);assert.equal(invalid.ids.get('palm').checked,true);assert.equal(invalid.ids.get('autosave').checked,true);
 const blocked=boot(undefined,true,undefined,undefined,{getItem(){throw Error('Blocked')},setItem(){throw Error('Quota')},removeItem(){throw Error('Blocked')}});
 assert.equal(blocked.ctx.knotLab.opts.sigma,60);check(blocked,'adFill',false);blocked.key('keydown',{key:'+'});assert.equal(blocked.ctx.knotLab.opts.adFill,false);assert(blocked.ctx.knotLab.opts.sigma>60);blocked.ctx.knotLab.importPD(pd);assert.equal(blocked.ctx.knotLab.analysis.c,3);
}
console.log('Device preferences restore controls and values, survive disabled autosave, stay outside documents, validate saved data and tolerate unavailable storage: PASS');

// A menu-only click must neither consume an undo step nor destroy redo.
{
 const p=arcSession('mouse',false),api=p.ctx.knotLab,cv=p.ids.get('cv');api.importPD(pd);api.view.s=1;api.view.ox=api.view.oy=0;
 const initial=api.analysis.writhe;p.ids.get('mirrorBtn').click();const mirrored=api.analysis.writhe;p.ids.get('undo').click();assert.equal(api.analysis.writhe,initial);
 p.doc.querySelectorAll('[data-tool]').find(b=>b.dataset.tool==='lasso').click();
 p.doc.querySelectorAll('#lassoShapes button').find(b=>b.dataset.shape==='rect').click();
 const pts=api.state.comps.flatMap(c=>c.pts),xs=pts.map(q=>q.x),ys=pts.map(q=>q.y),lo=[Math.min(...xs)-30,Math.min(...ys)-30],hi=[Math.max(...xs)+30,Math.max(...ys)+30],center=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2];
 const ev=([x,y])=>({pointerType:'mouse',pointerId:101,clientX:x,clientY:y,button:0,preventDefault(){}});
 p.fire(cv,'pointerdown',ev(lo));p.fire(cv,'pointermove',ev(hi));p.fire(cv,'pointerup',ev(hi));assert(p.ids.get('selmenu').hidden);
 p.fire(cv,'pointerdown',ev(center));p.fire(cv,'pointerup',ev(center));assert(!p.ids.get('selmenu').hidden);
 p.ids.get('redo').click();assert.equal(api.analysis.writhe,mirrored,'Opening the menu preserves redo');
 p.ids.get('undo').click();assert.equal(api.analysis.writhe,initial,'Menu tap adds no undo step');
}
console.log('Click-to-open lasso menu leaves undo and redo history intact: PASS');

// Foreground frames restore the original small-step deformation and catch up
// before painting; background tasks still yield quickly to input.
for(const useTasks of [false,true]){
 const pending=[];
 class Channel { constructor(){this.port1={onmessage:null};this.port2={postMessage:data=>pending.push(()=>this.port1.onmessage({data}))};} }
 const p=boot(undefined,true,undefined,undefined,undefined,useTasks?Channel:undefined),api=p.ctx.knotLab,K=vm.runInContext('KC',p.ctx),cv=p.ids.get('cv');
 const next=()=>useTasks?pending.shift()?.():p.step();
 const circle=Array.from({length:96},(_,i)=>[250+150*Math.cos(i*2*Math.PI/96),250+150*Math.sin(i*2*Math.PI/96)]);
 api.openTab(api.deserialize({format:'knot-lab',version:1,comps:[circle],crossings:[],open:[]}),'Drag budget');
 api.opts.cornerFix=false;api.opts.separate=false;api.view.s=1;api.view.ox=api.view.oy=0;
 p.doc.querySelectorAll('[data-tool]').find(b=>b.dataset.tool==='move').click();
 p.doc.querySelectorAll('.views button').find(b=>b.dataset.view==='AD').click();p.flush();
 let clock=1000,attempts=0,decompositions=0,styles=0;
 p.ctx.performance={now:()=>clock};
 const attempt=K.attemptStep,decompose=K.decompose,style=p.ctx.getComputedStyle;
 K.attemptStep=(...args)=>{assert(!args[2]?.continuous);attempts++;const r=attempt(...args);clock+=4;return r;};
 K.decompose=(...args)=>{decompositions++;return decompose(...args);};
 p.ctx.getComputedStyle=(...args)=>{styles++;return style(...args);};
 const ev=(x,y,type='pointermove')=>({pointerType:'mouse',pointerId:101,clientX:x,clientY:y,button:0,type,preventDefault(){}});
 const start=JSON.stringify(api.serialize().comps),u=api.state.comps[0].pts[0].u;
 p.fire(cv,'pointerdown',ev(400,250,'pointerdown'));p.flush();
 assert.equal(attempts,0,'A settled grip must stop without testing no-op moves');
 p.fire(cv,'pointermove',ev(600,250));p.step();
 assert.equal(attempts,10,'A foreground frame catches up within the 40ms guard');
 if(useTasks)assert.equal(pending.length,1,'Unfinished work continues in one queued task');
 const cm=api.state.comps[0],grip=cm.pts[K.indexOfU(cm,u)];
 assert(Math.abs(grip.x-425)<1e-7,'Foreground movement retains 2.5-unit validated increments');
 assert.equal(decompositions,0,'Neither the panel nor AD paint computes decomposition during dragging');
 assert.equal(styles,1,'A drag paint shares a single computed-style lookup');
 if(useTasks){
  next();assert.equal(attempts,12,'A background continuation uses the short 6ms budget');
  assert.equal(styles,1,'Continuation tasks defer painting to a display frame');
  assert.equal(p.ctx.knotLab.analysis.c,K.analyze(api.state.comps,api.state.crossings).c,'Analysis stays current before the deferred paint');
  p.fire(cv,'pointermove',ev(440,250));
  p.step();assert.equal(styles,2,'The deferred paint actually runs on the next display frame');
  assert.equal(attempts,16,'A display frame integrates fresh input before painting instead of waiting behind a message');
  const held=api.state.comps[0].pts[K.indexOfU(api.state.comps[0],u)];
  assert(Math.abs(held.x-440)<1e-7,'New input reaches the grip even when paint runs before a pending message');
  assert.deepEqual(p.arcs.at(-1).slice(0,2),[held.x,held.y],'Deferred paint shows the current grip');
  next();assert.equal(attempts,16,'The preempted message cannot duplicate the frame work');
 }
 assert.equal(api.analysis.c,K.analyze(api.state.comps,api.state.crossings).c,'Analysis remains current on every painted frame');
 // Stop at a topology barrier, then prove that a stationary pointer is idle.
 p.fire(cv,'pointermove',ev(650,250));
 const under=[];K.attemptStep=(s,mutator,opt)=>{attempts++;under.push(opt.under);clock+=4;return {ok:false,reason:'R3'};};
 next();const stopped=attempts;p.flush();assert.equal(attempts,stopped,'A blocked target is not retried every animation frame');
 p.key('keydown',{key:'Shift'});p.step();assert.equal(attempts,stopped+1);assert.equal(under.at(-1),true,'Shift wakes a blocked drag with the new height');p.flush();
 p.key('keyup',{key:'Shift'});p.step();assert.equal(under.at(-1),false);
 const n=attempts;p.key('keydown',{key:'+'});p.step();assert.equal(attempts,n+1,'Radius changes wake a blocked drag');
 p.fire(cv,'pointermove',ev(590,255));p.step();assert.equal(attempts,n+2,'A new pointer target wakes a blocked drag');
 K.attemptStep=attempt;
 p.fire(cv,'pointermove',ev(610,250));p.step();
 if(useTasks)assert.equal(pending.length,1);
 const paintsBeforeRelease=styles;
 p.fire(cv,'pointerup',ev(590,255,'pointerup'));const finished=JSON.stringify(api.serialize().comps);
 assert.equal(styles-paintsBeforeRelease,1,'Release paints the final cleanup once, without an invisible intermediate paint');
 if(useTasks)next();p.flush();assert.equal(JSON.stringify(api.serialize().comps),finished,'A queued continuation cannot move the strand after release');
 assert(decompositions>0,'Release refreshes the decomposition panel');
 p.ids.get('undo').click();assert.equal(JSON.stringify(api.serialize().comps),start,'Budgeted substeps and release cleanup remain one undo action');
 p.ids.get('redo').click();const released=JSON.stringify(api.serialize().comps);p.flush();assert.equal(JSON.stringify(api.serialize().comps),released,'Queued frames cannot edit a released drag');
}
console.log('Drag budget, small validated steps, live analysis, deferred decomposition, frame styles, idle/blocked sleep, Shift/radius wakeup and undo: PASS');

// A fast pointer can cover hundreds of units in one frame. Do not impose a
// distance-per-frame cap when the original validated steps fit the work guard.
for(const pointerType of ['mouse','pen','touch']){
 const pending=[];
 class Channel {constructor(){this.port1={};this.port2={postMessage:data=>pending.push(()=>this.port1.onmessage({data}))};}}
 const p=boot(undefined,true,undefined,undefined,undefined,Channel),api=p.ctx.knotLab,K=vm.runInContext('KC',p.ctx),cv=p.ids.get('cv');
 const circle=Array.from({length:96},(_,i)=>[250+150*Math.cos(i*2*Math.PI/96),250+150*Math.sin(i*2*Math.PI/96)]);
 api.openTab(api.deserialize({format:'knot-lab',version:1,comps:[circle],crossings:[],open:[]}));
 api.opts.cornerFix=false;api.opts.separate=false;api.view.s=1;api.view.ox=api.view.oy=0;
 p.doc.querySelectorAll('[data-tool]').find(b=>b.dataset.tool==='move').click();p.flush();
 const ev=(x,type)=>({pointerType,pointerId:81,clientX:x,clientY:250,button:0,type,preventDefault(){}}),grip=()=>api.state.comps[0].pts[K.indexOfU(api.state.comps[0],0)].x;
 const start=JSON.stringify(api.serialize().comps);
 let clock=1000;const attempt=K.attemptStep;p.ctx.performance={now:()=>clock};
 K.attemptStep=(...args)=>{assert(!args[2]?.continuous);const r=attempt(...args);clock+=0.05;return r;};
 p.fire(cv,'pointerdown',ev(400,'pointerdown'));
 // Slow input must not install a cap that throttles a later fast sweep.
 for(let x=401;x<=404;x++){
  p.fire(cv,'pointermove',ev(x,'pointermove'));p.step();
  assert(Math.abs(grip()-x)<1e-7);while(pending.length)pending.shift()();p.flush();
 }
 p.fire(cv,'pointermove',ev(700,'pointermove'));p.step();
 assert(Math.abs(grip()-700)<1e-7,'A clear fast sweep reaches the pointer in one frame: '+pointerType);
 assert.equal(pending.length,1);
 p.fire(cv,'pointerup',ev(730,'pointerup'));assert(Math.abs(grip()-730)<1e-7,'Release uses its own final coordinates: '+pointerType+' '+grip());
 p.fire(cv,'pointerdown',ev(730,'pointerdown'));p.fire(cv,'pointermove',ev(780,'pointermove'));
 const beforeOld=JSON.stringify(api.serialize().comps);pending.shift()();
 assert.equal(JSON.stringify(api.serialize().comps),beforeOld,'A stale continuation cannot advance the next gesture');
 p.step();assert(Math.abs(grip()-780)<1e-7,'The new gesture retains its scheduled frame');
 p.fire(cv,'pointerup',ev(790,'pointerup'));assert(Math.abs(grip()-790)<1e-7);
 while(pending.length)pending.shift()();p.flush();
 p.ids.get('undo').click();assert(Math.abs(grip()-730)<1e-7);p.ids.get('undo').click();assert.equal(JSON.stringify(api.serialize().comps),start);
}
console.log('Fast mouse/pen/touch drags track the target, use release coordinates and isolate queued work between gestures: PASS');

// Replay the pre-optimization drag recipe, including default smoothing. The
// scheduler may divide the work differently, but must not change deformation.
for(const dense of [false,true]){
 const pending=[];
 class Channel {constructor(){this.port1={};this.port2={postMessage:data=>pending.push(()=>this.port1.onmessage({data}))};}}
 const p=boot(undefined,true,undefined,undefined,undefined,Channel),api=p.ctx.knotLab,K=vm.runInContext('KC',p.ctx),cv=p.ids.get('cv');
 const circle=Array.from({length:96},(_,i)=>[250+150*Math.cos(i*2*Math.PI/96),250+150*Math.sin(i*2*Math.PI/96)]);
 api.openTab(dense?K.fromCurves3D([K.torusCurve(9,11,2,1.15)],1100):api.deserialize({format:'knot-lab',version:1,comps:[circle],crossings:[],open:[]}));
 api.opts.separate=false;api.view.s=1;api.view.ox=api.view.oy=0;assert.equal(api.opts.cornerFix,true);
 p.doc.querySelectorAll('[data-tool]').find(b=>b.dataset.tool==='move').click();p.flush();
 const origin={...api.state.comps[0].pts[dense?100:0]},reference={comps:K.cloneComps(api.state.comps),crossings:K.cloneCrossings(api.state.crossings),nextId:api.state.nextId};let u=origin.u;
 const packed=s=>JSON.stringify({comps:s.comps,crossings:K.cloneCrossings(s.crossings),nextId:s.nextId}),initial=packed(api.state);
 const ev=(type,x,y)=>({pointerType:'mouse',pointerId:91,clientX:x,clientY:y,button:0,type,preventDefault(){}});
 const drain=()=>{let n=0;for(;n<1000;n++){p.flush();if(!pending.length)break;pending.shift()();}assert(n<1000,'The grip must settle or stop at a legal barrier');};
 let clock=1000;const attempt=K.attemptStep;p.ctx.performance={now:()=>clock};
 K.attemptStep=(...args)=>{const r=attempt(...args);clock+=4;return r;};
 p.fire(cv,'pointerdown',ev('pointerdown',origin.x,origin.y));drain();
 for(const [ox,oy]of [[1,0],[2,0],[4,0],[300,0],[300,300],[0,300],[-200,-150],[300,0]]){
  const x=origin.x+ox,y=origin.y+oy;let count=0;
  for(;count<2000;count++){
   const cm=reference.comps[0],g=cm.pts[K.indexOfU(cm,u)],dx=x-g.x,dy=y-g.y,d=Math.hypot(dx,dy);if(d<.8)break;
   const st=Math.min(2.5,d),r=attempt(reference,comps=>{
    const cm=comps[0],gi=K.indexOfU(cm,u);K.moveWeighted(cm,gi,dx/d*st,dy/d*st,60);
    const gs=cm.cum[gi];K.smoothCorners(cm.pts,true,{angle:.5,iters:1,strength:.5,mask:i=>K.sDist(cm,cm.cum[i],gs)<180?1:0});
   },{under:false,weight:o=>{if(o.c!==0)return 0;const cm=reference.comps[0],dd=K.sDist(cm,o.s,K.arcPosOfU(cm,u));return Math.exp(-dd*dd/(2*60*60));}});
   if(!r.ok)break;u=reference.comps[0].pts[K.indexOfU(reference.comps[0],u)].u;
  }
  assert(count<2000,'Original deformation converges');
  p.fire(cv,'pointermove',ev('pointermove',x,y));drain();
  assert.equal(packed(api.state),packed(reference),'Default smoothing, crossings and IDs match the old trajectory: '+dense+' '+ox+','+oy);
 }
 p.fire(cv,'pointerup',ev('pointerup',origin.x+300,origin.y));drain();p.ids.get('undo').click();assert.equal(packed(api.state),initial);
}
console.log('Default-smoothed circle and 88-crossing direction/reversal traces exactly match original drag geometry, crossings and IDs: PASS');

// Deferred decomposition must refresh even when relaxing stops without a
// geometry edit: the stop button and an empty-canvas pan both take this path.
for(const interrupt of ['button','pan']){
 const p=boot(),api=p.ctx.knotLab,K=vm.runInContext('KC',p.ctx);api.importPD(pd);p.flush();
 let calls=0;const decompose=K.decompose;K.decompose=(...args)=>{calls++;return decompose(...args);};
 p.ids.get('relaxMove').click();p.step();
 assert(p.ids.get('adNote').textContent.startsWith('Editing'));
 assert.equal(calls,0,'Relax frames defer decomposition');
 if(interrupt==='button')p.ids.get('relaxMove').click();
 else {
  const cv=p.ids.get('cv'),ev={pointerType:'mouse',pointerId:66,button:0,clientX:-5000,clientY:-5000,preventDefault(){}};
  p.fire(cv,'pointerdown',ev);p.step();p.fire(cv,'pointerup',ev);
 }
 p.flush();assert(calls>0,'Stopping relaxation must recompute the current decomposition');
 assert(!p.ids.get('adNote').textContent.startsWith('Editing'),'The editing message must clear on '+interrupt);
 assert.equal(p.ids.get('smoothBtn').textContent,'Auto-relax');
}
console.log('Stopping Auto-relax by button or pan refreshes deferred decomposition: PASS');
