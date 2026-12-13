const {fixturePath,v106}=require('./fixtures/upstream-fixtures.cjs');
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{babelParse,traverse}=require('playwright/lib/transform/babelBundle');
const common=fs.readFileSync(fixturePath('dist/migration-1.0.3.4/index-CuzHFfJW.js'),'utf8'),settings=fs.readFileSync(fixturePath('dist/migration-1.0.3.4/index-CiT_jZa7.js'),'utf8');let moduleCode;
traverse(babelParse(common,'c.js',true),{VariableDeclaration(p){if(p.node.declarations.some(d=>d.id.name==='__wtAutoEmotes'))moduleCode=common.slice(p.node.start,p.node.end)}});
if(!v106)assert(settings.includes('__wtAutoEmotes.renderSettings(e,__wtEmoteMode)'));
else assert(!moduleCode&&!settings.includes('__wtAutoEmotes.renderSettings'),'Only the official probability control should be active');
const runtime=require('./fixtures/vue-runtime-fixture.cjs')(common,['ref','createVNode']);const out=process.env.WUWA_TEST_DISTRIBUTION_DIR||'dist/local-1.0.3.4';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});try{const page=await browser.newPage({viewport:{width:440,height:320}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('http://auto-emote.test/**',r=>r.fulfill({contentType:'text/html',body:'<meta charset="utf-8"><style>body{margin:0;padding:18px;box-sizing:border-box;background:#f7f3ed;font:14px "Microsoft YaHei",sans-serif}#app{padding:8px 18px;background:#fff8e9;border-radius:16px}</style><div id="app"></div>'}));await page.goto('http://auto-emote.test/');await page.addScriptTag({content:'(()=>{'+runtime+'})()'});if(v106){
 // Exercise the official 1.0.6 setting and its actual save/emit handler.
 let range,handler;
 traverse(babelParse(settings,'settings.js',true),{
  CallExpression(p){
   const n=p.node;
   if(n.arguments[0]?.value==='input'&&n.arguments[1]?.properties?.some(v=>v.value?.value==='random-emote-probability-tip')){
    assert(!range);range=settings.slice(n.start,n.end);
    const event=n.arguments[1].properties.find(v=>v.key?.name==='onInput');
    const fn=p.scope.getBinding(event.value.name).path.node;
    handler=settings.slice(fn.start,fn.end);
   }
  }
 });
 assert(range&&handler);
 const max=Number(common.match(/RANDOM_EMOTE_PROBABILITY_MAX=(\d+)/)[1]);
 const initial=Number(common.match(/randomEmoteProbability:(\d+)/)[1]);
 await page.addScriptTag({content:`
  const {createVNode:e,ref:y}=__vue, p=v=>v, t=k=>k, R=f=>f, Ce=v=>v;
  const __wu106_10889=y(${initial}),cn=${max},__wu106_19872=[],__wu106_9109=['value','max','aria-label','aria-valuetext'];
  const h={get value(){return __wu106_10889.value+'%'}};
  window.saved=[];window.events=[];
  function __wu104_785(next){saved.push(next);return next}
  function Un(v){events.push(v)}
  ${handler}
  __vue.createApp({render:()=>${range}}).mount('#app');
 `});
 const slider=page.getByRole('slider',{name:'setting_random_emote_on_input'});
 assert.equal(await slider.inputValue(),String(initial));
 assert.equal(await slider.getAttribute('max'),String(max));
 for(const n of [0,max,initial]){
  await slider.fill(String(n));
  await page.waitForFunction(n=>window.events.at(-1)===n,n,{timeout:3000});
  assert.equal(await slider.getAttribute('aria-valuetext'),n+'%');
 }
 assert.deepEqual(await page.evaluate(()=>saved.map(v=>v.randomEmoteProbability)),[0,max,initial]);
 assert.deepEqual(await page.evaluate(()=>events),[0,max,initial]);
 assert.equal(await page.locator('body').evaluate(n=>n.scrollWidth>innerWidth),false);
 assert.deepEqual(errors,[]);
 console.log('PASS: native 1.0.6 emote probability slider, initial state, endpoints, persisted value and event');
 return;
}
await page.addScriptTag({content:'async function emit(name,payload){window.events.push({name,payload})};window.events=[];'+moduleCode+';const m=__wtAutoEmotes.settings(__vue.ref,()=>{});__vue.createApp({render:()=>__wtAutoEmotes.renderSettings(__vue.createVNode,m)}).mount("#app");'});
 const select=page.getByLabel('按键自动表情',{exact:true});assert.equal(await select.inputValue(),'off');assert.deepEqual(await select.locator('option').allTextContents(),['关闭','装备栏表情','随机已拥有表情']);for(const mode of ['equipped','owned','off']){await select.selectOption(mode);await page.waitForFunction(v=>localStorage.getItem('wuwatappo-auto-emotes-v1')===v,mode);assert.equal(await select.inputValue(),mode)}assert.equal(await page.evaluate(()=>events.length),3);assert.equal(await page.locator('body').evaluate(n=>n.scrollWidth>innerWidth),false);await page.screenshot({path:path.join(out,'auto-emotes-settings.png')});assert.deepEqual(errors,[]);console.log('PASS: actual Vue auto-emote settings render three modes, persist changes, emit updates and fit narrow settings layout');}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
