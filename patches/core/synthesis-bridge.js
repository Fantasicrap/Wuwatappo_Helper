const __wtSynthBridge=(()=>{
 let pending=null;
 const load=()=>pending??=(import('http://127.0.0.1:48642/ui.js').catch(e=>{pending=null;throw e}));

 function exchange(opts){
  let api=null,closed=false;
  opts.onMounted(async()=>{
   try{
    const mod=await load();
    if(closed||!mod?.mountExchangeEnhancer)return;
    api=mod.mountExchangeEnhancer({
     ...opts,
     callUpgrade:ids=>synthesisAtlas(ids),
     callSame:ids=>synthesisAtlasSame(ids),
     unwrap:resp=>unwrapApiData(resp),
     resolveImg:item=>resolveBagAppearanceImageUrl(opts.getState().assetsCdnHost,item),
     resolveName:item=>resolveAssetDisplayName(item.asset_type,item.asset_name),
     reportSucc:(mode,item)=>reportSynthesisMergeSucc(mode,{itemId:item.asset_id,itemRarity:item.rarity,itemType:item.asset_type})
    });
   }catch(e){console.warn('[synthesis-batch] mount failed',e)}
  });
  opts.onUnmounted(()=>{closed=true;api?.dispose?.();api=null});
  return {
   clearStage(){api?.clearStage?.()},
   recordSingle(ids,bagList,result){
    if(!api||!result)return;
    const byId=new Map((bagList||[]).map(x=>[Number(x.asset_id),x]));
    const counts=new Map();
    for(const id of ids||[])counts.set(Number(id),(counts.get(Number(id))||0)+1);
    const consumed=[];
    for(const [id,qty] of counts){
     const row=byId.get(id);
     consumed.push({
      asset_id:id,
      asset_name:String(row?.asset_name??''),
      asset_code:String(row?.asset_code??''),
      asset_type:String(row?.asset_type??''),
      rarity:normalizeBagRarity(row?.rarity??row?.rarity_type)||'common',
      qty
     });
    }
    const gainedId=Number(result.asset_id)||0;
    api.recordSingle(consumed,{
     asset_id:gainedId,
     asset_name:String(result.asset_name??''),
     asset_code:String(result.asset_code??''),
     asset_type:String(result.asset_type??''),
     rarity:normalizeBagRarity(result.rarity_type??result.rarity)||'common',
     is_new:gainedId>0&&!byId.has(gainedId)
    });
   }
  };
 }

 function settings(onMounted,onUnmounted,toast,listen,emit){
  let stop=null,closed=false;
  onMounted(async()=>{
   try{
    const mod=await load();
    if(closed||!mod?.mountAutoSynthesisSettings)return;
    const root=document.getElementById('wt-auto-synth');
    if(root)stop=mod.mountAutoSynthesisSettings({root,toast,listen,emit});
   }catch(e){console.warn('[synthesis-batch] settings mount failed',e)}
  });
  onUnmounted(()=>{closed=true;stop?.();stop=null});
 }

 function daemon(opts){
  let ctrl=null,closed=false;
  load().then(mod=>{
   if(closed||!mod?.startAutoSynthesisDaemon)return;
   ctrl=mod.startAutoSynthesisDaemon({
    ...opts,
    sendUpgrade:ids=>synthesisAtlas(ids),
    sendSame:ids=>synthesisAtlasSame(ids),
    unwrap:resp=>unwrapApiData(resp)
   });
  }).catch(e=>console.warn('[synthesis-batch] daemon failed',e));
  opts.onUnmounted(()=>{closed=true;ctrl?.dispose?.();ctrl=null});
 }

 return {exchange,settings,daemon};
})();
export {__wtSynthBridge};
