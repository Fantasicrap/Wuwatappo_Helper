const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');

function makeStorage(){
 const map=new Map();
 return {
  get length(){return map.size},
  key:i=>[...map.keys()][i]??null,
  getItem:k=>map.has(k)?map.get(k):null,
  setItem:(k,v)=>map.set(String(k),String(v)),
  removeItem:k=>map.delete(k),
  clear:()=>map.clear(),
  _map:map
 };
}

function loadModules(storage){
 const listeners=new Map();
 const win={
  addEventListener:(ev,fn)=>{if(!listeners.has(ev))listeners.set(ev,new Set());listeners.get(ev).add(fn)},
  removeEventListener:(ev,fn)=>listeners.get(ev)?.delete(fn),
  dispatchEvent:e=>{for(const fn of listeners.get(e.type)||[])fn(e)}
 };
 const coreSrc=fs.readFileSync(path.join(root,'patches/core/synthesis-batch-core.js'),'utf8')
  .replace(/export const /g,'const ');
 const uiSrc=fs.readFileSync(path.join(root,'patches/core/synthesis-batch-ui.js'),'utf8')
  .replace(/export const /g,'const ');
 const backupSrc=fs.readFileSync(path.join(root,'patches/core/settings-backup.js'),'utf8')
  .replace(/export function /g,'function ');
 const ctx={
  localStorage:storage,
  window:win,
  document:{getElementById:()=>null,createElement:()=>({append(){},style:{}}),head:{append(){}}},
  setTimeout,clearTimeout,setInterval,clearInterval,Promise,Map,Set,Array,Object,Number,String,Math,Date,JSON,Error,console,
  globalThis:{}
 };
 ctx.globalThis=ctx;
 vm.createContext(ctx);
 vm.runInContext(coreSrc+'\n'+uiSrc+'\n'+backupSrc+'\nthis.__out={core:__wtSynthBatchCore,startAutoSynthesisDaemon,exportHelperBackup,importHelperBackup};',ctx);
 return ctx.__out;
}

(async()=>{
 const storage=makeStorage();
 const {core,startAutoSynthesisDaemon,exportHelperBackup,importHelperBackup}=loadModules(storage);

 // 1. Settings persistence & backup round-trip
 assert.deepEqual(core.readSettings(storage),core.DEFAULTS);
 const saved=core.saveSettings({autoUpgrade:true,autoSameTop:true,skipBatchConfirm:true},storage);
 assert.equal(saved.autoUpgrade,true);
 assert.equal(saved.autoSameTop,true);
 assert.equal(saved.skipCompleteTop,true);
 assert.equal(saved.skipBatchConfirm,true);
 const exported=exportHelperBackup(storage);
 assert(exported.entries[core.SETTINGS_KEY],'Backup must include wuwatappo-auto-synthesis-v1');
 const storage2=makeStorage();
 const imported=importHelperBackup(JSON.stringify(exported),storage2);
 assert.equal(imported.imported,1);
 assert.equal(core.readSettings(storage2).skipBatchConfirm,true);

 // 2. Catalog flattening (nested + flat), top rarity, and completeness detection
 const catalog=[
  {appearances:[
   {asset_id:101,asset_code:'c1',asset_name:'char_g1',asset_type:'character_skin',rarity:'common'},
   {asset_id:102,asset_code:'c2',asset_name:'char_epic1',asset_type:'character_skin',rarity:'epic'},
   {asset_id:103,asset_code:'c3',asset_name:'char_epic2',asset_type:'character_skin',rarity:'epic'}
  ]},
  {asset_id:201,asset_code:'a1',asset_name:'acc_rare1',asset_type:'accessory_atlas',rarity:'rare'},
  {asset_id:202,asset_code:'a2',asset_name:'acc_rare2',asset_type:'accessory_atlas',rarity:'rare'},
  {asset_id:301,asset_code:'e1',asset_name:'emo_rare1',asset_type:'emote',rarity:'rare'}
 ];
 const flat=core.flattenCatalog(catalog);
 assert.equal(flat.length,6);

 // 3. Upgrade cascade + preserve >=1 copy + prefer uncollected + is_new tracking
 const bag=[
  {asset_id:101,asset_name:'char_g1',asset_type:'character_skin',rarity:'common',quantity:11,is_collect:0}, // 10 usable
  {asset_id:110,asset_name:'char_b1',asset_type:'character_skin',rarity:'uncommon',quantity:10,is_collect:1}, // 9 usable (collected)
  {asset_id:102,asset_name:'char_epic1',asset_type:'character_skin',rarity:'epic',quantity:6,is_collect:0}, // 5 usable gold char
  {asset_id:201,asset_name:'acc_rare1',asset_type:'accessory',rarity:'rare',quantity:6,is_collect:0}, // 5 usable purple acc (202 not owned!)
  {asset_id:301,asset_name:'emo_rare1',asset_type:'emote',rarity:'rare',quantity:6,is_collect:0} // 5 usable purple emote (301 is ONLY emote -> complete!)
 ];

 const upPlan=core.estimateBatchPlan(bag,catalog,{mode:'upgrade',cascade:true});
 assert.equal(upPlan.totalSteps,1);
 assert.equal(upPlan.hasCascadePotential,true,'10 common -> 1 uncommon can push 9 usable uncommon to 10');

 // Cascade run: step 1 upgrades 10 common -> returns existing 110 (uncommon), now 110 has 10 usable -> step 2 upgrades 10 uncommon -> returns brand new 120 (rare)!
 const sentUp=[];
 const cascadeRes=await core.runSynthesisPlan({
  items:bag,catalog,mode:'upgrade',cascade:true,delayMs:0,
  sendUpgrade:async ids=>{
   sentUp.push(ids);
   if(sentUp.length===1)return {asset_id:110,asset_name:'char_b1',asset_type:'character_skin',rarity_type:'uncommon'};
   return {asset_id:120,asset_name:'char_p_new',asset_type:'character_skin',rarity_type:'rare'};
  },
  sendSame:async()=>{throw Error('should not call same')},
  sleep:async()=>{}
 });
 assert.equal(cascadeRes.completed,2);
 assert.equal(cascadeRes.gained[0].is_new,false,'110 was already owned');
 assert.equal(cascadeRes.gained[1].is_new,true,'120 was brand new');
 assert.equal(sentUp[0].length,10);
 assert.equal(sentUp[1].length,10);

 // Non-cascade run stops after 1 step
 const sentNoCascade=[];
 const noCascadeRes=await core.runSynthesisPlan({
  items:bag,catalog,mode:'upgrade',cascade:false,delayMs:0,
  sendUpgrade:async ids=>{sentNoCascade.push(ids);return {asset_id:110,asset_name:'char_b1',asset_type:'character_skin',rarity_type:'uncommon'}},
  sendSame:async()=>{},
  sleep:async()=>{}
 });
 assert.equal(noCascadeRes.completed,1);

 // Newly dropped item (qty 0 -> 1) must NEVER be consumed even in cascade!
 const bagNewDrop=[{asset_id:101,asset_name:'char_g1',asset_type:'character_skin',rarity:'common',quantity:11,is_collect:0},{asset_id:110,asset_name:'char_b1',asset_type:'character_skin',rarity:'uncommon',quantity:10,is_collect:0}];
 const sentNewCheck=[];
 const newDropRes=await core.runSynthesisPlan({
  items:bagNewDrop,catalog,mode:'upgrade',cascade:true,delayMs:0,
  sendUpgrade:async ids=>{sentNewCheck.push(ids);return {asset_id:119,asset_name:'brand_new_blue',asset_type:'character_skin',rarity_type:'uncommon'}},
  sendSame:async()=>{},
  sleep:async()=>{}
 });
 assert.equal(newDropRes.completed,1,'Brand-new drop keeps 1 copy (0 usable) and must not trigger cascade');

 // 4. Same-level topOnly + skipCompleteTop
 // In `bag`: character_skin epic (102 owned, 103 NOT owned -> incomplete!), accessory rare (201 owned, 202 NOT owned -> incomplete!), emote rare (301 owned -> COMPLETE!)
 const samePlan=core.estimateBatchPlan(bag,catalog,{mode:'same',sameTopOnly:true,skipCompleteTop:true});
 assert.equal(samePlan.totalSteps,2,'Should craft gold char + purple acc, skipping complete purple emote');
 assert.deepEqual([...samePlan.skippedCompleteTypes],['emote']);

 // 5. Mid-batch error & mid-batch stop preserve completed results
 const bigBag=[{asset_id:101,asset_name:'char_g1',asset_type:'character_skin',rarity:'common',quantity:31,is_collect:0}];
 let callIdx=0;
 const errRes=await core.runSynthesisPlan({
  items:bigBag,catalog,mode:'upgrade',cascade:false,delayMs:0,
  sendUpgrade:async()=>{
   callIdx++;
   if(callIdx===2)throw Error('rate limited 429');
   return {asset_id:110+callIdx,asset_name:'drop_'+callIdx,asset_type:'character_skin',rarity_type:'uncommon'};
  },
  sendSame:async()=>{},
  sleep:async()=>{}
 });
 assert.equal(errRes.completed,1);
 assert(errRes.error && errRes.error.message.includes('429'));
 assert.equal(errRes.gained.length,1);
 assert.equal(errRes.consumed[0].qty,10);

 let stopIdx=0;
 const stopRes=await core.runSynthesisPlan({
  items:bigBag,catalog,mode:'upgrade',cascade:false,delayMs:0,
  shouldContinue:()=>stopIdx<2,
  sendUpgrade:async()=>{stopIdx++;return {asset_id:150+stopIdx,asset_name:'s_'+stopIdx,asset_type:'character_skin',rarity_type:'uncommon'}},
  sendSame:async()=>{},
  sleep:async()=>{}
 });
 assert.equal(stopRes.completed,2);
 assert.equal(stopRes.stopped,true);

 // 6. Per-account history isolation & max cap
 assert.equal(core.appendHistory(1001,{source:'batch',mode:'upgrade',consumed:errRes.consumed,gained:errRes.gained},storage),true);
 assert.equal(core.appendHistory(2002,{source:'auto',mode:'same',consumed:errRes.consumed,gained:errRes.gained},storage),true);
 assert.equal(core.readHistory(1001,storage).length,1);
 assert.equal(core.readHistory(2002,storage).length,1);
 assert.equal(core.readHistory(1001,storage)[0].source,'batch');
 assert.equal(core.readHistory(2002,storage)[0].source,'auto');
 core.clearHistory(1001,storage);
 assert.equal(core.readHistory(1001,storage).length,0);
 assert.equal(core.readHistory(2002,storage).length,1);

 // 7. Busy lease cross-window mutex (atomic non-overriding)
 let fakeNow=10000;
 assert.equal(core.acquireBusyLease('panel-1',1001,5000,storage,()=>fakeNow),true);
 assert.equal(core.acquireBusyLease('daemon-1',1001,5000,storage,()=>fakeNow),false,'Different owner must not overwrite an active lease');
 assert.equal(core.acquireBusyLease('panel-1',1001,5000,storage,()=>fakeNow),true,'Same owner may refresh its own lease');
 assert.equal(core.isBusyLeaseActive(1001,'daemon-1',storage,()=>fakeNow),true);
 assert.equal(core.isBusyLeaseActive(1001,'panel-1',storage,()=>fakeNow),false);
 assert.equal(core.isBusyLeaseActive(2002,'daemon-1',storage,()=>fakeNow),false);
 fakeNow+=6000;
 assert.equal(core.isBusyLeaseActive(1001,'daemon-1',storage,()=>fakeNow),false,'Expired lease must not block');
 assert.equal(core.acquireBusyLease('daemon-1',1001,5000,storage,()=>fakeNow),true,'Expired lease can be acquired');
 core.releaseBusyLease('daemon-1',storage);

 // 8. Background Auto-Synthesis Daemon: dormant when disabled, yields on busy lease, runs upgrade + top-same when enabled
 core.saveSettings({autoUpgrade:false,autoSameTop:false,skipCompleteTop:true},storage);
 let daemonUp=0,daemonSame=0,daemonLoads=0,daemonSyncs=0;
 const daemonBag=bag.map(x=>({...x}));
 const daemon=startAutoSynthesisDaemon({
  account:()=>1001,
  online:()=>true,
  blocked:()=>false,
  inventory:()=>daemonBag,
  catalog:()=>catalog,
  load:async()=>{daemonLoads++},
  sendUpgrade:async()=>{daemonUp++;return {asset_id:121,asset_name:'auto_up',asset_type:'character_skin',rarity_type:'uncommon'}},
  sendSame:async ids=>{
   daemonSame++;
   const isAcc=ids[0]===201;
   return {asset_id:isAcc?202:103,asset_name:isAcc?'acc_rare2':'char_epic2',asset_type:isAcc?'accessory':'character_skin',rarity_type:isAcc?'rare':'epic'};
  },
  unwrap:x=>x,
  onSuccess:()=>{daemonSyncs++},
  toast:()=>{},
  debounceMs:0,delayMs:0,sleep:async()=>{}
 });
 await daemon.trigger();
 assert.equal(daemonLoads,0,'Dormant daemon must not load inventory');
 assert.equal(daemonUp+daemonSame,0,'Dormant daemon must not craft');

 // Enable autoUpgrade + autoSameTop, but hold panel busy lease -> daemon must yield
 core.saveSettings({autoUpgrade:true,autoSameTop:true,skipCompleteTop:true},storage);
 core.acquireBusyLease('panel-manual',1001,15000,storage);
 await daemon.trigger();
 assert.equal(daemonUp+daemonSame,0,'Daemon must yield while manual panel holds busy lease');
 core.releaseBusyLease('panel-manual',storage);

 // Release lease -> daemon executes 1 upgrade (common char) + 2 same-level (gold char + purple acc, skipping complete purple emote!)
 await daemon.trigger();
 assert.equal(daemonUp,1);
 assert.equal(daemonSame,2);
 assert.equal(daemonSyncs,1);
 const autoHist=core.readHistory(1001,storage);
 assert.equal(autoHist.length,1);
 assert.equal(autoHist[0].source,'auto');
 assert.equal(autoHist[0].mode,'mixed');
 assert.equal(autoHist[0].gained.length,3);
 daemon.dispose();

 // 9. Mid-run settings change stops disabled mode immediately
 core.saveSettings({autoUpgrade:true,autoSameTop:true,skipCompleteTop:true},storage);
 let midUp=0,midSame=0;
 const midBag=[
  {asset_id:101,asset_name:'char_g1',asset_type:'character_skin',rarity:'common',quantity:31,is_collect:0},
  {asset_id:102,asset_name:'char_epic1',asset_type:'character_skin',rarity:'epic',quantity:6,is_collect:0}
 ];
 const midDaemon=startAutoSynthesisDaemon({
  account:()=>3003,
  online:()=>true,
  blocked:()=>false,
  inventory:()=>midBag,
  catalog:()=>catalog,
  sendUpgrade:async()=>{
   midUp++;
   // User disables autoUpgrade mid-run while leaving autoSameTop enabled
   core.saveSettings({autoUpgrade:false,autoSameTop:true},storage);
   return {asset_id:122,asset_name:'auto_mid',asset_type:'character_skin',rarity_type:'uncommon'};
  },
  sendSame:async()=>{midSame++;return {asset_id:103,asset_name:'char_epic2',asset_type:'character_skin',rarity_type:'epic'}},
  unwrap:x=>x,
  onSuccess:()=>{},
  toast:()=>{},
  debounceMs:60000,delayMs:0,sleep:async()=>{}
 });
 await midDaemon.trigger();
 assert.equal(midUp,1,'Must stop upgrading right after user disables autoUpgrade mid-run');
 assert.equal(midSame,0,'Stops current pass cleanly before replanning');
 midDaemon.dispose();

 console.log('PASS synthesis-batch core planner, cascade, top-rarity skip, history isolation, mutex lease, and background auto-daemon');
})().catch(e=>{console.error(e);process.exitCode=1});
