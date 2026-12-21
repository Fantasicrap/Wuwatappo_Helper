const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const page=await browser.newPage({viewport:{width:900,height:760}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://synthesis-batch.test/**',r=>r.fulfill({
   contentType:'text/html; charset=utf-8',
   body:`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#eed4b8;font:14px "Microsoft YaHei",sans-serif;color:#69432b}
    .module-panel{width:849px;min-height:744px;margin:0 auto;position:relative;padding:20px 27px;box-sizing:border-box}
    .synthesis-main{position:relative;width:737px;margin:0 auto}
    .synthesis-success{width:264px;height:264px;margin:0 auto;border-radius:50%;border:2px dashed #d6ae83}
    .synthesis-list{width:420px;height:164px;margin:8px auto 0;display:flex;flex-wrap:wrap;gap:14px 6px}
    .synthesis-item{width:79px;height:75px;border-radius:14px;background:#fff8eb}
    .synthesis-tip{text-align:center;margin:12px auto;font-size:13px}
    .synthesis-btns{width:395px;margin:0 auto;display:flex;justify-content:center;gap:50px}
    .common-btn{min-width:135px;height:40px;border-radius:20px;border:1px solid #e7b77c;background:#fed291;color:#8e5e43;font-size:18px;cursor:pointer}
    .common-btn--disabled{opacity:.5;pointer-events:none}
    #wt-auto-synth{margin-top:16px;padding:12px;background:#fff9ee;border-radius:14px}
   </style>
   <div class="module-panel">
    <div class="synthesis-panel">
     <div class="synthesis-main">
      <div class="synthesis-success"><div id="single-pop"></div></div>
      <div class="synthesis-list">${'<div class="synthesis-item"></div>'.repeat(10)}</div>
      <div class="synthesis-tip">合成规则提示</div>
      <div class="synthesis-btns">
       <button type="button" class="common-btn" id="btn-select">一键选择</button>
       <button type="button" class="common-btn" id="btn-submit">合成</button>
      </div>
     </div>
    </div>
    <div id="wt-auto-synth"></div>
   </div>`
  }));
  await page.goto('http://synthesis-batch.test/');

  const coreSrc=fs.readFileSync(path.join(root,'patches/core/synthesis-batch-core.js'),'utf8').replace(/export const /g,'const ');
  const uiSrc=fs.readFileSync(path.join(root,'patches/core/synthesis-batch-ui.js'),'utf8').replace(/export const /g,'const ');
  await page.addScriptTag({content:coreSrc+'\n'+uiSrc+`\n
   window.__state={
    loggedIn:true,accountId:12345,tabMode:'upgrade',
    bagList:[{asset_id:101,asset_name:'char_g1',asset_type:'character_skin',rarity:'common',quantity:31,is_collect:0}],
    bagListLoading:false,bagListFailed:false,
    atlasList:[{asset_id:101,asset_type:'character_skin',rarity:'common'},{asset_id:199,asset_type:'character_skin',rarity:'epic'}],
    atlasListLoading:false,atlasListStatus:'ready',assetsCdnHost:'',isSubmitting:false
   };
   window.__calls=0;window.__singles=[];window.__successes=0;window.__watchers=[];window.__events=[];
   window.__notify=()=>{for(const fn of window.__watchers)fn()};
   window.__ex=mountExchangeEnhancer({
    root:()=>document.querySelector('.synthesis-panel'),
    getState:()=>window.__state,
    watch:cb=>{window.__watchers.push(cb);return()=>{}},
    callUpgrade:async ids=>{
     window.__calls++;
     const n=window.__calls;
     return {asset_id:200+n,asset_name:'drop_'+n,asset_type:'character_skin',rarity_type:n%3===0?'epic':n%2===0?'rare':'uncommon'};
    },
    callSame:async ids=>{
     window.__calls++;
     return {asset_id:300+window.__calls,asset_name:'same_'+window.__calls,asset_type:'character_skin',rarity_type:'epic'};
    },
    unwrap:x=>x,
    resolveImg:()=>'',
    resolveName:item=>'角色_'+item.asset_name,
    showSingle:g=>{window.__singles.push(g);document.getElementById('single-pop').textContent=g.asset_name},
    clearSingle:()=>{document.getElementById('single-pop').textContent=''},
    onSuccess:()=>{window.__successes++},
    toast:()=>{},
    emit:async(name,payload)=>{window.__events.push({name,payload});window.dispatchEvent(new StorageEvent('storage',{key:null}))},
    listen:async()=>()=>{}
   });
   window.__stopSet=mountAutoSynthesisSettings({
    root:document.getElementById('wt-auto-synth'),
    toast:()=>{},
    emit:async(name,payload)=>{window.__events.push({name,payload});window.dispatchEvent(new StorageEvent('storage',{key:null}))},
    listen:async()=>()=>{}
   });
  `});

  // 1. Check Image 1 history button geometry: zero overlap with 10-slot list and upper stage
  const geom=await page.evaluate(()=>{
   const hb=document.querySelector('.wt-synth-history-btn').getBoundingClientRect();
   const sl=document.querySelector('.synthesis-list').getBoundingClientRect();
   const ss=document.querySelector('.synthesis-success').getBoundingClientRect();
   return {hbRight:hb.right,slLeft:sl.left,hbTop:hb.top,ssBottom:ss.bottom};
  });
  assert(geom.hbRight<geom.slLeft,`History button right (${geom.hbRight}) must sit cleanly left of slot grid (${geom.slLeft})`);
  assert(geom.hbTop>=geom.ssBottom,`History button top (${geom.hbTop}) must sit cleanly below stage (${geom.ssBottom})`);

  // 2. First click opens preview card (default skipBatchConfirm=false)
  const batchBtn=page.locator('.wt-synth-batch-btn');
  assert.equal(await batchBtn.textContent(),'一键合成 (3次)');
  await batchBtn.click();
  await page.waitForSelector('.wt-synth-preview-pop.wt-synth-preview-pop--open');

  // 3. Check "以后不再提示" and click confirm -> runs 3 crafts -> Scheme B shows 3 large orbs (.wt-synth-orbs, .wt-synth-orb--lg)
  await page.locator('.wt-synth-preview-pop [data-input="skip-confirm"]').check();
  await page.locator('.wt-synth-preview-pop [data-act="go"]').click();
  await page.waitForFunction(()=>window.__successes===1);
  assert.equal(await page.locator('.wt-synth-orbs .wt-synth-orb--lg').count(),3,'3 items must render as 3 large circles (Scheme B)');
  assert.equal(await page.locator('.wt-synth-history-badge').textContent(),'1');
  assert.equal(await page.locator('#wt-auto-synth [data-k="skipBatchConfirm"]').isChecked(),true,'Checking skip-confirm in preview must sync to Settings');

  // 4. Now bump stock to 60 usable (6 crafts) and click batch button -> must skip preview directly & render compact wall (.wt-synth-wall)
  await page.evaluate(()=>{
   window.__state.bagList=[{asset_id:101,asset_name:'char_g1',asset_type:'character_skin',rarity:'common',quantity:61,is_collect:0}];
   window.__notify();
  });
  assert.equal(await batchBtn.textContent(),'一键合成 (6次)');
  await batchBtn.click();
  assert.equal(await page.locator('.wt-synth-preview-pop--open').count(),0,'Skip-confirm enabled must start immediately without preview');
  await page.waitForFunction(()=>window.__successes===2);
  assert.equal(await page.locator('.wt-synth-wall .wt-synth-orb--sm').count(),6,'6 items must switch to Scheme B compact wall');
  assert.equal(await page.locator('.wt-synth-history-badge').textContent(),'2');

  // 5. Uncheck skipBatchConfirm in Settings -> preview returns on next click!
  await page.locator('#wt-auto-synth [data-k="skipBatchConfirm"]').uncheck();
  await batchBtn.click();
  await page.waitForSelector('.wt-synth-preview-pop.wt-synth-preview-pop--open');
  await page.locator('.wt-synth-preview-pop [data-act="cancel"]').click();

  // 6. Test 1-item batch -> preserves official single animation (does NOT activate multi-item stage!)
  await page.evaluate(()=>{
   window.__state.bagList=[{asset_id:101,asset_name:'char_g1',asset_type:'character_skin',rarity:'common',quantity:11,is_collect:0}];
   window.__notify();
  });
  await page.locator('#wt-auto-synth [data-k="skipBatchConfirm"]').check();
  await batchBtn.click();
  await page.waitForFunction(()=>window.__successes===3);
  assert.equal(await page.locator('.synthesis-main.wt-synth-stage--active').count(),0,'1 item must keep official single display');
  assert.equal(await page.locator('#single-pop').textContent(),'drop_10');
  assert.equal(await page.locator('.wt-synth-history-badge').textContent(),'3');

  // 7. Open history drawer -> verify consumed & gained pills, filtering, and double-click clear
  await page.locator('.wt-synth-history-btn').click();
  await page.waitForSelector('.wt-synth-history-overlay');
  assert.equal(await page.locator('.wt-synth-hitem').count(),3);
  assert(await page.locator('.wt-synth-hitem').first().textContent().then(t=>t.includes('角色_char_g1')&&t.includes('×10')));
  await page.locator('.wt-synth-history-tabs button[data-filter="auto"]').click();
  assert.equal(await page.locator('.wt-synth-hitem').count(),0);
  await page.locator('.wt-synth-history-tabs button[data-filter="all"]').click();
  assert.equal(await page.locator('.wt-synth-hitem').count(),3);
  await page.locator('.wt-synth-history-clear').click();
  assert.equal(await page.locator('.wt-synth-history-clear').textContent(),'再次点击确认清空');
  await page.locator('.wt-synth-history-clear').click();
  assert.equal(await page.locator('.wt-synth-hitem').count(),0);
  await page.locator('.wt-synth-history-close').click();
  assert.equal(await page.locator('.wt-synth-history-badge').textContent(),'0');

  assert.deepEqual(errors,[]);
  console.log('PASS Playwright Scheme B (1 single / 3 orbs / 6 wall), first-time preview + settings sync, history button geometry & drawer');
 }finally{
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
