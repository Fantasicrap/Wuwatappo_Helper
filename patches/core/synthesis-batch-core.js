export const __wtSynthBatchCore=(()=>{
 const SETTINGS_KEY='wuwatappo-auto-synthesis-v1';
 const HISTORY_PREFIX='wuwatappo-synthesis-history-v1:';
 const BUSY_KEY='wuwatappo-synthesis-busy-v1';
 const SETTINGS_EVENT='wt-auto-synthesis-updated';
 const HISTORY_EVENT='wt-synthesis-history-updated';
 const MAX_HISTORY=200;
 const TYPES=['character_skin','accessory','emote'];
 const RARITIES=['common','uncommon','rare','epic'];
 const DEFAULT_TOP={character_skin:3,accessory:2,emote:2};

 const DEFAULTS={
  autoUpgrade:false,
  autoSameTop:false,
  skipCompleteTop:true,
  skipBatchConfirm:false,
  batchCascade:true,
  batchSameTopOnly:true
 };

 function normalizeAccountId(value){
  if(typeof value==='number'&&Number.isSafeInteger(value)&&value>0)return String(value);
  const text=String(value??'').trim();
  return /^[A-Za-z0-9_-]{1,64}$/.test(text)&&text!=='0'?text:'';
 }

 function normalizeType(value){
  const t=String(value??'').trim().toLowerCase().replace(/_atlas$/,'');
  return TYPES.includes(t)?t:'';
 }

 function normalizeRarity(value){
  const r=String(value??'').trim().toLowerCase();
  return RARITIES.includes(r)?r:'';
 }

 function normalizeAssetKey(item){
  const code=String(item?.asset_code??'').trim().toLowerCase();
  if(code)return 'c:'+code;
  const name=String(item?.asset_name??'').trim().toLowerCase().replace(/\.png$/i,'');
  return name?'n:'+name:'';
 }

 function readSettings(storage=localStorage){
  try{
   const raw=JSON.parse(storage.getItem(SETTINGS_KEY)||'{}');
   return {
    autoUpgrade:raw?.autoUpgrade===true,
    autoSameTop:raw?.autoSameTop===true,
    skipCompleteTop:raw?.skipCompleteTop!==false,
    skipBatchConfirm:raw?.skipBatchConfirm===true,
    batchCascade:raw?.batchCascade!==false,
    batchSameTopOnly:raw?.batchSameTopOnly!==false
   };
  }catch{
   return {...DEFAULTS};
  }
 }

 function saveSettings(patch,storage=localStorage){
  const next={...readSettings(storage),...(patch&&typeof patch==='object'?patch:{})};
  const normalized={
   autoUpgrade:next.autoUpgrade===true,
   autoSameTop:next.autoSameTop===true,
   skipCompleteTop:next.skipCompleteTop!==false,
   skipBatchConfirm:next.skipBatchConfirm===true,
   batchCascade:next.batchCascade!==false,
   batchSameTopOnly:next.batchSameTopOnly!==false
  };
  storage.setItem(SETTINGS_KEY,JSON.stringify(normalized));
  return normalized;
 }

 function flattenCatalog(catalog){
  if(!Array.isArray(catalog)||!catalog.length)return [];
  const out=[];
  const pushRow=row=>{
   if(!row||typeof row!=='object')return;
   const t=normalizeType(row.asset_type);
   const r=normalizeRarity(row.rarity??row.rarity_type);
   if(!t||!r)return;
   const id=Number(row.asset_id);
   out.push({
    asset_id:Number.isSafeInteger(id)&&id>0?id:0,
    asset_code:String(row.asset_code??''),
    asset_name:String(row.asset_name??''),
    asset_type:t,
    rarity:r,
    owned:row.owned===true
   });
  };
  for(const entry of catalog){
   if(entry&&Array.isArray(entry.appearances)){
    for(const child of entry.appearances)pushRow(child);
   }else{
    pushRow(entry);
   }
  }
  return out;
 }

 function dedupeInventory(items){
  const map=new Map();
  if(!Array.isArray(items))return map;
  for(const row of items){
   if(!row||typeof row!=='object')continue;
   const id=Number(row.asset_id),q=Number(row.quantity);
   const t=normalizeType(row.asset_type),r=normalizeRarity(row.rarity??row.rarity_type);
   if(!Number.isSafeInteger(id)||id<=0||!t||!r||!Number.isSafeInteger(q)||q<1)continue;
   const prev=map.get(id);
   if(!prev||q>prev.quantity){
    map.set(id,{
     asset_id:id,
     asset_name:String(row.asset_name??''),
     asset_code:String(row.asset_code??''),
     asset_type:t,
     rarity:r,
     is_collect:Number(row.is_collect)?1:0,
     quantity:q
    });
   }
  }
  return map;
 }

 function computeCatalogMeta(catalog,items){
  const flat=flattenCatalog(catalog);
  const top=new Map();
  const catalogKnownTypes=new Set();
  for(const row of flat){
   const rIdx=RARITIES.indexOf(row.rarity);
   catalogKnownTypes.add(row.asset_type);
   top.set(row.asset_type,Math.max(top.get(row.asset_type)??-1,rIdx));
  }
  for(const t of TYPES){
   if(!top.has(t))top.set(t,DEFAULT_TOP[t]);
  }
  if(Array.isArray(items)){
   for(const row of items){
    const t=normalizeType(row?.asset_type),rIdx=RARITIES.indexOf(normalizeRarity(row?.rarity??row?.rarity_type));
    if(t&&rIdx>=0)top.set(t,Math.max(top.get(t)??DEFAULT_TOP[t],rIdx));
   }
  }
  return {flat,top,catalogKnownTypes};
 }

 function computeCompleteTopTypes(flatCatalog,invMap,topMap){
  const complete=new Set();
  if(!flatCatalog.length)return complete;
  const ownedIds=new Set();
  const ownedKeys=new Set();
  for(const item of invMap.values()){
   if(item.quantity>=1){
    ownedIds.add(item.asset_id);
    const k=normalizeAssetKey(item);
    if(k)ownedKeys.add(item.asset_type+'|'+k);
   }
  }
  for(const t of TYPES){
   const topRarity=RARITIES[topMap.get(t)??DEFAULT_TOP[t]];
   const topRows=flatCatalog.filter(row=>row.asset_type===t&&row.rarity===topRarity);
   if(!topRows.length)continue;
   const allOwned=topRows.every(row=>{
    if(row.owned)return true;
    if(row.asset_id>0&&ownedIds.has(row.asset_id))return true;
    const k=normalizeAssetKey(row);
    return !!(k&&ownedKeys.has(t+'|'+k));
   });
   if(allOwned)complete.add(t);
  }
  return complete;
 }

 function sortCandidates(list){
  return [...list].sort((a,b)=>{
   if(a.is_collect!==b.is_collect)return a.is_collect-b.is_collect;
   const du=(b.quantity-1)-(a.quantity-1);
   if(du!==0)return du;
   return a.asset_id-b.asset_id;
  });
 }

 function pickFromGroup(invMap,assetType,rarity,needed){
  const candidates=[];
  let usableTotal=0;
  for(const item of invMap.values()){
   if(item.asset_type!==assetType||item.rarity!==rarity)continue;
   const usable=Math.max(0,item.quantity-1);
   if(usable>0){
    candidates.push(item);
    usableTotal+=usable;
   }
  }
  if(usableTotal<needed)return null;
  const sorted=sortCandidates(candidates);
  const assetIds=[];
  const consumed=[];
  let remain=needed;
  for(const item of sorted){
   const take=Math.min(Math.max(0,item.quantity-1),remain);
   if(take<=0)continue;
   for(let i=0;i<take;i++)assetIds.push(item.asset_id);
   consumed.push({
    asset_id:item.asset_id,
    asset_name:item.asset_name,
    asset_code:item.asset_code,
    asset_type:item.asset_type,
    rarity:item.rarity,
    qty:take
   });
   remain-=take;
   if(remain===0)break;
  }
  return remain===0?{assetIds,consumed}:null;
 }

 function pickNextUpgradeStep(invMap,topMap){
  for(const t of TYPES){
   const topIdx=topMap.get(t)??DEFAULT_TOP[t];
   for(let rIdx=0;rIdx<topIdx;rIdx++){
    const picked=pickFromGroup(invMap,t,RARITIES[rIdx],10);
    if(picked)return {mode:'upgrade',assetType:t,rarity:RARITIES[rIdx],...picked};
   }
  }
  return null;
 }

 function pickNextSameStep(invMap,topMap,{topOnly=true,skipCompleteTop=false,completeTypes=new Set()}={}){
  for(const t of TYPES){
   const topIdx=topMap.get(t)??DEFAULT_TOP[t];
   const indices=topOnly?[topIdx]:[0,1,2,3];
   for(const rIdx of indices){
    if(rIdx<0||rIdx>=RARITIES.length)continue;
    if(rIdx===topIdx&&skipCompleteTop&&completeTypes.has(t))continue;
    const picked=pickFromGroup(invMap,t,RARITIES[rIdx],5);
    if(picked)return {mode:'same',assetType:t,rarity:RARITIES[rIdx],...picked};
   }
  }
  return null;
 }

 function estimateBatchPlan(items,catalog,{mode='upgrade',cascade=true,sameTopOnly=true,skipCompleteTop=false}={}){
  const invMap=dedupeInventory(items);
  const {flat,top,catalogKnownTypes}=computeCatalogMeta(catalog,items);
  const completeTypes=computeCompleteTopTypes(flat,invMap,top);
  const groups=[];
  let totalSteps=0,totalMaterials=0,hasCascadePotential=false;
  const skippedCompleteTypes=[];

  if(mode==='upgrade'){
   for(const t of TYPES){
    const topIdx=top.get(t)??DEFAULT_TOP[t];
    let carry=0;
    for(let rIdx=0;rIdx<topIdx;rIdx++){
     const rarity=RARITIES[rIdx];
     let usable=0;
     for(const item of invMap.values()){
      if(item.asset_type===t&&item.rarity===rarity)usable+=Math.max(0,item.quantity-1);
     }
     const directSteps=Math.floor(usable/10);
     if(directSteps>0){
      groups.push({mode:'upgrade',assetType:t,rarity,steps:directSteps,materials:directSteps*10});
      totalSteps+=directSteps;
      totalMaterials+=directSteps*10;
     }
     if(cascade&&carry>0&&Math.floor((usable+carry)/10)>directSteps){
      hasCascadePotential=true;
     }
     carry=directSteps+(cascade&&carry>0&&Math.floor((usable+carry)/10)>directSteps?Math.floor((usable+carry)/10)-directSteps:0);
    }
   }
  }else if(mode==='same'){
   for(const t of TYPES){
    const topIdx=top.get(t)??DEFAULT_TOP[t];
    const indices=sameTopOnly?[topIdx]:[0,1,2,3];
    for(const rIdx of indices){
     const rarity=RARITIES[rIdx];
     let usable=0;
     for(const item of invMap.values()){
      if(item.asset_type===t&&item.rarity===rarity)usable+=Math.max(0,item.quantity-1);
     }
     if(rIdx===topIdx&&skipCompleteTop&&completeTypes.has(t)){
      if(usable>=5)skippedCompleteTypes.push(t);
      continue;
     }
     const steps=Math.floor(usable/5);
     if(steps>0){
      groups.push({mode:'same',assetType:t,rarity,steps,materials:steps*5});
      totalSteps+=steps;
      totalMaterials+=steps*5;
     }
    }
   }
  }

  return {totalSteps,totalMaterials,groups,hasCascadePotential,skippedCompleteTypes,catalogKnownTypes:[...catalogKnownTypes],completeTypes:[...completeTypes]};
 }

 function hasPendingAutoStep(items,catalog,{autoUpgrade=false,autoSameTop=false,skipCompleteTop=true}={}){
  if(!autoUpgrade&&!autoSameTop)return false;
  const invMap=dedupeInventory(items);
  const {flat,top,catalogKnownTypes}=computeCatalogMeta(catalog,items);
  if(autoUpgrade&&pickNextUpgradeStep(invMap,top))return true;
  if(autoSameTop&&catalogKnownTypes.size>0){
   const completeTypes=skipCompleteTop?computeCompleteTopTypes(flat,invMap,top):new Set();
   for(const t of TYPES){
    if(!catalogKnownTypes.has(t))continue;
    if(skipCompleteTop&&completeTypes.has(t))continue;
    const topIdx=top.get(t)??DEFAULT_TOP[t];
    if(pickFromGroup(invMap,t,RARITIES[topIdx],5))return true;
   }
  }
  return false;
 }

 function aggregateConsumed(list){
  const map=new Map();
  for(const row of list){
   if(!row||!row.asset_id||!row.qty)continue;
   const prev=map.get(row.asset_id);
   if(prev)prev.qty+=row.qty;
   else map.set(row.asset_id,{...row});
  }
  const rank=r=>RARITIES.indexOf(normalizeRarity(r));
  return [...map.values()].sort((a,b)=>rank(b.rarity)-rank(a.rarity)||b.qty-a.qty||a.asset_id-b.asset_id);
 }

 async function runSynthesisPlan({
  items,
  catalog=[],
  mode='upgrade',
  cascade=true,
  sameTopOnly=true,
  skipCompleteTop=false,
  autoUpgrade=true,
  autoSameTop=false,
  maxSteps=100,
  delayMs=450,
  sendUpgrade,
  sendSame,
  unwrap=x=>x,
  shouldContinue=()=>true,
  onStepStart=()=>{},
  onStepComplete=()=>{},
  sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 }){
  const invMap=dedupeInventory(items);
  const {flat,top,catalogKnownTypes}=computeCatalogMeta(catalog,items);
  const ownedIds=new Set();
  for(const item of invMap.values())if(item.quantity>=1)ownedIds.add(item.asset_id);

  const rawConsumed=[];
  const gainedList=[];
  const modesUsed=new Set();
  let completed=0,stopped=false,error=null;

  function pickNext(){
   const completeTypes=computeCompleteTopTypes(flat,invMap,top);
   if(mode==='upgrade')return pickNextUpgradeStep(invMap,top);
   if(mode==='same')return pickNextSameStep(invMap,top,{topOnly:sameTopOnly,skipCompleteTop,completeTypes});
   if(mode==='auto'){
    if(autoUpgrade){
     const up=pickNextUpgradeStep(invMap,top);
     if(up)return up;
    }
    if(autoSameTop){
     // Only run background top-rarity same-level for types verified by loaded catalog.
     const verifiedComplete=skipCompleteTop?completeTypes:new Set();
     for(const t of TYPES){
      if(!catalogKnownTypes.has(t))continue;
      const topIdx=top.get(t)??DEFAULT_TOP[t];
      if(skipCompleteTop&&verifiedComplete.has(t))continue;
      const picked=pickFromGroup(invMap,t,RARITIES[topIdx],5);
      if(picked)return {mode:'same',assetType:t,rarity:RARITIES[topIdx],...picked};
     }
    }
   }
   return null;
  }

  while(completed<maxSteps){
   if(!shouldContinue()){stopped=true;break}
   const step=pickNext();
   if(!step)break;
   if(completed>0&&delayMs>0){
    await sleep(delayMs);
    if(!shouldContinue()){stopped=true;break}
   }
   onStepStart({stepIndex:completed,step});
   try{
    const rawResp=await (step.mode==='same'?sendSame(step.assetIds):sendUpgrade(step.assetIds));
    const data=await unwrap(rawResp);
    if(!data||typeof data!=='object')throw Error('合成响应异常');
    // Decrement consumed stock in local tracker
    for(const c of step.consumed){
     const entry=invMap.get(c.asset_id);
     if(entry)entry.quantity=Math.max(1,entry.quantity-c.qty);
     rawConsumed.push(c);
    }
    const gainedId=Number(data.asset_id)||0;
    const gainedType=normalizeType(data.asset_type)||step.assetType;
    const gainedRarity=normalizeRarity(data.rarity_type??data.rarity)||(step.mode==='same'?step.rarity:RARITIES[Math.min(RARITIES.length-1,RARITIES.indexOf(step.rarity)+1)]);
    const isNew=gainedId>0&&!ownedIds.has(gainedId);
    if(gainedId>0)ownedIds.add(gainedId);
    const gained={
     asset_id:gainedId,
     asset_name:String(data.asset_name??''),
     asset_code:String(data.asset_code??''),
     asset_type:gainedType,
     rarity:gainedRarity,
     is_new:isNew
    };
    gainedList.push(gained);
    modesUsed.add(step.mode);
    // Feed gained item back into local tracker when cascading (or auto / same)
    const feedBack=mode==='auto'||mode==='same'||(mode==='upgrade'&&cascade);
    if(feedBack&&gainedId>0){
     const existing=invMap.get(gainedId);
     if(existing)existing.quantity+=1;
     else invMap.set(gainedId,{
      asset_id:gainedId,
      asset_name:gained.asset_name,
      asset_code:gained.asset_code,
      asset_type:gained.asset_type,
      rarity:gained.rarity,
      is_collect:0,
      quantity:1
     });
    }
    completed++;
    const hasMore=!!pickNext();
    onStepComplete({stepIndex:completed-1,step,gained,consumed:aggregateConsumed(rawConsumed),gainedList:[...gainedList],hasMore});
   }catch(err){
    error=err;
    break;
   }
  }

  const hasMore=!error&&!stopped&&!!pickNext();
  const recordMode=modesUsed.size>1?'mixed':(modesUsed.values().next().value||(mode==='same'?'same':'upgrade'));
  return {
   completed,
   stopped,
   error,
   hasMore,
   mode:recordMode,
   consumed:aggregateConsumed(rawConsumed),
   gained:gainedList
  };
 }

 function historyKey(accountId){
  const id=normalizeAccountId(accountId);
  return id?HISTORY_PREFIX+id:'';
 }

 function readHistory(accountId,storage=localStorage){
  const key=historyKey(accountId);
  if(!key)return [];
  try{
   const parsed=JSON.parse(storage.getItem(key)||'[]');
   return Array.isArray(parsed)?parsed.filter(r=>r&&typeof r==='object'&&Array.isArray(r.gained)):[];
  }catch{
   return [];
  }
 }

 function appendHistory(accountId,entry,storage=localStorage){
  const key=historyKey(accountId);
  if(!key||!entry||!Array.isArray(entry.gained)||!entry.gained.length)return false;
  const record={
   id:String(entry.id||(Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7))),
   at:Number(entry.at)||Date.now(),
   source:['batch','auto','single'].includes(entry.source)?entry.source:'batch',
   mode:['upgrade','same','mixed'].includes(entry.mode)?entry.mode:'upgrade',
   count:entry.gained.length,
   consumed:Array.isArray(entry.consumed)?entry.consumed.map(c=>({
    asset_id:Number(c.asset_id)||0,
    asset_name:String(c.asset_name??''),
    asset_code:String(c.asset_code??''),
    asset_type:normalizeType(c.asset_type)||String(c.asset_type??''),
    rarity:normalizeRarity(c.rarity??c.rarity_type)||'common',
    qty:Math.max(1,Number(c.qty)||1)
   })):[],
   gained:entry.gained.map(g=>({
    asset_id:Number(g.asset_id)||0,
    asset_name:String(g.asset_name??''),
    asset_code:String(g.asset_code??''),
    asset_type:normalizeType(g.asset_type)||String(g.asset_type??''),
    rarity:normalizeRarity(g.rarity??g.rarity_type)||'common',
    is_new:g.is_new===true
   }))
  };
  let list=[record,...readHistory(accountId,storage)].slice(0,MAX_HISTORY);
  while(list.length){
   try{
    storage.setItem(key,JSON.stringify(list));
    return true;
   }catch{
    if(list.length<=1)return false;
    list=list.slice(0,Math.max(1,Math.floor(list.length/2)));
   }
  }
  return false;
 }

 function clearHistory(accountId,storage=localStorage){
  const key=historyKey(accountId);
  if(!key)return false;
  try{storage.removeItem(key);return true}catch{return false}
 }

 function acquireBusyLease(owner,accountId,ttlMs=15000,storage=localStorage,now=Date.now){
  const id=normalizeAccountId(accountId);
  if(!owner||!id)return false;
  try{
   const cur=JSON.parse(storage.getItem(BUSY_KEY)||'null');
   if(cur&&typeof cur==='object'&&Number(cur.until)>now()&&cur.owner!==String(owner)&&cur.accountId===id)return false;
   storage.setItem(BUSY_KEY,JSON.stringify({owner:String(owner),accountId:id,until:now()+ttlMs}));
   return true;
  }catch{return false}
 }

 function releaseBusyLease(owner,storage=localStorage){
  try{
   const cur=JSON.parse(storage.getItem(BUSY_KEY)||'null');
   if(!cur||!owner||cur.owner===String(owner))storage.removeItem(BUSY_KEY);
  }catch{}
 }

 function isBusyLeaseActive(accountId,ignoreOwner='',storage=localStorage,now=Date.now){
  const id=normalizeAccountId(accountId);
  try{
   const cur=JSON.parse(storage.getItem(BUSY_KEY)||'null');
   if(!cur||typeof cur!=='object')return false;
   if(Number(cur.until)<=now())return false;
   if(ignoreOwner&&cur.owner===String(ignoreOwner))return false;
   return !id||cur.accountId===id;
  }catch{return false}
 }

 return {
  SETTINGS_KEY,HISTORY_PREFIX,BUSY_KEY,SETTINGS_EVENT,HISTORY_EVENT,MAX_HISTORY,TYPES,RARITIES,DEFAULTS,
  normalizeAccountId,normalizeType,normalizeRarity,readSettings,saveSettings,
  flattenCatalog,dedupeInventory,computeCatalogMeta,computeCompleteTopTypes,
  pickNextUpgradeStep,pickNextSameStep,estimateBatchPlan,hasPendingAutoStep,aggregateConsumed,
  runSynthesisPlan,readHistory,appendHistory,clearHistory,
  acquireBusyLease,releaseBusyLease,isBusyLeaseActive
 };
})();
