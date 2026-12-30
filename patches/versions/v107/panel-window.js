// Only mounted in the native panel WebView. Tauri positions and work areas are
// physical pixels. Store dimensions in logical pixels across DPI changes.
function __wtPanelRect(el){
 const r=el.getBoundingClientRect(),z=Number(document.body.style.zoom)||1;
 return {left:r.left/z,right:r.right/z,top:r.top/z,bottom:r.bottom/z,width:r.width/z,height:r.height/z};
}
function __wtPanelWindow(win){
 const key='wt-panel-bounds-v1',clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 let collapsed=false,ready=false,dead=false,timer,sequence=0,queue=Promise.resolve(),zoom=1;
 const base=()=>collapsed?958:1100;
 const dispose=[];
 const sheet=document.createElement('style');
 sheet.textContent=`
 .panel-window-root .role-panel>.wt-ui-feature{position:absolute;z-index:4;left:58px;top:8px;right:95px;height:36px;margin:0;padding:0;display:flex;align-items:center;gap:18px;background:none;border:none}
 .role-panel>.wt-ui-feature header{flex:none}
 .role-panel>.wt-ui-feature header>div{display:none}
 .role-panel>.wt-ui-feature label{margin:0!important;line-height:1.25}
 .role-panel>.wt-ui-feature input{flex:none;accent-color:var(--wt-ui-text,#885532)}
 .role-panel .preset-content{flex:none;height:264px;margin-bottom:12px}
 .role-panel .atlas-tab{margin-bottom:8px}
 .role-panel .atlas-select{margin-bottom:4px;row-gap:4px}
 .role-panel .atlas-content{min-height:0}
 .role-panel .panel-content:has(.atlas-select) .preset-content{zoom:.9}
 `;
 document.head.append(sheet);
 function fit(){
  if(!window.innerWidth||!window.innerHeight)return;
  zoom=Math.floor(Math.min(window.innerWidth/base(),window.innerHeight/760)*10000)/10000||1;
  document.body.style.zoom=String(zoom);
  const pct=document.querySelector('[data-wt-panel-percent]');
  if(pct)pct.textContent=Math.round(zoom*100)+'%';
 }
 function read(){
  try{
   const a=JSON.parse(localStorage.getItem(key));
   if(a&&[a.x,a.y,a.width,a.height].every(Number.isFinite)&&a.width>0&&a.height>0)return a;
  }catch{}
 }
 function save(){
  if(!ready||dead||document.hidden||!window.innerWidth||!window.innerHeight)return;
  const stamp=++sequence,w=window.innerWidth+(collapsed?142*zoom:0),h=window.innerHeight;
  win.outerPosition().then(({x,y})=>{
   if(stamp===sequence&&ready&&!dead&&x>-31000&&y>-31000)
    localStorage.setItem(key,JSON.stringify({x,y,width:w,height:h}));
  }).catch(()=>{});
 }
 function later(){
  clearTimeout(timer);
  if(ready&&!dead)timer=setTimeout(save,150);
 }
 function resize(){fit();later()}
 function apply(scale){
  ready=false;clearTimeout(timer);
  const stamp=++sequence,stored=read();
  queue=queue.then(async()=>{
   if(dead||stamp!==sequence)return;
   const pos=await win.outerPosition().catch(()=>({x:window.screenX,y:window.screenY}));
   const monitors=await availableMonitors().catch(()=>[]);
   const point=scale||!stored?pos:stored;
   const target=monitors.find(m=>point.x>=m.position.x&&point.y>=m.position.y&&point.x<m.position.x+m.size.width&&point.y<m.position.y+m.size.height)
    ||await currentMonitor().catch(()=>null)||monitors[0];
   const dpi=target?.scaleFactor||window.devicePixelRatio||1;
   const area=target?.workArea||target||{position:{x:window.screen.availLeft||0,y:window.screen.availTop||0},size:{width:window.screen.availWidth*dpi,height:window.screen.availHeight*dpi}};
   const {width:mw,height:mh}=area.size;
   const limit=Math.min(1,mw/(base()*dpi),mh/(760*dpi));
   const min=Math.min(.6,limit);
   const z=scale?clamp(scale,min,2):0;
   const width=z?base()*z:stored?stored.width-(collapsed?142*Math.min(stored.width/1100,stored.height/760):0):window.innerWidth;
   const height=z?760*z:stored?.height||window.innerHeight;
   const ratio=Math.min(1,mw/(width*dpi),mh/(height*dpi));
   const w=Math.min(mw,Math.round(Math.max(min*base(),width*ratio)*dpi));
   const h=Math.min(mh,Math.round(Math.max(min*760,height*ratio)*dpi));
   const x=clamp(point.x,area.position.x,area.position.x+mw-w);
   const y=clamp(point.y,area.position.y,area.position.y+mh-h);
   if(dead||stamp!==sequence)return;
   await win.setMinSize(new PhysicalSize(Math.floor(base()*min*dpi),Math.floor(760*min*dpi))).catch(()=>{});
   if(x!==pos.x||y!==pos.y)await win.setPosition(new PhysicalPosition(x,y)).catch(()=>{});
   if(z||stored||ratio<1)await win.setSize(new PhysicalSize(w,h));
  }).catch(err=>console.warn('[panel] resize',err)).finally(()=>{
   if(!dead&&stamp===sequence){ready=true;fit();if(scale)later()}
  });
  return queue;
 }
 function step(delta){apply(delta?Math.round((zoom+delta)*100)/100:1)}
 function wheel(e){if(e.ctrlKey&&e.deltaY){e.preventDefault();step(e.deltaY<0 ? .1 : -.1)}}
 function keys(e){
  if(!e.ctrlKey||!['+','=','-','0'].includes(e.key))return;
  e.preventDefault();step(e.key==='0'?0:e.key==='-'?-.1:.1);
 }
 function listen(name,fn){
  window.addEventListener(name,fn,{passive:false});
  dispose.push(()=>window.removeEventListener(name,fn));
 }
 listen('resize',resize);listen('wheel',wheel);listen('keydown',keys);listen('blur',save);
 win.onMoved(later).then(off=>dead?off():dispose.push(off)).catch(()=>{});
 fit();
 const controls=h=>h('div',{class:'setting-item'},[
  h('span',{class:'setting-label'},[h('span',{class:'setting-title'},'面板缩放'),h('span',{class:'setting-sub'},'Ctrl + 滚轮')]),
  h('div',{class:'wt-ui-actions'},[
   __wtPanelLayout.button(h,'−',()=>step(-.1)),
   h('span',{'data-wt-panel-percent':''},Math.round(zoom*100)+'%'),
   __wtPanelLayout.button(h,'+',()=>step(.1)),__wtPanelLayout.button(h,'100%',()=>step(0))
  ])
 ],512);
 __wtPanelLayout.scaleControls=controls;
 return {
  open:()=>apply(),
  async collapse(value,change){
   ready=false;sequence++;clearTimeout(timer);collapsed=value;fit();
   try{await change(value)}finally{await apply()}
  },
  close(){dead=true;clearTimeout(timer);dispose.forEach(off=>off());sheet.remove();document.body.style.zoom='';delete __wtPanelLayout.scaleControls}
 };
}
export {__wtPanelWindow,__wtPanelRect};
