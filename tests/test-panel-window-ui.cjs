'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const {target}=require('./fixtures/upstream-fixtures.cjs');
const css=fs.readFileSync('dist/upstream-1.0.7/index-CbmlPvlT.css','utf8')
 .replace(/\[data-v-[a-f0-9]+\]/g,'').replace(/url\([^)]+\)/g,'none');
const src=fs.readFileSync('dist/migration-'+target+'/index-BgjmWemv.js','utf8');
function part(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert(start>=0&&end>start);return src.slice(start,end)}
const script=part('function __wtPanelRect','export {__wtPanelWindow')+part('const __wtPanelLayout=','export {__wtPanelLayout}')+part('function __wtMountSelectPopovers','if(typeof document')+
 `const inventoryRender=`+part('function render(h,model){\n    __wtPanelLayout.styles();','  return {image,preview,owned')+';';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
 const page=await browser.newPage({viewport:{width:1100,height:760}});
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.route('http://tauri.localhost/',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><style>${css}</style>
 <div id="app"><main class="panel-window-root"><div class="module-panel">
 <div class="tab-bar"><button class="tab-btn">Settings</button></div>
 <div class="module-content"><div class="module-block role-panel">
 <div class="panel-content"><div class="preset-content"><div class="preset-preview"><div class="preset-preview-main"></div><button class="common-btn preset-save-button">Save</button></div></div>
 <div class="atlas-content"><div class="atlas-tab"></div>
 <div class="atlas-select"><div class="select-item"><div class="select-input">Filter</div><div class="select-option"><div class="select-option-item">Item</div></div></div></div>
 <div class="atlas-group-list"><section class="atlas-section"><div class="atlas-list atlas-list--virtual" style="height:5000px"><div class="atlas-list--virtual-window" style="top:12px">${'<div class="atlas-item"></div>'.repeat(30)}</div></div></section></div>
 </div></div></div></div></div></main></div>`}));
 await page.goto('http://tauri.localhost/');
 await page.exposeFunction('resizeTest',size=>page.setViewportSize(size));
 await page.addScriptTag({content:script});
 await page.evaluate(async()=>{
  window.PhysicalSize=class{constructor(width,height){Object.assign(this,{width,height})}};
  window.PhysicalPosition=class{constructor(x,y){Object.assign(this,{x,y})}};
  const primary={position:{x:0,y:0},size:{width:1920,height:1080},scaleFactor:1};
  const second={position:{x:-2560,y:0},size:{width:2560,height:1440},scaleFactor:2};
  window.currentMonitor=async()=>primary;
  window.availableMonitors=async()=>[primary,second];
  window.pos={x:220,y:80};
  window.win={outerPosition:async()=>pos,onMoved:async fn=>{window.moved=fn;return ()=>{}},setMinSize:async()=>{},setPosition:async p=>{window.pos=p},setSize:async size=>resizeTest({...size})};
  window.panel=__wtPanelWindow(win);
  await panel.open();
  function h(tag,props,children){
   const node=document.createElement(tag);
   for(const [k,v] of Object.entries(props||{}))if(typeof v==='string')node.setAttribute(k,v);
   if(children)node.append(...[children].flat());return node;
  }
  const card=inventoryRender(h,{label:{value:'分享库存长图'},lowMemory:{value:false},busy:{value:false}});
  document.querySelector('.role-panel').prepend(card);
  __wtMountSelectPopovers(document);
 });
 for(const [width,height] of [[1100,760],[880,608],[1375,950],[660,456],[1200,790],[1640,1180]]){
  await page.setViewportSize({width,height});
  await page.waitForFunction(([w,h])=>Math.abs(+document.body.style.zoom-Math.min(w/1100,h/760))<.001,[width,height],{timeout:3000});
  const m=await page.evaluate(()=>{
   const r=s=>document.querySelector(s).getBoundingClientRect();
   const row=[...document.querySelectorAll('.atlas-item')].map(i=>i.getBoundingClientRect());
   const second=row.find(i=>i.top>row[0].top+5);
   const z=+document.body.style.zoom;
   return {z,w:r('.module-panel').width,h:r('.module-panel').height,bottom:second.bottom,viewport:r('.atlas-section').bottom,icon:row[0].height,toolbar:r('.wt-ui-feature').bottom,preview:r('.preset-content').top,normalized:__wtPanelRect(document.querySelector('.atlas-item')).height};
  });
  console.log(width,height,m);
  assert(Math.abs(m.w-width)<2&&Math.abs(m.h+4*m.z-height)<2);
  assert(m.bottom<=m.viewport+1&&m.toolbar<=m.preview);
  assert(Math.abs(m.icon-139*m.z)<1&&Math.abs(m.normalized-139)<1);
  await page.evaluate(()=>document.querySelector('.select-item').classList.add('select-item--open'));
  await page.waitForTimeout(60);
  assert(await page.evaluate(()=>{
   const b=document.querySelector('.select-option').getBoundingClientRect(),a=document.querySelector('.select-input').getBoundingClientRect();
   return b.height>0&&Math.abs(a.left-b.left)<3&&b.top>=a.bottom-1&&b.bottom<=innerHeight;
  }),'filter placement');
  await page.evaluate(()=>document.querySelector('.select-item').classList.remove('select-item--open'));
 }
 await page.keyboard.press('Control+0');
 await page.waitForTimeout(260);
 assert.equal(await page.evaluate(()=>innerWidth),1100);
 await page.evaluate(()=>{window.pos={x:310,y:170};moved()});
 await page.waitForTimeout(240);
 await page.evaluate(async()=>{window.pos={x:0,y:0};await panel.open()});
 assert.deepEqual(await page.evaluate(()=>({...pos})),{x:310,y:170});
 await page.evaluate(async()=>{
  localStorage.setItem('wt-panel-bounds-v1',JSON.stringify({x:-2510,y:10,width:880,height:608}));
  await panel.open();
 });
 assert.equal(await page.evaluate(()=>innerWidth),1760);
 await page.evaluate(async()=>{window.availableMonitors=async()=>[await currentMonitor()];await panel.open()});
 assert.equal(await page.evaluate(()=>pos.x),0);
 await page.evaluate(()=>panel.close());
 assert.deepEqual(errors,[]);
 console.log('Panel scale, two full inventory rows, popover, position restore, DPI and removed monitor passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
