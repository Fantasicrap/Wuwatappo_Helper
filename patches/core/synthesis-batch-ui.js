const __wtSynthBatchUi=(()=>{
 const C=()=>__wtSynthBatchCore;
 const STYLE_ID='wt-synth-batch-css';
 const RARITY_TEXT={common:'绿',uncommon:'蓝',rare:'紫',epic:'金'};
 const TYPE_TEXT={character_skin:'角色',accessory:'配件',emote:'表情'};
 const MODE_TEXT={upgrade:'升阶合成',same:'平阶合成',mixed:'混合合成'};
 const SOURCE_TEXT={batch:'一键批量',auto:'后台自动',single:'手动单次'};

 const tr=text=>typeof globalThis.__wtTranslate==='function'?globalThis.__wtTranslate(text):text;

 function ensureStyles(doc=document){
  if(!doc||doc.getElementById(STYLE_ID))return;
  const style=doc.createElement('style');
  style.id=STYLE_ID;
  style.textContent=`
.synthesis-main{position:relative}
.synthesis-main.wt-synth-stage--active>.synthesis-success{opacity:0;pointer-events:none;transition:opacity .2s ease}
.synthesis-main.wt-synth-running .synthesis-list{animation:wtSynthSlotsGlow 1.1s ease-in-out infinite}
@keyframes wtSynthSlotsGlow{0%,100%{filter:drop-shadow(0 0 0 transparent)}50%{filter:drop-shadow(0 0 8px var(--wt-ui-accent,#e7a963))}}
@keyframes wtSynthPop{0%{opacity:0;transform:scale(.38) translateY(18px)}64%{opacity:1;transform:scale(1.08) translateY(-3px)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes wtSynthPulse{0%{transform:scale(1);box-shadow:0 0 0 0 var(--wt-synthesis-border,#e6b87c)}55%{transform:scale(1.07);box-shadow:0 0 0 8px transparent}100%{transform:scale(1);box-shadow:0 0 0 0 transparent}}
@keyframes wtSynthRay{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}

.wt-synth-history-btn{
 position:absolute;left:6px;top:276px;z-index:14;
 display:inline-flex;align-items:center;gap:5px;
 padding:6px 11px;border-radius:18px;
 border:1.5px solid var(--wt-synthesis-border,#e0b07a);
 background:var(--wt-synthesis-bubble,#fff8eaf2);
 color:var(--wt-synthesis-text,#784c33);
 box-shadow:0 2px 8px var(--wt-synthesis-shadow,#95613726);
 font:600 12px/1.2 "Microsoft YaHei",sans-serif;
 cursor:pointer;transition:transform .15s ease,filter .15s ease;user-select:none;
}
.wt-synth-history-btn:hover{transform:translateY(-1px);filter:brightness(1.03)}
.wt-synth-history-btn:active{transform:scale(.96)}
.wt-synth-history-btn.wt-synth-pulse{animation:wtSynthPulse .55s ease-out}
.wt-synth-history-badge{
 min-width:18px;height:18px;padding:0 5px;border-radius:999px;box-sizing:border-box;
 display:inline-flex;align-items:center;justify-content:center;
 background:var(--wt-ui-accent-fill,#f7cf92);color:var(--wt-ui-text,#67422a);
 font-size:11px;font-weight:700;
}

.wt-synth-stage{
 position:absolute;top:0;left:0;right:0;height:264px;z-index:11;
 display:none;flex-direction:column;align-items:center;justify-content:center;gap:6px;
 pointer-events:none;box-sizing:border-box;padding:2px 6px 4px;
}
.synthesis-main.wt-synth-stage--active .wt-synth-stage{display:flex}
.wt-synth-summary{
 pointer-events:auto;display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;
 max-width:96%;padding:4px 12px;border-radius:999px;
 border:1px solid var(--wt-synthesis-border,#e0b07a);
 background:var(--wt-ui-card-fill,#fff8ebf2);color:var(--wt-ui-text,#69432b);
 box-shadow:0 2px 10px var(--wt-synthesis-shadow,#7a4f2d1f);
 font:600 12px/1.35 "Microsoft YaHei",sans-serif;
}
.wt-synth-summary button{
 border:0;background:transparent;padding:0 2px;cursor:pointer;font:inherit;
 color:var(--wt-ui-focus,#9b5e35);text-decoration:underline;
}
.wt-synth-summary button[data-act="clear"]{color:var(--wt-ui-muted,#8e6d57);text-decoration:none}
.wt-synth-summary button[data-act="clear"]:hover{text-decoration:underline}

.wt-synth-orbs{
 pointer-events:auto;display:flex;align-items:center;justify-content:center;gap:28px;
 width:100%;padding:4px 8px;box-sizing:border-box;
}
.wt-synth-wall{
 pointer-events:auto;width:min(688px,100%);max-height:212px;overflow-y:auto;
 border-radius:18px;border:1px solid var(--wt-synthesis-border,#e0b07a);
 background:color-mix(in srgb,var(--wt-ui-card-fill,#fff8eb) 72%,transparent);
 padding:10px 12px;box-sizing:border-box;
 display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px 8px;justify-items:center;
}
.wt-synth-wall::-webkit-scrollbar{width:5px}
.wt-synth-wall::-webkit-scrollbar-thumb{background:var(--wt-ui-border,#d6ae83);border-radius:999px}

.wt-synth-card{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;max-width:136px}
.wt-synth-card--new{animation:wtSynthPop .4s cubic-bezier(.22,1.25,.36,1) both}
.wt-synth-orb{
 position:relative;border-radius:50%;display:flex;align-items:center;justify-content:center;
 border:3px solid var(--wt-r-ring,#62b874);
 background:var(--wt-r-bg,radial-gradient(circle at 35% 30%,#eafce9,#94dd9f 72%,#55ad66));
 box-shadow:0 6px 18px var(--wt-r-glow,#55ad664f),0 3px 0 #00000014;
 box-sizing:border-box;
}
.wt-synth-orb--lg{width:132px;height:132px}
.wt-synth-orb--sm{width:76px;height:76px;border-width:2.5px}
.wt-synth-orb[data-rarity="common"]{--wt-r-ring:#52b867;--wt-r-bg:radial-gradient(circle at 35% 30%,#e8fce9,#9be0a8 70%,#55ad66);--wt-r-glow:#52b86759;--wt-r-badge:#2b7a3d}
.wt-synth-orb[data-rarity="uncommon"]{--wt-r-ring:#4a93ea;--wt-r-bg:radial-gradient(circle at 35% 30%,#eaf5ff,#90c6fb 70%,#4a8ee0);--wt-r-glow:#4a93ea61;--wt-r-badge:#1f5da8}
.wt-synth-orb[data-rarity="rare"]{--wt-r-ring:#9b5cf0;--wt-r-bg:radial-gradient(circle at 35% 30%,#f6ebff,#cc9cf8 70%,#8c4fd8);--wt-r-glow:#9b5cf070;--wt-r-badge:#672db5}
.wt-synth-orb[data-rarity="epic"]{--wt-r-ring:#f2ae24;--wt-r-bg:radial-gradient(circle at 35% 30%,#fffbe0,#ffd86b 68%,#e59b1f);--wt-r-glow:#f2ae248f;--wt-r-badge:#9c5d05}
.wt-synth-orb--high::after{
 content:'';position:absolute;inset:-6px;border-radius:50%;pointer-events:none;
 border:2px dashed var(--wt-r-ring);opacity:.55;animation:wtSynthRay 10s linear infinite;
}
.wt-synth-orb img{width:82%;height:82%;object-fit:contain;display:block;pointer-events:none;filter:drop-shadow(0 2px 4px #00000024)}
.wt-synth-orb-fallback{font:700 22px/1 "Microsoft YaHei",sans-serif;color:#fff;text-shadow:0 1px 4px #00000040}
.wt-synth-new{
 position:absolute;top:-3px;right:-4px;padding:1px 6px;border-radius:999px;
 background:#e8486d;color:#fff;font:800 10px/1.3 sans-serif;box-shadow:0 2px 6px #e8486d66;
}
.wt-synth-tag{
 position:absolute;bottom:-6px;padding:1px 7px;border-radius:999px;
 background:var(--wt-r-badge,#2b7a3d);color:#fff;font:700 10px/1.35 "Microsoft YaHei",sans-serif;
 white-space:nowrap;box-shadow:0 1px 4px #00000026;
}
.wt-synth-orb--sm .wt-synth-tag{font-size:9px;padding:0 5px;bottom:-5px}
.wt-synth-name{
 margin-top:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
 font:600 12px/1.25 "Microsoft YaHei",sans-serif;color:var(--wt-ui-text,#69432b);
 text-shadow:0 1px 3px #ffffffcc;
}
.wt-synth-wall .wt-synth-name{font-size:11px;max-width:116px}

.wt-synth-progress{
 position:absolute;left:50%;top:246px;transform:translateX(-50%);z-index:16;
 padding:3px 12px;border-radius:999px;white-space:nowrap;
 border:1px solid var(--wt-synthesis-border,#e0b07a);
 background:var(--wt-ui-card-fill,#fff8ebf5);color:var(--wt-ui-text,#69432b);
 font:600 12px/1.35 "Microsoft YaHei",sans-serif;box-shadow:0 2px 8px #00000018;
 display:none;
}
.wt-synth-progress--show{display:block}

.synthesis-btns.wt-synth-btns-enhanced{width:auto!important;max-width:100%;gap:16px!important;flex-wrap:wrap}
.synthesis-btns.wt-synth-btns-enhanced .common-btn{min-width:124px;padding:0 18px;font-size:16px}
.common-btn.wt-synth-batch-btn{
 background:var(--wt-ui-accent-fill,#f7c87d);
 border-color:var(--wt-ui-accent,#d49449);
 color:var(--wt-ui-text,#633a20);font-weight:700;
}
.common-btn.wt-synth-batch-btn.wt-synth-batch-btn--stop{
 background:#f7b4be!important;border-color:#d8697c!important;color:#6e1d2d!important;
 filter:none!important;pointer-events:auto!important;cursor:pointer!important;
}

.wt-synth-preview-pop{
 position:absolute;left:50%;bottom:54px;transform:translateX(-50%);z-index:26;
 width:min(540px,calc(100% - 16px));padding:12px 14px;box-sizing:border-box;
 border-radius:18px;border:1.5px solid var(--wt-ui-border,#d9b084);
 background:var(--wt-ui-card-fill,#fff9eef7);color:var(--wt-ui-text,#69432b);
 box-shadow:0 10px 28px #493a3033;font:12px/1.5 "Microsoft YaHei",sans-serif;
 display:none;flex-direction:column;gap:8px;
}
.wt-synth-preview-pop.wt-synth-preview-pop--open{display:flex}
.wt-synth-preview-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.wt-synth-preview-title{font-size:14px;font-weight:700}
.wt-synth-preview-eta{color:var(--wt-ui-muted,#8e6d57)}
.wt-synth-preview-groups{display:flex;flex-wrap:wrap;gap:6px;max-height:76px;overflow-y:auto}
.wt-synth-chip{
 display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:999px;
 border:1px solid var(--wt-ui-divider,#e6d4b8);background:var(--wt-ui-surface,#fffdf8);font-size:12px;
}
.wt-synth-dot{width:8px;height:8px;border-radius:50%;flex:none}
.wt-synth-dot[data-rarity="common"]{background:#52b867}
.wt-synth-dot[data-rarity="uncommon"]{background:#4a93ea}
.wt-synth-dot[data-rarity="rare"]{background:#9b5cf0}
.wt-synth-dot[data-rarity="epic"]{background:#f2ae24}
.wt-synth-preview-checks{display:flex;flex-direction:column;gap:5px;padding-top:6px;border-top:1px solid var(--wt-ui-divider,#ecdcc6)}
.wt-synth-preview-checks label{display:flex;align-items:center;gap:6px;cursor:pointer;user-select:none}
.wt-synth-preview-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding-top:4px}
.wt-synth-preview-foot button{
 padding:5px 14px;border-radius:999px;border:1px solid var(--wt-ui-border,#d6ae83);
 background:var(--wt-ui-field,#fffaf1);color:var(--wt-ui-text,#69432b);font:600 12px/1.3 "Microsoft YaHei",sans-serif;cursor:pointer;
}
.wt-synth-preview-foot button[data-act="go"]{
 background:var(--wt-ui-accent-fill,#f6d49d);border-color:var(--wt-ui-accent,#cfa374);
}

.wt-synth-history-overlay{
 position:fixed;inset:0;z-index:10010;display:flex;align-items:center;justify-content:center;
 background:#493a3038;font:13px "Microsoft YaHei",sans-serif;color:var(--wt-ui-text,#69432b);
}
.wt-synth-history-card{
 width:min(540px,calc(100vw - 28px));max-height:min(580px,calc(100vh - 28px));
 display:flex;flex-direction:column;border-radius:20px;
 border:1.5px solid var(--wt-ui-border,#dec6a6);background:var(--wt-ui-field,#fff9ee);
 box-shadow:0 14px 40px #493a3033;padding:14px 16px;box-sizing:border-box;gap:10px;
}
.wt-synth-history-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.wt-synth-history-title{font-size:17px;font-weight:700}
.wt-synth-history-close{
 border:0;border-radius:50%;width:28px;height:28px;cursor:pointer;
 background:var(--wt-ui-hover,#f2e5d0);color:inherit;font:700 15px/1 sans-serif;
}
.wt-synth-history-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.wt-synth-history-tabs{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.wt-synth-history-tabs button,.wt-synth-history-clear{
 border:1px solid var(--wt-ui-border,#dec6a6);border-radius:999px;padding:3px 10px;
 background:var(--wt-ui-surface,#fffdf8);color:inherit;font:600 12px/1.35 "Microsoft YaHei",sans-serif;cursor:pointer;
}
.wt-synth-history-tabs button[aria-pressed="true"]{
 background:var(--wt-ui-accent-fill,#f6d49d);border-color:var(--wt-ui-accent,#cfa374);
}
.wt-synth-history-list{overflow-y:auto;flex:1;min-height:80px;display:flex;flex-direction:column;gap:8px;padding-right:2px}
.wt-synth-history-list::-webkit-scrollbar{width:5px}
.wt-synth-history-list::-webkit-scrollbar-thumb{background:var(--wt-ui-border,#d6ae83);border-radius:999px}
.wt-synth-hitem{
 border:1px solid var(--wt-ui-divider,#e6d4b8);border-radius:14px;padding:9px 11px;
 background:var(--wt-ui-surface,#fffdf8);
}
.wt-synth-hitem summary{
 cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;
}
.wt-synth-hitem summary::-webkit-details-marker{display:none}
.wt-synth-hmeta{display:flex;align-items:center;gap:6px;font-weight:700;flex-wrap:wrap}
.wt-synth-src{padding:1px 7px;border-radius:999px;font-size:11px;font-weight:700}
.wt-synth-src--batch{background:var(--wt-ui-accent-fill,#f6d49d);color:var(--wt-ui-text,#633a20)}
.wt-synth-src--auto{background:#2d8f5b;color:#fff}
.wt-synth-src--single{background:var(--wt-ui-hover,#eee2cf);color:var(--wt-ui-text,#69432b)}
.wt-synth-htime{font-size:11px;color:var(--wt-ui-muted,#8e6d57);font-family:Consolas,monospace}
.wt-synth-hbody{margin-top:8px;padding-top:8px;border-top:1px solid var(--wt-ui-divider,#efdfca);display:flex;flex-direction:column;gap:7px;font-size:12px}
.wt-synth-hlabel{font-weight:600;color:var(--wt-ui-muted,#8e6d57);margin-bottom:3px}
.wt-synth-hpills{display:flex;flex-wrap:wrap;gap:5px}
.wt-synth-hpill{
 display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;
 border:1px solid var(--wt-ui-divider,#e6d4b8);background:var(--wt-ui-field,#fff9ee);
}
.wt-synth-hpill--gain[data-rarity="epic"]{border-color:#f2ae24;background:#fff8db}
.wt-synth-hpill--gain[data-rarity="rare"]{border-color:#9b5cf0;background:#f7efff}
.wt-synth-hpill--gain[data-rarity="uncommon"]{border-color:#4a93ea;background:#eef6ff}
.wt-synth-hpill--gain[data-rarity="common"]{border-color:#52b867;background:#edfced}
.wt-synth-hpill img{width:18px;height:18px;object-fit:contain;border-radius:4px}
.wt-synth-empty{padding:24px 8px;text-align:center;color:var(--wt-ui-muted,#8e6d57);font-size:13px;line-height:1.6}

.wt-auto-synth-settings{
 padding:14px 0 6px;border-top:1px solid var(--wt-ui-divider,#ead8bd);color:var(--wt-ui-text,#8e5e43);
}
.wt-auto-synth-settings h3{font-size:15px;margin:0 0 8px;font-weight:700}
.wt-auto-synth-settings label{display:flex;align-items:flex-start;gap:8px;margin:9px 0;font-size:13px;line-height:1.45;cursor:pointer}
.wt-auto-synth-settings label.wt-auto-synth-sub{margin-left:22px;font-size:12px;color:var(--wt-ui-muted,#8e6d57)}
.wt-auto-synth-settings input[type="checkbox"]{margin-top:2px;flex:none}
.wt-auto-synth-settings p{font-size:12px;line-height:1.6;margin:6px 0 0;color:var(--wt-ui-muted,#987e69)}
`;
  doc.head.append(style);
 }

 function formatTime(ts){
  try{
   const d=new Date(ts);
   const pad=n=>String(n).padStart(2,'0');
   return `${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }catch{return ''}
 }

 function itemDisplayName(item,resolveName){
  try{
   const resolved=resolveName?.(item);
   if(resolved)return resolved;
  }catch{}
  return item?.asset_name||('#'+(item?.asset_id??''));
 }

 function itemImageSrc(item,resolveImg){
  try{return resolveImg?.(item)||''}catch{return ''}
 }

 function buildSummaryText(consumed,gained,running){
  const totalUsed=consumed.reduce((s,x)=>s+(Number(x.qty)||0),0);
  const cnt={epic:0,rare:0,uncommon:0,common:0};
  let newCnt=0;
  for(const g of gained){
   const r=C().normalizeRarity(g.rarity)||'common';
   cnt[r]=(cnt[r]||0)+1;
   if(g.is_new)newCnt++;
  }
  const parts=[];
  if(cnt.epic)parts.push(`金×${cnt.epic}`);
  if(cnt.rare)parts.push(`紫×${cnt.rare}`);
  if(cnt.uncommon)parts.push(`蓝×${cnt.uncommon}`);
  if(cnt.common)parts.push(`绿×${cnt.common}`);
  const prefix=running?'合成中：':'本次完成：';
  const suffix=newCnt?` · 含 ${newCnt} 新图鉴`:'';
  return `${prefix}消耗 ${totalUsed} → 产出 ${gained.length} 件（${parts.join(' ')}${suffix}）`;
 }

 function openHistoryDrawer({accountId,resolveName,resolveImg,listen,toast=()=>{},onHistoryChanged=()=>{}}){
  const core=C(),acc=core.normalizeAccountId(accountId);
  if(!acc){toast(tr('请先登录账号'));return ()=>{}}
  ensureStyles(document);
  document.querySelectorAll('.wt-synth-history-overlay').forEach(el=>el.remove());

  const overlay=document.createElement('div');
  overlay.className='wt-synth-history-overlay';
  overlay.innerHTML=`
<section class="wt-synth-history-card" role="dialog" aria-modal="true" aria-label="合成记录">
 <div class="wt-synth-history-head">
  <span class="wt-synth-history-title">合成记录</span>
  <button type="button" class="wt-synth-history-close" aria-label="关闭合成记录">×</button>
 </div>
 <div class="wt-synth-history-bar">
  <div class="wt-synth-history-tabs">
   <button type="button" data-filter="all" aria-pressed="true">全部</button>
   <button type="button" data-filter="batch" aria-pressed="false">一键批量</button>
   <button type="button" data-filter="auto" aria-pressed="false">后台自动</button>
   <button type="button" data-filter="single" aria-pressed="false">手动单次</button>
  </div>
  <button type="button" class="wt-synth-history-clear">清空记录</button>
 </div>
 <div class="wt-synth-history-list"></div>
</section>`;
  document.body.append(overlay);

  const listEl=overlay.querySelector('.wt-synth-history-list');
  const clearBtn=overlay.querySelector('.wt-synth-history-clear');
  let filter='all',confirmClear=false,clearTimer=null,disposed=false,unlisten=null;

  function render(){
   if(disposed)return;
   const all=core.readHistory(acc);
   const visible=filter==='all'?all:all.filter(r=>r.source===filter);
   listEl.replaceChildren();
   if(!visible.length){
    const empty=document.createElement('div');
    empty.className='wt-synth-empty';
    empty.textContent=all.length?tr('当前分类下暂无合成记录。'):tr('暂无合成记录。使用一键合成、手动合成或开启后台自动合成后，消耗与产出将记录在这里。');
    listEl.append(empty);
    return;
   }
   visible.forEach((rec,idx)=>{
    const details=document.createElement('details');
    details.className='wt-synth-hitem';
    if(idx===0)details.open=true;
    const summary=document.createElement('summary');
    const meta=document.createElement('span');
    meta.className='wt-synth-hmeta';
    const srcTag=document.createElement('span');
    srcTag.className='wt-synth-src wt-synth-src--'+rec.source;
    srcTag.textContent=tr(SOURCE_TEXT[rec.source]||SOURCE_TEXT.batch);
    const title=document.createElement('span');
    title.textContent=`${tr(MODE_TEXT[rec.mode]||MODE_TEXT.upgrade)} ×${rec.count}`;
    meta.append(srcTag,title);
    const time=document.createElement('span');
    time.className='wt-synth-htime';
    time.setAttribute('data-wt-user-text','');
    time.textContent=formatTime(rec.at);
    summary.append(meta,time);

    const body=document.createElement('div');
    body.className='wt-synth-hbody';

    const totalMat=rec.consumed.reduce((s,c)=>s+(Number(c.qty)||0),0);
    const cWrap=document.createElement('div');
    const cLabel=document.createElement('div');
    cLabel.className='wt-synth-hlabel';
    cLabel.textContent=tr(`消耗材料（共 ${totalMat} 个）`);
    const cPills=document.createElement('div');
    cPills.className='wt-synth-hpills';
    for(const m of rec.consumed){
     const pill=document.createElement('span');
     pill.className='wt-synth-hpill';
     const dot=document.createElement('span');
     dot.className='wt-synth-dot';
     dot.dataset.rarity=m.rarity||'common';
     const nm=document.createElement('span');
     nm.setAttribute('data-wt-user-text','');
     nm.textContent=itemDisplayName(m,resolveName);
     const qty=document.createElement('strong');
     qty.setAttribute('data-wt-user-text','');
     qty.textContent='×'+m.qty;
     pill.append(dot,nm,qty);
     cPills.append(pill);
    }
    cWrap.append(cLabel,cPills);

    const gWrap=document.createElement('div');
    const gLabel=document.createElement('div');
    gLabel.className='wt-synth-hlabel';
    gLabel.textContent=tr(`获得物品（共 ${rec.gained.length} 件）`);
    const gPills=document.createElement('div');
    gPills.className='wt-synth-hpills';
    for(const g of rec.gained){
     const pill=document.createElement('span');
     pill.className='wt-synth-hpill wt-synth-hpill--gain';
     pill.dataset.rarity=g.rarity||'common';
     const src=itemImageSrc(g,resolveImg);
     if(src){
      const img=document.createElement('img');
      img.src=src;img.alt='';img.loading='lazy';img.decoding='async';
      img.onerror=()=>img.remove();
      pill.append(img);
     }
     const nm=document.createElement('span');
     nm.setAttribute('data-wt-user-text','');
     nm.textContent=itemDisplayName(g,resolveName);
     pill.append(nm);
     if(g.is_new){
      const nb=document.createElement('span');
      nb.className='wt-synth-new';
      nb.style.position='static';
      nb.textContent='NEW';
      pill.append(nb);
     }
     gPills.append(pill);
    }
    gWrap.append(gLabel,gPills);

    body.append(cWrap,gWrap);
    details.append(summary,body);
    listEl.append(details);
   });
  }

  function close(){
   if(disposed)return;
   disposed=true;
   clearTimeout(clearTimer);
   window.removeEventListener('storage',onStorage);
   window.removeEventListener('keydown',onKey);
   unlisten?.();
   overlay.remove();
  }
  function onKey(e){if(e.key==='Escape')close()}
  function onStorage(e){if(!e.key||e.key===core.HISTORY_PREFIX+acc)render()}

  overlay.addEventListener('mousedown',e=>e.stopPropagation());
  overlay.addEventListener('click',e=>{e.stopPropagation();if(e.target===overlay)close()});
  overlay.querySelector('.wt-synth-history-close').addEventListener('click',close);
  overlay.querySelectorAll('.wt-synth-history-tabs button').forEach(btn=>{
   btn.addEventListener('click',()=>{
    filter=btn.dataset.filter||'all';
    overlay.querySelectorAll('.wt-synth-history-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    render();
   });
  });
  clearBtn.addEventListener('click',()=>{
   if(!confirmClear){
    confirmClear=true;
    clearBtn.textContent=tr('再次点击确认清空');
    clearTimer=setTimeout(()=>{confirmClear=false;if(!disposed)clearBtn.textContent=tr('清空记录')},3500);
    return;
   }
   clearTimeout(clearTimer);confirmClear=false;clearBtn.textContent=tr('清空记录');
   core.clearHistory(acc);
   render();
   onHistoryChanged();
  });

  window.addEventListener('storage',onStorage);
  window.addEventListener('keydown',onKey);
  if(typeof listen==='function'){
   Promise.resolve(listen(core.HISTORY_EVENT,()=>render())).then(stop=>{
    if(disposed)stop?.();else unlisten=stop;
   }).catch(()=>{});
  }
  render();
  return close;
 }

 function mountExchangeEnhancer(ctx){
  const core=C();
  ensureStyles(document);
  let disposed=false,running=false,stopRequested=false,previewOpen=false;
  let stageConsumed=[],stageGained=[],renderedCount=0;
  let closeDrawer=null,unlistenHist=null,unlistenCfg=null,pollTimer=null;
  const ownerId='panel-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);

  function findParts(){
   const panel=ctx.root?.()||document.querySelector('.synthesis-panel');
   if(!panel)return null;
   const main=panel.querySelector('.synthesis-main');
   const btns=panel.querySelector('.synthesis-btns');
   if(!main||!btns)return null;
   return {panel,main,btns};
  }

  let parts=findParts();
  if(!parts)return {dispose(){},recordSingle(){}};

  // 1. 图一：左侧合成记录入口按钮
  const historyBtn=document.createElement('button');
  historyBtn.type='button';
  historyBtn.className='wt-synth-history-btn';
  historyBtn.title=tr('查看合成历史（含消耗材料与获得物品）');
  historyBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>合成记录</span><span class="wt-synth-history-badge">0</span>';
  const badgeEl=historyBtn.querySelector('.wt-synth-history-badge');

  // 2. 图二：方案 B 自适应多结果舞台
  const stageEl=document.createElement('div');
  stageEl.className='wt-synth-stage';
  const summaryEl=document.createElement('div');
  summaryEl.className='wt-synth-summary';
  const summaryTextEl=document.createElement('span');
  const summaryDetailBtn=document.createElement('button');
  summaryDetailBtn.type='button';summaryDetailBtn.dataset.act='detail';summaryDetailBtn.textContent='查看明细';
  const summaryClearBtn=document.createElement('button');
  summaryClearBtn.type='button';summaryClearBtn.dataset.act='clear';summaryClearBtn.textContent='清空展示';
  summaryEl.append(summaryTextEl,summaryDetailBtn,summaryClearBtn);
  const stageBodyEl=document.createElement('div');
  stageEl.append(summaryEl,stageBodyEl);

  // 3. 合成进行中进度条
  const progressEl=document.createElement('div');
  progressEl.className='wt-synth-progress';
  progressEl.setAttribute('role','status');

  // 4. 轻量预览确认卡片
  const previewEl=document.createElement('div');
  previewEl.className='wt-synth-preview-pop';
  previewEl.innerHTML=`
<div class="wt-synth-preview-head">
 <span class="wt-synth-preview-title">一键批量合成预览</span>
 <span class="wt-synth-preview-eta"></span>
</div>
<div class="wt-synth-preview-groups"></div>
<div class="wt-synth-preview-checks">
 <label data-opt="mode-opt"><input type="checkbox" data-input="mode-opt"><span></span></label>
 <label><input type="checkbox" data-input="skip-confirm"><span>以后不再提示，点击一键合成直接开始（可在设置中恢复）</span></label>
</div>
<div class="wt-synth-preview-foot">
 <button type="button" data-act="cancel">取消</button>
 <button type="button" data-act="go">确认开始合成</button>
</div>`;
  const previewEtaEl=previewEl.querySelector('.wt-synth-preview-eta');
  const previewGroupsEl=previewEl.querySelector('.wt-synth-preview-groups');
  const modeOptInput=previewEl.querySelector('[data-input="mode-opt"]');
  const modeOptSpan=previewEl.querySelector('[data-opt="mode-opt"] span');
  const skipConfirmInput=previewEl.querySelector('[data-input="skip-confirm"]');

  // 5. 底部一键合成按钮
  const batchBtn=document.createElement('button');
  batchBtn.type='button';
  batchBtn.className='common-btn wt-synth-batch-btn';
  batchBtn.textContent='一键合成';

  function attachDom(){
   const current=findParts();
   if(!current)return false;
   parts=current;
   if(!historyBtn.isConnected)parts.main.append(historyBtn);
   if(!stageEl.isConnected)parts.main.append(stageEl);
   if(!progressEl.isConnected)parts.main.append(progressEl);
   if(!previewEl.isConnected)parts.main.append(previewEl);
   parts.btns.classList.add('wt-synth-btns-enhanced');
   if(!batchBtn.isConnected)parts.btns.append(batchBtn);
   return true;
  }

  function pulseHistory(){
   updateHistoryBadge();
   historyBtn.classList.remove('wt-synth-pulse');
   void historyBtn.offsetWidth;
   historyBtn.classList.add('wt-synth-pulse');
  }

  function updateHistoryBadge(){
   const st=ctx.getState();
   const count=st.loggedIn?core.readHistory(st.accountId).length:0;
   badgeEl.textContent=count>99?'99+':String(count);
  }

  function clearStage(){
   stageConsumed=[];stageGained=[];renderedCount=0;
   parts?.main?.classList.remove('wt-synth-stage--active');
   stageBodyEl.replaceChildren();
  }

  function makeCard(item,large,animate){
   const card=document.createElement('div');
   card.className='wt-synth-card'+(animate?' wt-synth-card--new':'');
   const orb=document.createElement('div');
   const r=core.normalizeRarity(item.rarity)||'common';
   orb.className='wt-synth-orb '+(large?'wt-synth-orb--lg':'wt-synth-orb--sm')+(r==='epic'||r==='rare'?' wt-synth-orb--high':'');
   orb.dataset.rarity=r;
   const src=itemImageSrc(item,ctx.resolveImg);
   if(src){
    const img=document.createElement('img');
    img.src=src;img.alt='';img.draggable=false;img.decoding='async';
    img.onerror=()=>{
     img.remove();
     const fb=document.createElement('span');fb.className='wt-synth-orb-fallback';
     fb.textContent=RARITY_TEXT[r]||'?';orb.append(fb);
    };
    orb.append(img);
   }else{
    const fb=document.createElement('span');fb.className='wt-synth-orb-fallback';
    fb.textContent=RARITY_TEXT[r]||'?';orb.append(fb);
   }
   if(item.is_new){
    const nb=document.createElement('span');nb.className='wt-synth-new';nb.textContent='NEW';
    orb.append(nb);
   }
   const tag=document.createElement('span');
   tag.className='wt-synth-tag';
   tag.textContent=`${tr(RARITY_TEXT[r]||'')}·${tr(TYPE_TEXT[item.asset_type]||'')}`;
   orb.append(tag);

   const name=document.createElement('div');
   name.className='wt-synth-name';
   name.setAttribute('data-wt-user-text','');
   const display=itemDisplayName(item,ctx.resolveName);
   name.textContent=display;name.title=display;
   card.append(orb,name);
   return card;
  }

  function renderStage(){
   if(!parts?.main)return;
   if(stageGained.length<2){
    parts.main.classList.remove('wt-synth-stage--active');
    stageBodyEl.replaceChildren();
    renderedCount=stageGained.length;
    return;
   }
   parts.main.classList.add('wt-synth-stage--active');
   summaryTextEl.textContent=tr(buildSummaryText(stageConsumed,stageGained,running));
   const isWall=stageGained.length>=4;
   const prevWasWall=stageBodyEl.classList.contains('wt-synth-wall');
   stageBodyEl.className=isWall?'wt-synth-wall':'wt-synth-orbs';
   if(prevWasWall!==isWall||stageBodyEl.children.length>stageGained.length){
    stageBodyEl.replaceChildren();
    renderedCount=0;
   }
   for(let i=renderedCount;i<stageGained.length;i++){
    stageBodyEl.append(makeCard(stageGained[i],!isWall,i>=renderedCount));
   }
   renderedCount=stageGained.length;
   if(isWall)stageBodyEl.scrollTop=stageBodyEl.scrollHeight;
  }

  function currentPlan(){
   const st=ctx.getState();
   const cfg=core.readSettings();
   const mode=st.tabMode==='same'?'same':'upgrade';
   return {
    cfg,
    mode,
    plan:core.estimateBatchPlan(st.bagList||[],st.atlasList||[],{
     mode,
     cascade:cfg.batchCascade,
     sameTopOnly:cfg.batchSameTopOnly,
     skipCompleteTop:false
    })
   };
  }

  function renderPreview(){
   if(!previewOpen){
    previewEl.classList.remove('wt-synth-preview-pop--open');
    return;
   }
   const {cfg,mode,plan}=currentPlan();
   if(plan.totalSteps<=0){
    previewOpen=false;
    previewEl.classList.remove('wt-synth-preview-pop--open');
    return;
   }
   previewEl.classList.add('wt-synth-preview-pop--open');
   const sec=Math.max(1,Math.ceil(plan.totalSteps*0.5));
   previewEtaEl.textContent=tr(`共 ${plan.totalSteps}${plan.hasCascadePotential?'+':''} 次 · 约 ${sec} 秒`);
   previewGroupsEl.replaceChildren();
   for(const g of plan.groups){
    const chip=document.createElement('span');
    chip.className='wt-synth-chip';
    const dot=document.createElement('span');
    dot.className='wt-synth-dot';dot.dataset.rarity=g.rarity;
    const text=document.createElement('span');
    text.textContent=tr(`${TYPE_TEXT[g.assetType]||g.assetType}·${RARITY_TEXT[g.rarity]||g.rarity} ×${g.steps}（耗 ${g.materials}）`);
    chip.append(dot,text);
    previewGroupsEl.append(chip);
   }
   if(mode==='upgrade'){
    modeOptInput.checked=cfg.batchCascade;
    modeOptSpan.textContent=tr('允许低→高级联继续合成（升阶出的新重复继续合）');
   }else{
    modeOptInput.checked=cfg.batchSameTopOnly;
    modeOptSpan.textContent=tr('仅平阶无法升阶的顶阶重复（金角色 / 紫配件 / 紫表情）');
   }
   skipConfirmInput.checked=cfg.skipBatchConfirm;
  }

  function syncUi(){
   if(disposed)return;
   if(!attachDom())return;
   updateHistoryBadge();
   const st=ctx.getState();
   if(running){
    batchBtn.classList.remove('common-btn--disabled');
    batchBtn.classList.add('wt-synth-batch-btn--stop');
    batchBtn.disabled=false;
    return;
   }
   batchBtn.classList.remove('wt-synth-batch-btn--stop');
   const loading=st.bagListLoading||st.bagListFailed||st.isSubmitting||(st.tabMode!=='same'&&st.loggedIn&&(st.atlasListStatus==='idle'||(st.atlasListStatus==='failed'&&st.atlasListLoading)));
   const {plan}=currentPlan();
   if(!st.loggedIn){
    batchBtn.textContent=tr('一键合成');
    batchBtn.classList.remove('common-btn--disabled');
    batchBtn.disabled=false;
    batchBtn.title=tr('登录后可批量合成');
   }else if(loading||plan.totalSteps<=0){
    batchBtn.textContent=tr('一键合成');
    batchBtn.classList.add('common-btn--disabled');
    batchBtn.disabled=true;
    batchBtn.title=tr('当前暂无可批量合成的重复素材');
   }else{
    batchBtn.textContent=tr(`一键合成 (${plan.totalSteps}${plan.hasCascadePotential?'+':''}次)`);
    batchBtn.classList.remove('common-btn--disabled');
    batchBtn.disabled=false;
    batchBtn.title=tr('按原版规则批量合成多余素材（每种保留 1 个）');
   }
   if(previewOpen)renderPreview();
  }

  async function startBatch(){
   if(running||disposed)return;
   const st=ctx.getState();
   if(!st.loggedIn){ctx.openLogin?.();return}
   const startAccount=core.normalizeAccountId(st.accountId);
   const startTab=st.tabMode==='same'?'same':'upgrade';
   const {cfg,plan}=currentPlan();
   if(plan.totalSteps<=0){ctx.toast?.(tr('暂无可批量合成的重复素材'));return}
   if(!core.acquireBusyLease(ownerId,startAccount)){ctx.toast?.(tr('后台自动合成正在进行中，请稍候再试'));return}

   previewOpen=false;
   previewEl.classList.remove('wt-synth-preview-pop--open');
   running=true;stopRequested=false;
   stageConsumed=[];stageGained=[];renderedCount=0;
   ctx.clearSingle?.();
   parts?.main?.classList.add('wt-synth-running');
   progressEl.classList.add('wt-synth-progress--show');

   let estTotal=plan.totalSteps;
   batchBtn.textContent=tr(`停止合成 (0/${estTotal})`);
   syncUi();

   try{
    const res=await core.runSynthesisPlan({
     items:st.bagList||[],
     catalog:st.atlasList||[],
     mode:startTab,
     cascade:cfg.batchCascade,
     sameTopOnly:cfg.batchSameTopOnly,
     skipCompleteTop:false,
     maxSteps:150,
     delayMs:450,
     sendUpgrade:ids=>ctx.callUpgrade(ids),
     sendSame:ids=>ctx.callSame(ids),
     unwrap:resp=>ctx.unwrap(resp),
     shouldContinue:()=>{
      if(disposed||stopRequested)return false;
      const now=ctx.getState();
      return now.loggedIn&&core.normalizeAccountId(now.accountId)===startAccount&&(now.tabMode==='same'?'same':'upgrade')===startTab;
     },
     onStepStart:({stepIndex,step})=>{
      core.acquireBusyLease(ownerId,startAccount);
      const shownTotal=Math.max(estTotal,stepIndex+1);
      batchBtn.textContent=tr(`停止合成 (${stepIndex+1}/${shownTotal})`);
      progressEl.textContent=tr(`正在合成第 ${stepIndex+1} 次：${TYPE_TEXT[step.assetType]||''}·${RARITY_TEXT[step.rarity]||''} ×${step.assetIds.length}`);
     },
     onStepComplete:({step,gained,consumed,gainedList})=>{
      stageConsumed=consumed;
      stageGained=gainedList;
      if(gainedList.length===1){
       ctx.showSingle?.(gained);
      }else{
       ctx.clearSingle?.();
       renderStage();
      }
      ctx.reportSucc?.(step.mode==='same'?'same_level':'level_up',gained);
     }
    });

    if(res.completed>0){
     core.appendHistory(startAccount,{source:'batch',mode:res.mode,consumed:res.consumed,gained:res.gained});
     pulseHistory();
     ctx.emit?.(core.HISTORY_EVENT,{accountId:startAccount,source:'batch'}).catch?.(()=>{});
     ctx.onSuccess?.();
    }
    if(res.error){
     ctx.handleError?.(res.error);
    }else if(res.stopped&&res.completed>0){
     ctx.toast?.(tr(`已停止批量合成，已完成 ${res.completed} 次`));
    }
   }finally{
    running=false;stopRequested=false;
    core.releaseBusyLease(ownerId);
    parts?.main?.classList.remove('wt-synth-running');
    progressEl.classList.remove('wt-synth-progress--show');
    renderStage();
    syncUi();
   }
  }

  function recordSingle(consumed,gained){
   const st=ctx.getState();
   const acc=core.normalizeAccountId(st.accountId);
   if(!acc||!gained)return;
   clearStage();
   core.appendHistory(acc,{
    source:'single',
    mode:st.tabMode==='same'?'same':'upgrade',
    consumed,
    gained:[gained]
   });
   pulseHistory();
   ctx.emit?.(core.HISTORY_EVENT,{accountId:acc,source:'single'}).catch?.(()=>{});
  }

  // Event wiring
  for(const el of [historyBtn,previewEl,summaryEl]){
   el.addEventListener('mousedown',e=>e.stopPropagation());
   el.addEventListener('click',e=>e.stopPropagation());
  }
  historyBtn.addEventListener('click',()=>{
   previewOpen=false;previewEl.classList.remove('wt-synth-preview-pop--open');
   const st=ctx.getState();
   closeDrawer?.();
   closeDrawer=openHistoryDrawer({
    accountId:st.accountId,
    resolveName:ctx.resolveName,
    resolveImg:ctx.resolveImg,
    listen:ctx.listen,
    toast:ctx.toast,
    onHistoryChanged:updateHistoryBadge
   });
  });
  summaryDetailBtn.addEventListener('click',()=>historyBtn.click());
  summaryClearBtn.addEventListener('click',()=>{if(!running)clearStage()});
  batchBtn.addEventListener('click',e=>{
   e.stopPropagation();
   if(running){stopRequested=true;return}
   const st=ctx.getState();
   if(!st.loggedIn){ctx.openLogin?.();return}
   const {cfg,plan}=currentPlan();
   if(plan.totalSteps<=0){ctx.toast?.(tr('暂无可批量合成的重复素材'));return}
   if(cfg.skipBatchConfirm){
    startBatch();
   }else{
    previewOpen=!previewOpen;
    renderPreview();
   }
  });
  modeOptInput.addEventListener('change',()=>{
   const st=ctx.getState();
   const patch=st.tabMode==='same'?{batchSameTopOnly:modeOptInput.checked}:{batchCascade:modeOptInput.checked};
   core.saveSettings(patch);
   ctx.emit?.(core.SETTINGS_EVENT,{}).catch?.(()=>{});
   renderPreview();syncUi();
  });
  previewEl.querySelector('[data-act="cancel"]').addEventListener('click',()=>{
   previewOpen=false;previewEl.classList.remove('wt-synth-preview-pop--open');
  });
  previewEl.querySelector('[data-act="go"]').addEventListener('click',()=>{
   if(skipConfirmInput.checked){
    core.saveSettings({skipBatchConfirm:true});
    ctx.emit?.(core.SETTINGS_EVENT,{}).catch?.(()=>{});
   }
   startBatch();
  });

  // Close preview when clicking elsewhere in synthesis panel
  const onDocClick=()=>{if(previewOpen){previewOpen=false;previewEl.classList.remove('wt-synth-preview-pop--open')}};
  document.addEventListener('click',onDocClick);

  const onStorage=e=>{
   if(!e.key||e.key===core.SETTINGS_KEY){syncUi();if(previewOpen)renderPreview()}
   if(!e.key||e.key.startsWith(core.HISTORY_PREFIX))pulseHistory();
  };
  window.addEventListener('storage',onStorage);

  if(typeof ctx.listen==='function'){
   Promise.resolve(ctx.listen(core.HISTORY_EVENT,()=>pulseHistory())).then(s=>{if(disposed)s?.();else unlistenHist=s}).catch(()=>{});
   Promise.resolve(ctx.listen(core.SETTINGS_EVENT,()=>syncUi())).then(s=>{if(disposed)s?.();else unlistenCfg=s}).catch(()=>{});
  }

  let lastTab=ctx.getState().tabMode,lastAcc=core.normalizeAccountId(ctx.getState().accountId);
  const onStateChange=()=>{
   const st=ctx.getState();
   const acc=core.normalizeAccountId(st.accountId);
   if(st.tabMode!==lastTab||acc!==lastAcc){
    lastTab=st.tabMode;lastAcc=acc;
    previewOpen=false;previewEl.classList.remove('wt-synth-preview-pop--open');
    if(!running)clearStage();
   }
   syncUi();
  };
  let stopWatch=null;
  if(typeof ctx.watch==='function'){
   stopWatch=ctx.watch(onStateChange);
  }else{
   pollTimer=setInterval(onStateChange,400);
  }

  attachDom();
  syncUi();

  return {
   sync:onStateChange,
   recordSingle,
   clearStage,
   dispose(){
    disposed=true;stopRequested=true;
    core.releaseBusyLease(ownerId);
    clearInterval(pollTimer);
    stopWatch?.();
    closeDrawer?.();
    unlistenHist?.();unlistenCfg?.();
    document.removeEventListener('click',onDocClick);
    window.removeEventListener('storage',onStorage);
    historyBtn.remove();stageEl.remove();progressEl.remove();previewEl.remove();batchBtn.remove();
    parts?.main?.classList.remove('wt-synth-stage--active','wt-synth-running');
    parts?.btns?.classList.remove('wt-synth-btns-enhanced');
   }
  };
 }

 function mountAutoSynthesisSettings({root,toast=()=>{},listen,emit}){
  if(!root)return ()=>{};
  const core=C();
  ensureStyles(root.ownerDocument||document);
  let disposed=false,unlisten=null;

  const section=document.createElement('section');
  section.className='wt-auto-synth-settings';
  section.innerHTML=`
<h3>一键与自动合成</h3>
<label><input type="checkbox" data-k="autoUpgrade"><span>满 10 个重复素材自动升阶合成</span></label>
<label><input type="checkbox" data-k="autoSameTop"><span>满 5 个顶阶重复素材自动平阶合成（金角色 / 紫配件 / 紫表情）</span></label>
<label class="wt-auto-synth-sub"><input type="checkbox" data-k="skipCompleteTop"><span>某品类顶阶全图鉴集齐后自动跳过平阶</span></label>
<label><input type="checkbox" data-k="skipBatchConfirm"><span>一键合成跳过预览确认（点击直接开始）</span></label>
<p>沿用原版规则：同类别同稀有度汇总、每种素材保留 1 个；后台自动合成会在联网且未手动合成时串行节流执行，并自动记入合成页「合成记录」。</p>`;
  root.replaceChildren(section);

  const inputs=Object.fromEntries([...section.querySelectorAll('input[data-k]')].map(el=>[el.dataset.k,el]));

  function render(){
   if(disposed)return;
   const cfg=core.readSettings();
   for(const [k,el] of Object.entries(inputs))el.checked=!!cfg[k];
   inputs.skipCompleteTop.disabled=!cfg.autoSameTop;
  }

  for(const [k,el] of Object.entries(inputs)){
   el.addEventListener('change',async()=>{
    try{
     core.saveSettings({[k]:el.checked});
     render();
     await emit?.(core.SETTINGS_EVENT,{});
    }catch{
     render();
     toast(tr('自动合成设置保存失败'));
    }
   });
  }

  const onStorage=e=>{if(!e.key||e.key===core.SETTINGS_KEY)render()};
  window.addEventListener('storage',onStorage);
  if(typeof listen==='function'){
   Promise.resolve(listen(core.SETTINGS_EVENT,render)).then(stop=>{if(disposed)stop?.();else unlisten=stop}).catch(()=>{});
  }
  render();
  return ()=>{
   disposed=true;
   window.removeEventListener('storage',onStorage);
   unlisten?.();
   root.replaceChildren();
  };
 }

 function startAutoSynthesisDaemon(ctx){
  const core=C();
  let disposed=false,running=false,timer=null,backoffUntil=0,loadTriedAccount='',unlisten=null;
  const stops=[];
  const ownerId='daemon-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);
  const now=ctx.now||(()=>Date.now());
  const debounceMs=Number.isFinite(ctx.debounceMs)?ctx.debounceMs:3000;
  const delayMs=Number.isFinite(ctx.delayMs)?ctx.delayMs:500;
  const maxSteps=Number.isFinite(ctx.maxSteps)?ctx.maxSteps:30;

  function schedule(ms=debounceMs){
   if(disposed)return;
   const cfg=core.readSettings();
   if(!cfg.autoUpgrade&&!cfg.autoSameTop){clearTimeout(timer);timer=null;return}
   clearTimeout(timer);
   timer=setTimeout(()=>{timer=null;void runPass()},Math.max(0,ms));
  }

  async function runPass(){
   if(disposed||running)return;
   const cfg=core.readSettings();
   if(!cfg.autoUpgrade&&!cfg.autoSameTop)return;
   const acc=core.normalizeAccountId(ctx.account?.());
   if(!acc||!ctx.online?.()||ctx.blocked?.())return;
   if(now()<backoffUntil){schedule(backoffUntil-now()+200);return}
   if(core.isBusyLeaseActive(acc,ownerId,localStorage,now)){schedule(4000);return}

   let items=ctx.inventory?.()||[];
   let catalog=ctx.catalog?.()||[];
   const needLoad=(!items.length||(cfg.autoSameTop&&!catalog.length))&&loadTriedAccount!==acc;
   if(needLoad&&typeof ctx.load==='function'){
    loadTriedAccount=acc;
    try{await ctx.load()}catch{}
    if(disposed||core.normalizeAccountId(ctx.account?.())!==acc)return;
    items=ctx.inventory?.()||[];
    catalog=ctx.catalog?.()||[];
   }
   if(!items.length)return;

   // Quick pre-check before acquiring lease
   if(!core.hasPendingAutoStep(items,catalog,{autoUpgrade:cfg.autoUpgrade,autoSameTop:cfg.autoSameTop,skipCompleteTop:cfg.skipCompleteTop}))return;

   if(!core.acquireBusyLease(ownerId,acc,15000,localStorage,now)){schedule(4000);return}
   running=true;
   try{
    const res=await core.runSynthesisPlan({
     items,
     catalog,
     mode:'auto',
     autoUpgrade:cfg.autoUpgrade,
     autoSameTop:cfg.autoSameTop,
     skipCompleteTop:cfg.skipCompleteTop,
     maxSteps,
     delayMs,
     sendUpgrade:ids=>ctx.sendUpgrade(ids),
     sendSame:ids=>ctx.sendSame(ids),
     unwrap:resp=>ctx.unwrap(resp),
     shouldContinue:()=>{
      if(disposed)return false;
      const curCfg=core.readSettings();
      if(curCfg.autoUpgrade!==cfg.autoUpgrade||curCfg.autoSameTop!==cfg.autoSameTop||curCfg.skipCompleteTop!==cfg.skipCompleteTop)return false;
      if(!curCfg.autoUpgrade&&!curCfg.autoSameTop)return false;
      if(core.normalizeAccountId(ctx.account?.())!==acc||!ctx.online?.()||ctx.blocked?.())return false;
      if(core.isBusyLeaseActive(acc,ownerId,localStorage,now))return false;
      return true;
     },
     onStepStart:()=>core.acquireBusyLease(ownerId,acc,15000,localStorage,now),
     sleep:ctx.sleep
    });

    if(res.completed>0){
     core.appendHistory(acc,{source:'auto',mode:res.mode,consumed:res.consumed,gained:res.gained});
     ctx.emit?.(core.HISTORY_EVENT,{accountId:acc,source:'auto'}).catch?.(()=>{});
     await Promise.resolve(ctx.onSuccess?.()).catch(()=>{});
     ctx.toast?.(tr(`后台自动合成完成：共 ${res.completed} 次（已记入合成记录）`));
    }
    if(res.error){
     backoffUntil=now()+60000;
    }else if(res.stopped){
     const curCfg=core.readSettings();
     if(curCfg.autoUpgrade||curCfg.autoSameTop)schedule(1500);
    }else if(res.hasMore){
     schedule(5000);
    }
   }finally{
    running=false;
    core.releaseBusyLease(ownerId);
   }
  }

  function sync(){
   const cfg=core.readSettings();
   if(cfg.autoUpgrade||cfg.autoSameTop)schedule(1200);
   else{clearTimeout(timer);timer=null}
  }

  const onStorage=e=>{if(!e.key||e.key===core.SETTINGS_KEY)sync()};
  window.addEventListener('storage',onStorage);

  if(typeof ctx.watch==='function'){
   stops.push(ctx.watch(()=>{
    const acc=core.normalizeAccountId(ctx.account?.());
    if(!acc)loadTriedAccount='';
    schedule();
   }));
  }
  if(typeof ctx.listen==='function'){
   Promise.resolve(ctx.listen(core.SETTINGS_EVENT,sync)).then(stop=>{if(disposed)stop?.();else unlisten=stop}).catch(()=>{});
  }

  sync();

  return {
   sync,
   trigger:()=>runPass(),
   dispose(){
    disposed=true;
    clearTimeout(timer);timer=null;
    core.releaseBusyLease(ownerId);
    window.removeEventListener('storage',onStorage);
    unlisten?.();
    stops.forEach(s=>s?.());
   }
  };
 }

 return {mountExchangeEnhancer,mountAutoSynthesisSettings,startAutoSynthesisDaemon,openHistoryDrawer};
})();

export const mountExchangeEnhancer=__wtSynthBatchUi.mountExchangeEnhancer;
export const mountAutoSynthesisSettings=__wtSynthBatchUi.mountAutoSynthesisSettings;
export const startAutoSynthesisDaemon=__wtSynthBatchUi.startAutoSynthesisDaemon;
export const openSynthesisHistoryDrawer=__wtSynthBatchUi.openHistoryDrawer;
