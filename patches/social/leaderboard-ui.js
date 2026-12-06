const wtHostBase='http://127.0.0.1:48642';
const wtTr=s=>globalThis.__wtTranslate?.(s)||s;

async function wtHostJson(path,body){
 const init={method:body===undefined?'GET':'POST',headers:{'X-Wuwa-Action':'1'},cache:'no-store'};
 if(body!==undefined){init.headers['Content-Type']='application/json';init.body=JSON.stringify(body)}
 const resp=await fetch(wtHostBase+path,init);
 let data=null;try{data=await resp.json()}catch{}
 if(!resp.ok)throw new Error((data&&data.error)||('HTTP '+resp.status));
 return data;
}

function wtRegionFromUrl(url){
 return /wutheringwaves-wuwatappo/i.test(String(url||''))?'global':'cn';
}

function wtUnwrapPayload(raw){
 if(!raw)return null;
 let parsed=raw;
 if(typeof raw==='string'){try{parsed=JSON.parse(raw)}catch{return null}}
 if(parsed&&typeof parsed==='object'&&Object.prototype.hasOwnProperty.call(parsed,'data'))return parsed.data;
 return parsed;
}

let wtMemOfficialToken='';
let wtMemApiOrigin='';

function wtExtractBagIds(data){
 if(!data)return [];
 const list=Array.isArray(data)?data:(Array.isArray(data.items)?data.items:(Array.isArray(data.list)?data.list:(Array.isArray(data.bags)?data.bags:[])));
 const ids=[];const seen=new Set();
 for(const item of list){
  const id=Number(item&&(item.asset_id!=null?item.asset_id:(item.assetId!=null?item.assetId:item.id)))||0;
  if(id>0&&!seen.has(id)){seen.add(id);ids.push(id)}
 }
 return ids;
}

let wtBagFetchPromise=null;
let wtLastBagFetchErr='';
async function wtFetchOfficialBagSnapshot(region){
 if(wtBagFetchPromise)return wtBagFetchPromise;
 wtBagFetchPromise=(async()=>{
  try{
   wtLastBagFetchErr='';
   const tk=wtReadLocalLoginToken();
   if(!tk){wtLastBagFetchErr='未读取到登录凭据';return false}
   const origin=wtMemApiOrigin||(region==='global'?'https://api-wutheringwaves-wuwatappo.kurogames-global.com':'https://api-mc-wuwatappo.kurogames-global.com');
   let cid='';try{cid=localStorage.getItem('KURO_YCK_REQ_CID')||''}catch{}
   const frid=(typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function')?crypto.randomUUID():(Date.now().toString(16)+Math.random().toString(16).slice(2));
   const resp=await fetch(origin+'/api/frontend/bags/list',{
    method:'POST',
    headers:{
     'Content-Type':'application/json',
     'Authorization':'Bearer '+tk,
     'X-BLM-CID':cid,
     'X-BLM-FRID':frid
    },
    body:'{}'
   });
   if(!resp.ok){wtLastBagFetchErr='拉取背包失败(HTTP '+resp.status+')';return false}
   const raw=await resp.json();
   const data=wtUnwrapPayload(raw);
   const ids=wtExtractBagIds(data);
   if(!ids.length){wtLastBagFetchErr='背包返回空列表';return false}
   await wtHostJson('/leaderboard/bag',{assetIds:ids,catalogVersion:''});
   return true;
  }catch(e){wtLastBagFetchErr='拉取背包异常：'+(e&&e.message?e.message:e);return false}
  finally{wtBagFetchPromise=null}
 })();
 return wtBagFetchPromise;
}

function wtReadLocalLoginToken(){
 try{
  const raw=String(document.cookie||'');
  const m=raw.match(/(?:^|;\s*)(?:kuro_global_infoToken|kuro_infoToken|infoToken)=([^;]+)/i);
  if(m&&m[1]){
   let v=m[1];
   try{v=decodeURIComponent(v)}catch{}
   if(v&&v.trim())return v.trim();
  }
 }catch{}
 return wtMemOfficialToken||'';
}

async function wtCopyText(text){
 if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
  try{await navigator.clipboard.writeText(text);return true}catch{}
 }
 const ta=document.createElement('textarea');
 ta.value=text;ta.style.cssText='position:fixed;opacity:0;pointer-events:none';
 document.body.append(ta);ta.select();
 let ok=false;try{ok=document.execCommand('copy')}catch{}
 ta.remove();return ok;
}

function wtInstallLeaderboardObserver(){
 if(typeof window==='undefined'||typeof XMLHttpRequest==='undefined'||window.__wtLbXhrHooked)return;
 window.__wtLbXhrHooked=true;
 const origOpen=XMLHttpRequest.prototype.open;
 const origSetHeader=XMLHttpRequest.prototype.setRequestHeader;
 const origSend=XMLHttpRequest.prototype.send;
 XMLHttpRequest.prototype.open=function(method,url){
  try{this.__wtUrl=String(url||'');this.__wtMethod=String(method||'GET').toUpperCase()}catch{}
  return origOpen.apply(this,arguments);
 };
 XMLHttpRequest.prototype.setRequestHeader=function(name,value){
  try{
   if(String(name||'').toLowerCase()==='authorization'&&/wuwatappo\.kurogames/i.test(this.__wtUrl||'')){
    const m=/^Bearer\s+(.+)$/i.exec(String(value||'').trim());
    if(m&&m[1])wtMemOfficialToken=m[1].trim();
   }
  }catch{}
  return origSetHeader.apply(this,arguments);
 };
 XMLHttpRequest.prototype.send=function(body){
  try{
   const url=this.__wtUrl||'';
   const isMe=/\/api\/frontend\/user\/me(?:\?|$)/i.test(url);
   const isBag=/\/api\/frontend\/bags\/list(?:\?|$)/i.test(url);
   const isChest=/\/api\/frontend\/chests\/open(?:\?|$)/i.test(url);
   if(isMe||isBag||isChest){
    let reqBody=null;
    if(isChest&&typeof body==='string'){try{reqBody=JSON.parse(body)}catch{}}
    this.addEventListener('load',()=>{
     try{
      if(this.status<200||this.status>=300)return;
      const data=wtUnwrapPayload(this.responseText);
      if(!data||typeof data!=='object')return;
      if(isMe&&Number(data.id)>0){
       try{const u=new URL(url,location.href);if(/wuwatappo\.kurogames/i.test(u.host))wtMemApiOrigin=u.origin}catch{}
       wtHostJson('/leaderboard/identity',{
        region:wtRegionFromUrl(url),
        tappoUserId:Number(data.id)||0,
        gameUid:Number(data.player_id)||0,
        nickname:String(data.nickname||''),
        totalClickConsume:Number(data.total_click_consume)||0
       }).then(st=>{
        if(st&&st.consent==='accepted'&&!st.localCollectionCount)wtFetchOfficialBagSnapshot(st.region);
       }).catch(()=>{});
      }else if(isBag){
       const ids=wtExtractBagIds(data);
       if(ids.length)wtHostJson('/leaderboard/bag',{assetIds:ids,catalogVersion:''}).catch(()=>{});
      }else if(isChest&&Number(data.asset_id)>0){
       const place=(reqBody&&reqBody.place==='right')?'chest_right':'chest_left';
       const ts=Date.now();
       const rand=Math.random().toString(16).slice(2,10);
       const evId='hlp_'+ts+'_'+rand;
       const rarity=String(data.rarity||data.rarity_type||'common');
       const assetType=String(data.asset_type||'');
       const assetName=String(data.asset_name||'');
       wtHostJson('/leaderboard/event',{
        id:evId,
        tsMs:ts,
        source:place,
        assetId:Number(data.asset_id)||0,
        type:assetType,
        rarity:rarity,
        clickConsume:Number(data.click_consume)||1000
       }).catch(()=>{});
       wtHostJson('/hang/chest',{
        id:evId,
        tsMs:ts,
        region:wtRegionFromUrl(url),
        place:place,
        assetId:Number(data.asset_id)||0,
        assetName:assetName,
        assetType:assetType,
        rarity:rarity
       }).catch(()=>{});
      }
     }catch{}
    });
   }
  }catch{}
  return origSend.apply(this,arguments);
 };
}

wtInstallLeaderboardObserver();

function wtOpenBoardModal(doc,initialRegion){
 const existing=doc.getElementById('wt-lb-modal');
 if(existing)existing.remove();
 let board='luck',region=initialRegion==='global'?'global':'cn';
 const overlay=doc.createElement('div');
 overlay.id='wt-lb-modal';
 overlay.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(48,30,18,.48);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
 const dialog=doc.createElement('div');
 dialog.style.cssText='width:min(540px,100%);max-height:82vh;display:flex;flex-direction:column;gap:10px;background:var(--wt-ui-panel,#fffaf0);color:var(--wt-ui-text,#5a3a24);border:1px solid var(--wt-ui-border,#d9b58c);border-radius:16px;padding:16px;box-shadow:0 16px 40px rgba(0,0,0,.22);box-sizing:border-box';

 const head=doc.createElement('div');
 head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';
 const title=doc.createElement('strong');title.textContent='社区第三方排行榜';title.style.fontSize='15px';
 const closeBtn=doc.createElement('button');closeBtn.type='button';closeBtn.className='wt-ui-button';closeBtn.textContent='关闭';
 closeBtn.onclick=()=>overlay.remove();
 head.append(title,closeBtn);

 const note=doc.createElement('div');
 note.style.cssText='font-size:11px;color:var(--wt-ui-muted,#8a6b54);padding:6px 10px;border-radius:8px;background:var(--wt-ui-field,#fff5e4);border:1px solid var(--wt-ui-divider,#ead7bf)';
 note.textContent='数据来自社区第三方收集，不代表库洛官方数据。仅展示游戏昵称与遮罩 UID。';

 const bar=doc.createElement('div');
 bar.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between';
 const tabs=doc.createElement('div');tabs.style.cssText='display:flex;gap:6px';
 const luckBtn=doc.createElement('button');luckBtn.type='button';luckBtn.className='wt-ui-button';luckBtn.textContent='欧气榜';
 const colBtn=doc.createElement('button');colBtn.type='button';colBtn.className='wt-ui-button';colBtn.textContent='收集榜';
 tabs.append(luckBtn,colBtn);

 const rightCtrl=doc.createElement('div');rightCtrl.style.cssText='display:flex;gap:6px;align-items:center';
 const regSel=doc.createElement('select');
 regSel.style.cssText='font:inherit;font-size:12px;color:var(--wt-ui-text,#5a3a24);background:var(--wt-ui-field,#fff7e8);border:1px solid var(--wt-ui-border,#d9b58c);border-radius:8px;padding:4px 8px';
 const optCn=doc.createElement('option');optCn.value='cn';optCn.textContent='国服 (cn)';
 const optGl=doc.createElement('option');optGl.value='global';optGl.textContent='国际服 (global)';
 regSel.append(optCn,optGl);regSel.value=region;
 const refBtn=doc.createElement('button');refBtn.type='button';refBtn.className='wt-ui-button';refBtn.textContent='刷新';
 rightCtrl.append(regSel,refBtn);
 bar.append(tabs,rightCtrl);

 const metaLine=doc.createElement('div');metaLine.style.cssText='font-size:11px;color:var(--wt-ui-muted,#8a6b54)';
 const selfRow=doc.createElement('div');
 selfRow.style.cssText='display:none;padding:8px 10px;border-radius:10px;background:var(--wt-ui-field,#fff5e4);border:1px solid var(--wt-ui-accent,#c98d55);font-size:12px;font-weight:600';
 const listBox=doc.createElement('div');
 listBox.style.cssText='flex:1;overflow:auto;display:grid;gap:4px;padding-right:4px;min-height:140px';

 dialog.append(head,note,bar,metaLine,selfRow,listBox);
 overlay.append(dialog);
 overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove()});
 doc.body.append(overlay);

 function syncTabs(){
  luckBtn.style.fontWeight=board==='luck'?'700':'400';
  colBtn.style.fontWeight=board==='collection'?'700':'400';
 }
 function makeRarityBar(rc,wide){
  if(!rc||typeof rc!=='object')return null;
  const e=Number(rc.epic)||0,r=Number(rc.rare)||0,u=Number(rc.uncommon)||0,c=Number(rc.common)||0;
  const sum=e+r+u+c;
  if(sum<=0)return null;
  const bar=doc.createElement('span');
  bar.title='金 '+e+' / 紫 '+r+' / 蓝 '+u+' / 绿 '+c;
  bar.style.cssText='display:inline-flex;overflow:hidden;border-radius:4px;height:'+(wide?'7px':'6px')+';width:'+(wide?'100%':'58px')+';background:var(--wt-ui-divider,#ead7bf);vertical-align:middle;flex:none';
  const segs=[[e,'#f5b027'],[r,'#a855f7'],[u,'#3b82f6'],[c,'#22c55e']];
  for(const [cnt,color] of segs){
   if(cnt<=0)continue;
   const sp=doc.createElement('span');
   sp.style.cssText='height:100%;background:'+color+';width:'+(cnt/sum*100).toFixed(2)+'%;min-width:2px';
   bar.append(sp);
  }
  return bar;
 }
 async function load(){
  syncTabs();
  metaLine.textContent='正在加载榜单…';
  listBox.replaceChildren();selfRow.style.display='none';
  try{
   const data=await wtHostJson('/leaderboard/boards?board='+encodeURIComponent(board)+'&region='+encodeURIComponent(region));
   if(!data||data.ok===false){metaLine.textContent=(data&&data.error)||'榜单加载失败';return}
   const entries=Array.isArray(data.entries)?data.entries:[];
   metaLine.textContent=(data.seasonId?(wtTr('赛季 '+data.seasonId)+' · '):'')+wtTr('共 '+(data.total||entries.length)+' 人上榜')+(data.updatedAt?(' · '+wtTr('更新 ')+String(data.updatedAt).slice(0,19).replace('T',' ')):'');
   if(data.self){
    selfRow.style.display='block';
    const s=data.self;
    const rankTxt=s.rank?wtTr('第 '+s.rank+' 名'):wtTr('未入榜（样本不足）');
    const scoreTxt=board==='luck'
     ? (wtTr('欧气指数 '+(s.luckIndex!=null?s.luckIndex:s.score))+(s.rawAverage!=null?' ('+wtTr('均权 '+s.rawAverage)+')':'')+' · '+wtTr((s.chestCount||0)+' 箱'))
     : (wtTr('收集 '+s.score+'%')+' · '+wtTr((s.ownedCount||0)+' 件'));
    selfRow.replaceChildren();
    const selfTxt=doc.createElement('div');
    selfTxt.textContent=wtTr('我的排名：')+rankTxt+' · '+(s.nickname||'')+' ('+(s.maskedUid||'')+') · '+scoreTxt;
    selfRow.append(selfTxt);
    if(board==='luck'&&s.rarityCounts){
     const rc=s.rarityCounts;
     const sub=doc.createElement('div');
     sub.style.cssText='display:flex;align-items:center;gap:8px;margin-top:4px;font-size:11px;color:var(--wt-ui-muted,#775e4b)';
     const bar=makeRarityBar(rc,false);
     if(bar){bar.style.width='90px';sub.append(bar)}
     const lbl=doc.createElement('span');
     lbl.textContent=wtTr('金 '+(rc.epic||0)+' · 紫 '+(rc.rare||0)+' · 蓝 '+(rc.uncommon||0)+' · 绿 '+(rc.common||0));
     sub.append(lbl);
     selfRow.append(sub);
    }
   }
   if(!entries.length){
    const empty=doc.createElement('div');empty.style.cssText='font-size:12px;color:var(--wt-ui-muted,#8a6b54);padding:16px 0;text-align:center';
    empty.textContent='暂无上榜数据';listBox.append(empty);return;
   }
   for(const item of entries){
    const row=doc.createElement('div');
    row.style.cssText='display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;font-size:12px;border-bottom:1px dashed var(--wt-ui-divider,#ead7bf)'+(item.isSelf?';background:var(--wt-ui-field,#fff5e4);font-weight:600':'');
    const r=doc.createElement('span');r.style.cssText='width:34px;flex:none;font-variant-numeric:tabular-nums';r.textContent='#'+item.rank;
    const n=doc.createElement('span');n.style.cssText='flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';n.textContent=(item.nickname||wtTr('漂泊者'))+' ('+(item.maskedUid||'')+')';
    const sc=doc.createElement('span');sc.style.cssText='flex:none;font-variant-numeric:tabular-nums';
    sc.textContent=board==='luck'
     ? (wtTr((item.luckIndex!=null?item.luckIndex:item.score)+'分')+' · '+wtTr((item.chestCount||0)+'箱'))
     : (item.score+'% ('+wtTr((item.ownedCount||0)+'件')+')');
    row.append(r,n);
    if(board==='luck'&&item.rarityCounts){
     const bar=makeRarityBar(item.rarityCounts,false);
     if(bar)row.append(bar);
    }
    row.append(sc);listBox.append(row);
   }
  }catch(err){metaLine.textContent='加载失败：'+(err&&err.message?err.message:err)}
 }
 luckBtn.onclick=()=>{board='luck';load()};
 colBtn.onclick=()=>{board='collection';load()};
 regSel.onchange=()=>{region=regSel.value;load()};
 refBtn.onclick=load;
 load();
}

export function mountLeaderboardAndHang(root){
 if(!root)return null;
 const doc=root.ownerDocument;
 root.replaceChildren();
 root.style.cssText='display:grid;gap:8px;width:100%;box-sizing:border-box;margin-top:7px';

 // ===== 卡片 1：社区排行榜 =====
 const lbCard=doc.createElement('div');
 lbCard.className='setting-item wt-lb-card';
 lbCard.style.cssText='display:grid;gap:8px;width:100%;box-sizing:border-box';
 const lbHead=doc.createElement('div');
 lbHead.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
 const lbLabel=doc.createElement('div');lbLabel.className='setting-label';
 const lbTitle=doc.createElement('div');lbTitle.className='setting-title';lbTitle.textContent='社区排行榜（第三方）';
 const lbSub=doc.createElement('div');lbSub.className='setting-sub';lbSub.textContent='数据来自社区第三方收集，不代表库洛官方数据';
 lbLabel.append(lbTitle,lbSub);
 const lbBadge=doc.createElement('span');lbBadge.style.cssText='font-size:11px;color:var(--wt-ui-muted,#775e4b)';
 lbHead.append(lbLabel,lbBadge);

 const lbBody=doc.createElement('div');lbBody.style.cssText='font-size:12px;color:var(--wt-ui-text,#5a3a24);line-height:1.5';
 const lbActions=doc.createElement('div');lbActions.className='wt-ui-actions';lbActions.style.flexWrap='wrap';
 const lbOut=doc.createElement('output');lbOut.style.cssText='font-size:11px;color:var(--wt-ui-muted,#775e4b)';

 const lbAdv=doc.createElement('details');lbAdv.style.fontSize='11px';
 const lbAdvSum=doc.createElement('summary');lbAdvSum.textContent='高级：自定义排行榜服务地址';lbAdvSum.style.cursor='pointer';
 const lbUrlRow=doc.createElement('div');lbUrlRow.style.cssText='display:flex;gap:6px;margin-top:6px';
 const lbUrlInput=doc.createElement('input');lbUrlInput.type='text';lbUrlInput.placeholder='https://p.danieluu.top:39000/tappo/api/leaderboard';
 lbUrlInput.style.cssText='flex:1;min-width:0;padding:4px 8px;border-radius:8px;border:1px solid var(--wt-ui-border,#d9b58c);background:var(--wt-ui-field,#fff7e8);color:var(--wt-ui-text,#5a3a24);font:inherit';
 const lbUrlSave=doc.createElement('button');lbUrlSave.type='button';lbUrlSave.className='wt-ui-button';lbUrlSave.textContent='保存';
 lbUrlRow.append(lbUrlInput,lbUrlSave);lbAdv.append(lbAdvSum,lbUrlRow);
 lbCard.append(lbHead,lbBody,lbActions,lbOut,lbAdv);

 // ===== 卡片 1.5：一键获取登录 Token（纯本机剪贴板，绝不上传） =====
 const tokenCard=doc.createElement('div');
 tokenCard.className='setting-item wt-token-card';
 tokenCard.style.cssText='display:grid;gap:6px;width:100%;box-sizing:border-box';
 const tokenRow=doc.createElement('div');
 tokenRow.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
 const tokenLabel=doc.createElement('div');tokenLabel.className='setting-label';
 const tokenTitle=doc.createElement('div');tokenTitle.className='setting-title';tokenTitle.textContent='登录 Token 工具';
 const tokenSub=doc.createElement('div');tokenSub.className='setting-sub';tokenSub.textContent='仅复制到本机剪贴板，绝不上传；请勿将 Token 泄露给陌生人';
 tokenLabel.append(tokenTitle,tokenSub);
 const copyTokenBtn=doc.createElement('button');copyTokenBtn.type='button';copyTokenBtn.className='wt-ui-button';copyTokenBtn.textContent='一键复制 Token';
 const tokenOut=doc.createElement('output');tokenOut.style.cssText='font-size:11px;color:var(--wt-ui-muted,#775e4b)';
 copyTokenBtn.onclick=async()=>{
  const tk=wtReadLocalLoginToken();
  if(!tk){tokenOut.textContent='未检测到登录 Token，请先登录账号并等待状态刷新后再试。';return}
  const ok=await wtCopyText(tk);
  tokenOut.textContent=ok?'已复制当前账号登录 Token 到剪贴板（请注意保密）。':'复制失败，请重试。';
 };
 tokenRow.append(tokenLabel,copyTokenBtn);
 tokenCard.append(tokenRow,tokenOut);

 // ===== 卡片 2：通用生命周期 Webhook / 推送（兼容 ServerChan 与任意自定义 Webhook） =====
 const hookCard=doc.createElement('div');
 hookCard.className='setting-item wt-hang-card';
 hookCard.style.cssText='display:grid;gap:8px;width:100%;box-sizing:border-box';
 const hookHead=doc.createElement('div');
 hookHead.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
 const hookLabel=doc.createElement('div');hookLabel.className='setting-label';
 const hookTitle=doc.createElement('div');hookTitle.className='setting-title';hookTitle.textContent='生命周期 Webhook / 推送（兼容 ServerChan）';
 const hookSub=doc.createElement('div');hookSub.className='setting-sub';hookSub.textContent='可选：填入 ServerChan（sctapi.ftqq.com/...send）或兼容该格式的 Webhook 链接，在桌宠启停时发送通知或联动外部服务。链接使用本机 DPAPI 加密保存，不随配置导出。';
 hookLabel.append(hookTitle,hookSub);
 const hookBadge=doc.createElement('span');hookBadge.style.cssText='font-size:11px;color:var(--wt-ui-muted,#775e4b)';
 hookHead.append(hookLabel,hookBadge);

 const hookUrlRow=doc.createElement('div');hookUrlRow.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center';
 const hookUrlInput=doc.createElement('input');hookUrlInput.type='password';hookUrlInput.placeholder='粘贴推送 URL（支持 {event} 占位符）';
 hookUrlInput.style.cssText='flex:1;min-width:180px;padding:4px 8px;border-radius:8px;border:1px solid var(--wt-ui-border,#d9b58c);background:var(--wt-ui-field,#fff7e8);color:var(--wt-ui-text,#5a3a24);font:inherit;font-size:12px';
 const hookUrlSave=doc.createElement('button');hookUrlSave.type='button';hookUrlSave.className='wt-ui-button';hookUrlSave.textContent='保存链接';
 hookUrlRow.append(hookUrlInput,hookUrlSave);

 const hookCtrlBox=doc.createElement('div');hookCtrlBox.style.cssText='display:none;gap:6px';
 const hookOptRow=doc.createElement('div');hookOptRow.style.cssText='display:flex;gap:12px;flex-wrap:wrap;font-size:12px';
 const chkStart=doc.createElement('input');chkStart.type='checkbox';
 const lblStart=doc.createElement('label');lblStart.style.cssText='display:inline-flex;gap:4px;align-items:center';lblStart.append(chkStart,doc.createTextNode('启动时推送 (start)'));
 const chkExit=doc.createElement('input');chkExit.type='checkbox';
 const lblExit=doc.createElement('label');lblExit.style.cssText='display:inline-flex;gap:4px;align-items:center';lblExit.append(chkExit,doc.createTextNode('退出时推送 (exit)'));
 const chkChest=doc.createElement('input');chkChest.type='checkbox';
 const lblChest=doc.createElement('label');lblChest.style.cssText='display:inline-flex;gap:4px;align-items:center';lblChest.append(chkChest,doc.createTextNode('开箱时推送 (chest)'));
 hookOptRow.append(lblStart,lblExit,lblChest);
 const hookBtnRow=doc.createElement('div');hookBtnRow.className='wt-ui-actions';hookBtnRow.style.flexWrap='wrap';
 const hookTestBtn=doc.createElement('button');hookTestBtn.type='button';hookTestBtn.className='wt-ui-button';hookTestBtn.textContent='发送测试 (ping)';
 const hookClearBtn=doc.createElement('button');hookClearBtn.type='button';hookClearBtn.className='wt-ui-button';hookClearBtn.textContent='清除链接';
 hookBtnRow.append(hookTestBtn,hookClearBtn);
 hookCtrlBox.append(hookOptRow,hookBtnRow);

 const hookOut=doc.createElement('output');hookOut.style.cssText='font-size:11px;color:var(--wt-ui-muted,#775e4b)';
 hookCard.append(hookHead,hookUrlRow,hookCtrlBox,hookOut);

 root.append(lbCard,tokenCard,hookCard);

 function makeBtn(text,onClick){
  const b=doc.createElement('button');b.type='button';b.className='wt-ui-button';b.textContent=text;b.onclick=onClick;return b;
 }

 function renderLb(st){
  lbActions.replaceChildren();
  if(!st||!st.ok){lbBadge.textContent='未连接';lbBody.textContent='无法连接 Helper 排行榜宿主服务。';return}
  if(doc.activeElement!==lbUrlInput)lbUrlInput.value=st.apiUrl||'';
  if(!st.loggedIn){lbBadge.textContent='未登录';lbBody.textContent='请先登录 Tappo 账号，登录后将自动识别身份。';return}
  if(!st.boundGameUid){lbBadge.textContent='未绑定角色';lbBody.textContent='当前账号尚未绑定游戏角色（UID=0），暂不能参与排行榜。';return}
  if(st.consent==='declined'){
   lbBadge.textContent='已关闭';
   lbBody.textContent='已隐藏排行榜参与（不联网、不记录开箱账本）。';
   lbActions.append(makeBtn('重新启用排行榜',async()=>{
    try{renderLb(await wtHostJson('/leaderboard/consent',{action:'accept'}));lbOut.textContent='已同意并启用社区排行榜。'}
    catch(e){lbOut.textContent=e.message}
   }));
   return;
  }
  if(st.consent!=='accepted'&&st.consent!=='paused'){
   lbBadge.textContent='未参与';
   lbBody.textContent='参与将收集：Tappo ID、游戏 UID（公开时仅显示遮罩值）、区服、昵称、图鉴拥有数据与本月开箱记录；绝不上传官方登录 token、Cuid、设备标识或 Cookie。可随时暂停或退出。';
   lbActions.append(
    makeBtn('同意并参与',async()=>{
     try{
      const stNext=await wtHostJson('/leaderboard/consent',{action:'accept'});
      if(stNext&&!stNext.localCollectionCount)await wtFetchOfficialBagSnapshot(stNext.region);
      renderLb(await wtHostJson('/leaderboard/status'));
      lbOut.textContent='已启用社区排行榜。';
     }
     catch(e){lbOut.textContent=e.message}
    }),
    makeBtn('暂不参与',async()=>{
     try{renderLb(await wtHostJson('/leaderboard/consent',{action:'decline'}));lbOut.textContent='已暂不参与，随时可在此重新启用。'}
     catch(e){lbOut.textContent=e.message}
    })
   );
   return;
  }
  const paused=st.consent==='paused';
  lbBadge.textContent=paused?'已暂停':(st.risk==='risk_pending'?'待复核':'参与中');
  const self=st.self||{};
  const infoParts=[];
  infoParts.push((st.nickname||wtTr('漂泊者'))+' ('+(st.maskedUid||'')+')');
  infoParts.push(wtTr('赛季 '+(st.seasonId||'')));
  infoParts.push(wtTr('本月开箱 '+(self.chestCount!=null?self.chestCount:(st.localChestCount||0))+' 次'));
  if(self.collectionCount>0)infoParts.push(wtTr('收集度 '+self.collectionPercent+'%'));
  else if(st.localCollectionCount>0)infoParts.push(wtTr('本地图鉴 '+st.localCollectionCount+' 件'));
  if(self.luckIndex!=null)infoParts.push(wtTr('欧气指数 '+self.luckIndex));
  else if(self.luckScore!=null)infoParts.push(wtTr('欧气分 '+self.luckScore));
  lbBody.textContent=infoParts.join(' · ');
  if(st.lastError)lbOut.textContent=st.lastError;
  if(!paused&&!st.localCollectionCount&&!(self.collectionCount>0)){
   wtFetchOfficialBagSnapshot(st.region).then(ok=>{if(ok)wtHostJson('/leaderboard/status').then(renderLb).catch(()=>{})});
  }
  lbActions.append(
   makeBtn('查看榜单',()=>wtOpenBoardModal(doc,st.region)),
   makeBtn('立即同步',async()=>{
    lbOut.textContent='正在同步…';
    try{
     if(!st.localCollectionCount)await wtFetchOfficialBagSnapshot(st.region);
     const r=await wtHostJson('/leaderboard/sync',{});
     if(r.ok===false)lbOut.textContent=r.error||'同步失败';
     else{renderLb(r);lbOut.textContent=wtLastBagFetchErr?('同步成功（图鉴：'+wtLastBagFetchErr+'）'):'同步成功'}
    }
    catch(e){lbOut.textContent=e.message}
   }),
   makeBtn(paused?'恢复同步':'暂停同步',async()=>{
    try{renderLb(await wtHostJson('/leaderboard/consent',{action:paused?'resume':'pause'}));lbOut.textContent=paused?'已恢复同步':'已暂停上传'}
    catch(e){lbOut.textContent=e.message}
   }),
   makeBtn('退出排行榜',async()=>{
    try{renderLb(await wtHostJson('/leaderboard/consent',{action:'withdraw'}));lbOut.textContent='已退出排行榜并清除本地账本'}
    catch(e){lbOut.textContent=e.message}
   })
  );
 }

 function renderHook(st){
  if(!st||!st.ok){hookBadge.textContent='未连接';return}
  const configured=!!st.configured;
  hookBadge.textContent=configured?(st.enabled?'推送已开启':'已配置(未开启)'):'未配置';
  hookUrlInput.placeholder=configured?('已保存：'+(st.maskedUrl||'***')+'（输入新链接可覆盖）'):'粘贴推送 URL（如 ServerChan 或自定义 Webhook）';
  hookCtrlBox.style.display=configured?'grid':'none';
  chkStart.checked=st.notifyOnStart!==false;
  chkExit.checked=st.notifyOnExit!==false;
  chkChest.checked=st.notifyOnChest!==false;
  hookOut.textContent=st.lastError||st.lastAction||(configured?'已使用 DPAPI 加密保存推送地址。':'留空则完全关闭，不会发送任何请求。');
 }

 lbUrlSave.onclick=async()=>{
  try{renderLb(await wtHostJson('/leaderboard/config',{apiUrl:lbUrlInput.value.trim()}));lbOut.textContent='服务地址已保存'}
  catch(e){lbOut.textContent=e.message}
 };
 hookUrlSave.onclick=async()=>{
  const raw=hookUrlInput.value.trim();
  if(!raw){hookOut.textContent='请先粘贴推送地址，或点击「清除链接」';return}
  try{
   const r=await wtHostJson('/hang/config',{webhookUrl:raw});
   if(r.ok===false){hookOut.textContent=r.error||'保存失败';return}
   hookUrlInput.value='';renderHook(r);
  }catch(e){hookOut.textContent=e.message}
 };
 const saveHookOpts=async()=>{
  try{renderHook(await wtHostJson('/hang/config',{enabled:chkStart.checked||chkExit.checked||chkChest.checked,notifyOnStart:chkStart.checked,notifyOnExit:chkExit.checked,notifyOnChest:chkChest.checked}))}
  catch(e){hookOut.textContent=e.message}
 };
 chkStart.onchange=saveHookOpts;
 chkExit.onchange=saveHookOpts;
 chkChest.onchange=saveHookOpts;
 hookTestBtn.onclick=async()=>{
  hookOut.textContent='正在发送测试推送…';
  try{
   const r=await wtHostJson('/hang/test',{event:'ping'});
   if(r.ok===false)hookOut.textContent=r.error||'测试失败';
   else renderHook(r);
  }catch(e){hookOut.textContent=e.message}
 };
 hookClearBtn.onclick=async()=>{
  try{hookUrlInput.value='';renderHook(await wtHostJson('/hang/clear',{}))}
  catch(e){hookOut.textContent=e.message}
 };

 wtHostJson('/leaderboard/status').then(renderLb).catch(()=>{lbBadge.textContent='离线'});
 wtHostJson('/hang/status').then(renderHook).catch(()=>{hookBadge.textContent='离线'});
 return ()=>{
  root.replaceChildren();
 };
}
