const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const read=file=>fs.readFileSync('patches/'+file+'.js','utf8').replace(/export \{[^}]+\};?/g,'').replace('export const helperDenia','const helperDenia');
const key='wuwatappo-save-resources-v1';
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const ctx=await browser.newContext(),main=await ctx.newPage(),panel=await ctx.newPage(),errors=[];
  await ctx.route('http://power.test/**',r=>r.fulfill({contentType:'text/html',body:'<div class="pet-dock"><div id="pet"></div></div>'}));
  for(const page of [main,panel]){
   page.setDefaultTimeout(3000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://power.test/');
   await page.addScriptTag({content:read('core/panel-layout')});
  }
  await panel.evaluate(()=>{
   window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:'settings'}}};
   window.__wtPetFun={};
   if(__wtPanelLayout.watchPower(()=>null,()=>{}))throw Error('Settings must not watch the dock');
   function h(tag,props,children){
    const node=document.createElement(tag);
    for(const [key,value] of Object.entries(props||{})){
     if(key==='onChange')node.onchange=value;
     else if(key==='checked')node.checked=value;
     else node.setAttribute(key,value);
    }
    if(children)node.append(...[children].flat());
    return node;
   }
   document.body.append(__wtPanelLayout.group(h,'desktop',[]));
  });
  await panel.locator('summary').click();
  const toggle=panel.getByLabel('省资源模式',{exact:true});
  assert(!await toggle.isChecked());
  await main.addScriptTag({content:read('themes/aemeath-mech')+'\n'+read('themes/denia-theme')});
  await main.evaluate(()=>{
   window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:'main'}}};
   const dock=document.querySelector('.pet-dock'),root=()=>document.querySelector('#pet');
   window.watch=(get,cb)=>{cb(get());return ()=>{}};
   Object.defineProperty(document,'hidden',{configurable:true,value:false});
   const pending=new Map(),schedule=window.setTimeout,clear=window.clearTimeout;
   window.setTimeout=(fn,ms,...args)=>{const id=schedule(fn,ms,...args);pending.set(id,ms);return id};
   window.clearTimeout=id=>{pending.delete(id);clear(id)};
   localStorage.setItem('wuwatappo-aemeath-mech-v1','{"enabled":true}');
   localStorage.setItem(helperDenia.key,'{"cake":false,"report":false,"idle":true}');
   let stopped=false;
   const paused=()=>stopped;
   const denia=helperDenia.create({root,role:()=>({id:1211}),blocked:()=>false,paused});
   const mech=__wtAemeathMech.create({root,role:()=>({id:1210}),activity(){},paused,random:()=>0,
    subscribeTheme:fn=>{fn('data:image/gif;base64,R0lGODlhAQABAAAAACw=');return ()=>{}}});
   mech.start();denia.sync();
   const stop=__wtPanelLayout.watchPower(root,value=>{stopped=value;mech.sync();denia.sync()});
   window.check=value=>stopped===value&&document.querySelector('.wt-aemeath-mech').hasAttribute('data-idle')===!value&&
    [6500,10000,18000].every(ms=>Array.from(pending.values()).includes(ms)===!value);
   window.cleanup=()=>{stop();denia.dispose();mech.dispose()};
   dock.style.display='none';
  });
  assert(await main.evaluate(()=>check(false)),'Off by default even if the dock is hidden');
  await toggle.check();
  await main.waitForFunction(()=>check(true));
  await main.evaluate(()=>document.querySelector('.pet-dock').style.display='');
  await main.waitForFunction(()=>check(false));
  await main.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true});document.dispatchEvent(new Event('visibilitychange'))});
  await main.waitForFunction(()=>check(true));
  await toggle.uncheck();
  assert.equal(await panel.evaluate(k=>localStorage.getItem(k),key),'0');
  await main.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false});document.dispatchEvent(new Event('visibilitychange'))});
  await main.waitForFunction(()=>check(false));
  await main.evaluate(()=>cleanup());
  assert.deepEqual(errors,[]);
  console.log('PASS: opt-in, separate settings WebView, dock hide/show, page visibility, hover, idle sword/orbit and Denia timers');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
