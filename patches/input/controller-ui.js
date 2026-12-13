const C=ControllerCore,storage='wuwatappo-controller-v1';let savedLast=null;
export function mount(root,{layout=()=>{},visible=()=>true,fetcher=fetch}={}){
 let cfg;try{cfg=C.config(JSON.parse(localStorage.getItem(storage)||'{}'))}catch{cfg=C.config()}let renderedSignature='',disposed=false,timer=null,cursor=0,all=[],selected=null,current=null,ms=0,lastSeq=0,learn=null,target=0,options=false,url=null;
 const pulses=Array(26).fill(0);
 let pulseDevice="",cleared=false;
 // Compare the source, not textContent. The locale observer may have translated it.
 const displayed=new WeakMap();
 function writeText(node,value){
  if(displayed.get(node)===value)return;
  displayed.set(node,value);
  node.textContent=value;
 }
 function clearDisplay(){
  pulses.fill(0);pulseDevice="";
  if(cleared)return;
  cleared=true;
  keys.forEach((k,i)=>{k.classList.toggle("wt-key-on",false);if(i>=15)k.style.display="none"});
  dots.forEach(d=>d.style.transform="");
  fills.forEach(d=>{d.style.width="0%";d.parentElement.parentElement.classList.toggle("wt-pad-trigger-active",false)});
  values.forEach((d,i)=>writeText(d,["LT · 0%","RT · 0%"][i]));
  writeText(diagnostic,"");
 }
 const rec=C.recorder();const style=document.createElement('style');style.textContent=`
.wt-pad{font-size:10px;padding:2px 0 0;color:#825b45}.wt-pad button{font-size:10px;padding:4px 7px;line-height:1.35}.wt-pad-row{display:flex;gap:5px;justify-content:center;align-items:center;margin:5px 0}.wt-pad-device{gap:4px;margin:2px 0 6px}.wt-pad-device button:first-child{max-width:128px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wt-pad-device button:last-child{font-size:9px;background:#f1ebda;border-color:#d5c6a8;padding:4px 6px}
.wt-pad .wt-pad-board{position:relative;width:200px;height:160px;background:transparent;border:0;padding:0;isolation:isolate}.wt-pad-board>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.wt-pad .wt-pad-board kbd{position:absolute;display:flex;align-items:center;justify-content:center;margin:0;padding:0;min-width:0;font:bold 12px/1 "Microsoft YaHei",sans-serif;color:#79563f;background:#fff9ec;border:1px solid #b89471;border-bottom:2px solid #ac805e;box-shadow:0 1px 1px #c29b6a33;border-radius:50%;transform:none;transition:background .07s,box-shadow .07s}.wt-pad-board kbd span{pointer-events:none}.wt-pad .wt-pad-board kbd[class*=wt-pad-face-]{border-bottom-width:1px}.wt-pad-board kbd[class*=wt-pad-face-] span{display:grid;place-items:center;line-height:1}.wt-pad-board kbd svg{position:static;display:block;width:14px;height:14px;pointer-events:none;overflow:visible}.wt-pad .wt-pad-board kbd.wt-key-on{background:#ffc778;border-color:#a26a42;box-shadow:0 0 0 2px #ffe6b2,0 0 7px #f4b75d88;transform:scale(.96)}
.wt-pad .wt-pad-board kbd.wt-pad-dpad{background:#ead7b6;border-color:#aa8868;border-radius:3px;font-size:11px;border-bottom-width:1px}.wt-pad .wt-pad-board kbd.wt-pad-meta{border-radius:7px;font-size:10px;border-bottom-width:1px;background:#f6ead2}.wt-pad .wt-pad-board kbd.wt-pad-shoulder{border-radius:7px 7px 3px 3px;font-size:10px;background:#ecdbbf}.wt-pad .wt-pad-board kbd.wt-pad-face-0{color:#64835a;background:#eff4db}.wt-pad .wt-pad-board kbd.wt-pad-face-1{color:#b77566;background:#ffede4}.wt-pad .wt-pad-board kbd.wt-pad-face-2{color:#638794;background:#eaf2ec}.wt-pad .wt-pad-board kbd.wt-pad-face-3{color:#a58a41;background:#fff1c5}.wt-pad .wt-pad-board kbd.wt-key-on{background:#ffca7a;color:#70452e}
.wt-pad-stick{position:absolute;border:1px solid #b18b68;border-radius:50%;background:#e3cba5;box-shadow:inset 0 1px 3px #b18b6840}.wt-pad .wt-pad-stick kbd{inset:2px;width:calc(100% - 4px);height:calc(100% - 4px);background:#eddcc1;border-color:#b19170;border-bottom-width:1px;font-size:6px}.wt-pad-stick i{position:absolute;left:calc(50% - 8.5px);top:calc(50% - 8.5px);width:17px;height:17px;display:flex;align-items:center;justify-content:center;font-style:normal;border-radius:50%;border:1px solid #a68b6e;background:linear-gradient(#faf0db,#e3cbac);box-shadow:0 1px 2px #a8856240;pointer-events:none;z-index:2}.wt-pad-stick span{position:static;font-size:9px;line-height:1;color:#85684c}
.wt-pad-triggers{justify-content:space-between;padding:0 14px;margin:0 0 4px;color:#8a6b50}.wt-pad-triggers>div{width:70px;border:1px solid #bf9b74;border-radius:9px 9px 4px 4px;padding:4px 5px;background:#f5e6ca;box-shadow:0 1px 0 #dfc5a0;text-align:center;font-size:11px;font-weight:bold}.wt-pad-triggers>div.wt-pad-trigger-active{background:#ffd18e;border-color:#ab794d}.wt-pad-trigger{width:100%;height:5px;border:1px solid #c1a27e;background:#f1e4ca;border-radius:4px;overflow:hidden;margin-top:2px}.wt-pad-trigger i{display:block;height:100%;background:#c7d2ac;width:0}.wt-pad-extra{min-height:0;flex-wrap:wrap;margin:0 6px;gap:4px}.wt-pad .wt-pad-extra kbd{position:static;width:auto;min-width:21px;height:18px;font-size:8px;border-radius:6px;padding:0 4px}
.wt-pad-actions{margin:3px 4px 2px;gap:4px}.wt-pad-actions button{font-size:10px;padding:5px 7px}.wt-pad-actions button:first-child{flex:1;background:#f6d8ab;border-color:#c4996f;font-weight:bold}.wt-pad-actions button:last-child{background:#f4edde}.wt-pad-info{overflow-wrap:anywhere;font-size:9px;line-height:1.5;padding:3px 5px;white-space:pre-wrap}.wt-pad-recording{color:#ac6553}.wt-pad a{display:block;margin:4px 5px;padding:5px;background:#eaf0dd;border-color:#c5d0ab;font-size:10px}.wt-pad-options{margin-top:6px;padding:5px 3px;border:1px dashed #d4bca0;border-radius:10px;background:#fbf4e6}.wt-pad-options button{font-size:9px;padding:4px 5px}.wt-pad-section{font-size:9px;color:#a18468;padding:2px 3px}.wt-pad-diagnostic{color:#9a8068;font-size:8px;padding:5px 3px}
`;root.append(style);const panel=document.createElement('div');panel.className='wt-pad';root.append(panel);
 const el=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;parent.append(n);return n},row=p=>el('div','',p,'wt-pad-row'),btn=(text,fn,p)=>{const b=el('button',text,p);b.type='button';b.onclick=fn;return b};
 const top=row(panel);top.classList.add('wt-pad-device');const deviceButton=btn('查找手柄',()=>{if(!all.length)return;finish('设备已切换');clearDisplay();current=null;learn=null;const i=all.findIndex(d=>d.id===selected?.id);selected=all[(i+1)%all.length];cfg.device=selected.key;save();renderDevice()},top),layoutButton=btn('自动布局',()=>{if(rec.active)return;const a=['auto','xbox','ps','nintendo','generic'];cfg.layout=a[(a.indexOf(cfg.layout)+1)%a.length];save();renderDevice()},top);
 const triggerRow=row(panel);triggerRow.classList.add('wt-pad-triggers');const fills=[],values=[];for(const name of ['LT','RT']){const p=el('div','',triggerRow);values.push(el('div',name+' · 0%',p));fills.push(el('i','',el('div','',p,'wt-pad-trigger')))}
 const board=el('div','',panel,'wt-pad-board'),keys=[],keyLabels=[],dots=[];
 board.innerHTML=`<svg viewBox="0 0 400 320" aria-hidden="true"><defs><linearGradient id="wt-pad-body" x2=".2" y2="1"><stop stop-color="#fff2d8"/><stop offset="1" stop-color="#ebcda0"/></linearGradient><linearGradient id="wt-pad-grip" x2=".7" y2="1"><stop stop-color="#f4dfba"/><stop offset="1" stop-color="#e4bd8d"/></linearGradient></defs>
 <path d="M76 51Q87 31 115 32H285Q313 31 324 51C346 93 368 180 374 247Q378 281 352 286Q335 291 319 271L281 234H119L81 271Q65 291 48 286Q22 281 26 247C32 180 54 93 76 51Z" fill="#d7b38c" opacity=".36" transform="translate(0 7)"/>
 <path d="M76 51Q87 31 115 32H285Q313 31 324 51C346 93 368 180 374 247Q378 281 352 286Q335 291 319 271L281 234H119L81 271Q65 291 48 286Q22 281 26 247C32 180 54 93 76 51Z" fill="url(#wt-pad-body)" stroke="#a67c58" stroke-width="4" stroke-linejoin="round"/>
 <path d="M49 194Q35 242 44 263Q52 280 69 260L107 218M351 194Q365 242 356 263Q348 280 331 260L293 218" fill="url(#wt-pad-grip)" stroke="#d5b18a" stroke-width="2" stroke-linecap="round"/>
 <path d="M92 49Q117 41 145 45M255 45Q283 41 308 49" fill="none" stroke="#fff9e9" stroke-width="5" stroke-linecap="round"/>
 <circle cx="105" cy="107" r="43" fill="#ead3ad" opacity=".65"/><circle cx="295" cy="107" r="43" fill="#f5e2bf" opacity=".65"/>
 <path d="M95 74H115V97H138V117H115V140H95V117H72V97H95Z" fill="#c6a581" opacity=".25"/>
 <path d="M183 145Q200 153 217 145" fill="none" stroke="#d1ad83" stroke-width="3" stroke-linecap="round"/><circle cx="200" cy="127" r="3" fill="#b6c49b"/><circle cx="191" cy="127" r="2" fill="#dbc7a5"/><circle cx="209" cy="127" r="2" fill="#dbc7a5"/>
 <path d="M190 222H210" fill="none" stroke="#c9a47d" stroke-width="3" stroke-linecap="round"/></svg>`;
 const place=(n,x,y,w,h=w)=>{n.style.left=(x-w/2)/4+'%';n.style.top=(y-h/2)/3.2+'%';n.style.width=w/4+'%';n.style.height=h/3.2+'%'};
 function key(i,x,y,w=33,h=w,cls=''){const k=keys[i]=el('kbd','',board,cls);keyLabels[i]=el('span',C.names[i],k);place(k,x,y,w,h);return k}
 for(const [i,x,y]of [[11,113,75],[12,113,143],[13,79,109],[14,147,109]])key(i,x,y,32,32,'wt-pad-dpad');
 for(const [i,x,y]of [[0,291,144],[1,326,109],[2,256,109],[3,291,74]])key(i,x,y,44,44,'wt-pad-face-'+i);
 key(9,102,35,70,30,'wt-pad-shoulder');key(10,298,35,70,30,'wt-pad-shoulder');key(4,174,65,40,26,'wt-pad-meta');key(5,200,105,36,36,'wt-pad-meta');key(6,226,65,40,26,'wt-pad-meta');
 for(const [i,x]of [[7,148],[8,252]]){const s=el('div','',board,'wt-pad-stick');place(s,x,198,66);const k=keys[i]=el('kbd','',s);const dot=el('i','',s);keyLabels[i]=el('span',C.names[i],dot);dots.push(dot)}
 const extra=el('div','',panel,'wt-pad-row wt-pad-extra');for(let i=15;i<26;i++){keys[i]=el('kbd','',extra);keyLabels[i]=el('span',C.names[i],keys[i]);keys[i].style.display='none'}
 const controls=row(panel);controls.classList.add('wt-pad-actions');const record=btn('开始录制',toggle,controls);btn('清除',()=>{finish('已清除');rec.clear();savedLast=null;showExport();refreshStatus()},controls);btn('选项',()=>{options=!options;settings.hidden=!options;layout()},controls);
 const status=el('div','等待采集服务…',panel,'wt-pad-info'),exports=el('div','',panel,'wt-pad-exports'),settings=el('div','',panel,'wt-pad-options');settings.hidden=true;el('div','设备校准',settings,'wt-pad-section');
 btn('死区',()=>{finish('配置改变');const a=[.08,.12,.18,.25];cfg.deadzone=a[(a.indexOf(cfg.deadzone)+1)%a.length];save()},row(settings));const dead=settings.querySelector('button');
 btn('扳机死区',()=>{finish('配置改变');const a=[0,.02,.05,.1];cfg.triggerDeadzone=a[(a.indexOf(cfg.triggerDeadzone)+1)%a.length];save()},row(settings));const triggerDead=settings.querySelectorAll('button')[1];
 const calibration=row(settings),targetButton=btn('目标 A',()=>{target=target<26?(target+1)%26:26+(target-25)%6;learn=null;updateOptions()},calibration);btn('学习',()=>{if(!selected)return;finish('正在校准');learn={before:JSON.parse(JSON.stringify(selected)),target};refreshStatus('请按目标键或移动目标轴')},calibration);
 btn('按键/轴',()=>{target=target<26?26:0;learn=null;updateOptions()},calibration);
 const adj=row(settings);btn('反向',()=>{if(!selected||target<26)return;finish('配置改变');const p=mutable(),i=target-26;p.axes[i]={...p.axes[i],invert:!p.axes[i]?.invert};save()},adj);btn('中心/零点',()=>{if(!selected)return;finish('正在校准');const p=mutable();if(target<30)p.centres=Array.from({length:4},(_,i)=>{const v=p.axes[i]??{};return C.clamp(selected.axes[v.index??i])*(v.invert?-1:1)});else{const i=target-26,v=p.axes[i]??{};p.axes[i]={...v,min:C.clamp(selected.axes[v.index??i])*(v.invert?-1:1)}}save()},adj);btn('设满',()=>{if(!selected||target<30)return;finish('正在校准');const p=mutable(),i=target-26,v=p.axes[i]??{};p.axes[i]={...v,max:C.clamp(selected.axes[v.index??i])*(v.invert?-1:1)};save()},adj);
 btn('恢复该设备默认',()=>{if(!selected)return;finish('配置重置');delete cfg.profiles[selected.key];save()},row(settings));const diagnostic=el('div','',settings,'wt-pad-info wt-pad-diagnostic');
 function mutable(){const p=C.profile(selected,cfg);cfg.profiles[selected.key]=p;return p}
 function save(){if(selected)current=C.normalise(selected,cfg);try{localStorage.setItem(storage,JSON.stringify(cfg))}catch{}updateOptions();renderDevice()}
 function updateOptions(){dead.textContent='摇杆死区 '+Math.round(cfg.deadzone*100)+'%';triggerDead.textContent='扳机死区 '+Math.round(cfg.triggerDeadzone*100)+'%';targetButton.textContent='目标 '+(target<26?C.names[target]:C.axes[target-26])}
 function setLabel(i,ls){const text=i===4?'−':i===6?'≡':i===5?(ls[i]==='PS'?'PS':'✦'):ls[i],node=keyLabels[i];if(node.dataset.label===text)return;node.dataset.label=text;const shapes={'×':'<path d="M7 7L17 17M17 7L7 17"/>','○':'<circle cx="12" cy="12" r="6"/>','□':'<rect x="6" y="6" width="12" height="12" rx=".6"/>','△':'<path d="M12 6L18 18H6Z"/>'};if(i<4&&shapes[text])node.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><title>'+text+'</title><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shapes[text]+'</g></svg>';else node.textContent=text;node.style.fontSize=i>=11&&i<=14&&text.length>1?'8px':'';keys[i].setAttribute('aria-label',ls[i])}

 function renderDevice(){const sig=[selected?.id,selected?.generation,selected?.name,selected?.layout,cfg.layout].join(':');if(sig===renderedSignature)return;renderedSignature=sig;deviceButton.textContent=selected?selected.name.slice(0,16):'未检测到手柄';deviceButton.title=selected?.name??'连接后自动识别';layoutButton.textContent=({auto:'自动',xbox:'Xbox',ps:'PS',nintendo:'Nintendo',generic:'通用'})[cfg.layout]+' ▾';const ls=selected?C.labels(selected,cfg):C.names;keys.forEach((k,i)=>{setLabel(i,ls);k.title=ls[i]+' · 标准控件 B'+i});layout()}
 function draw(d){
  cleared=false;
  const ls=C.labels(d,cfg);
  keys.forEach((k,i)=>{
   setLabel(i,ls);
   const on=!!d.buttons[i]||pulses[i]>performance.now();
   k.classList.toggle('wt-key-on',on);
   if(i>=15){
    const display=on?'flex':'none';
    if(k.style.display!==display){k.style.display=display;layout()}
   }
  });
  dots.forEach((dot,i)=>{
   const transform='translate('+d.axes[i*2]*6+'px, '+d.axes[i*2+1]*6+'px)';
   if(dot.style.transform!==transform)dot.style.transform=transform;
  });
  const names=cfg.layout==='ps'||cfg.layout==='auto'&&d.layout==='ps'?['L2','R2']:['LT','RT'];
  for(let i=0;i<2;i++){
   const width=Math.round(d.axes[i+4]*100)+'%';
   if(fills[i].style.width!==width)fills[i].style.width=width;
   fills[i].parentElement.parentElement.classList.toggle('wt-pad-trigger-active',d.axes[i+4]>.02);
   writeText(values[i],names[i]+' · '+width);
  }
  writeText(diagnostic,'设备 '+d.vendor.toString(16)+':'+d.product.toString(16)+' · '+d.mapping+'\n按下：'+d.buttons.map((v,i)=>v?'B'+i:'').filter(Boolean).join(' ')+'\n轴：'+d.axes.join(' / ')+'\n'+(d.mapping==='raw'?'通用设备：请用“目标→学习”校准。':'SDL 标准映射；可按需校准。'));
 }
 function showExport(){if(url)URL.revokeObjectURL(url);url=null;exports.replaceChildren();const r=rec.last??savedLast;if(!r)return;url=URL.createObjectURL(new Blob([C.txt(r)],{type:'text/plain;charset=utf-8'}));const a=el('a','导出手柄 TXT',exports);a.href=url;a.download='Wuwa-手柄录制-'+r.started.replace(/[:.]/g,'-')+'.txt';layout()}
 function refreshStatus(message){
  writeText(record,rec.active?'结束录制':'开始录制');
  if(layoutButton.disabled!==rec.active)layoutButton.disabled=rec.active;
  panel.classList.toggle('wt-pad-recording-active',rec.active);
  status.classList.toggle('wt-pad-recording',rec.active);
  writeText(status,message??(rec.active?'● 录制中 '+(rec.duration/1000).toFixed(1)+'s · '+rec.count+' 条':!selected?'未检测到手柄；检查连接及 PC/XInput 模式':selected.mapping==='raw'?'已连接通用手柄；建议先校准':savedLast?'已结束，可导出手柄 TXT':'已连接；按键仅显示，未录制'));
 }
 function finish(reason='手动结束'){if(rec.active){savedLast=rec.stop(reason,ms);showExport()}refreshStatus()}
 function toggle(){if(disposed)return;if(rec.active){finish();return}if(!current||!visible()){refreshStatus('请先连接手柄并保持手柄界面可见');return}savedLast=null;rec.begin(current,ms,C.labels(current,cfg));showExport();refreshStatus()}
 function learnFrom(d){if(!learn||d.id!==learn.before.id)return;const p=mutable(),t=learn.target;if(t<26){let i=d.buttons.findIndex((v,i)=>v&&!learn.before.buttons[i]);if(i>=0){p.buttons[t]=i;learn=null}else{for(let h=0;h<(d.hats?.length??0);h++){const changed=d.hats[h]&~(learn.before.hats?.[h]??0);const bit=[1,2,4,8].find(b=>changed&b);if(bit){p.buttons[t]='h'+h+':'+bit;learn=null;break}}}}else{const i=d.axes.findIndex((v,i)=>Math.abs(v-(learn.before.axes[i]??0))>.4);if(i>=0){p.axes[t-26]={index:i,invert:false,min:learn.before.axes[i]<-.5?-1:0,max:1};learn=null}}if(!learn){save();refreshStatus('校准已保存')}}
 let epoch=0,fresh=true;
 async function poll(){if(disposed)return;if(!visible()){finish('界面已隐藏');clearDisplay();learn=null;current=null;return}const generation=epoch;let delay=40;try{const response=await fetcher('http://127.0.0.1:48642/state?after='+cursor,{cache:'no-store',signal:AbortSignal.timeout(2000)});if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(disposed||generation!==epoch||!visible())return;if(data.protocol!==1||!Array.isArray(data.frames))throw Error('服务版本不匹配');if(data.error)throw Error(data.error);if(data.gap){finish('采集缓存溢出，录制已停止');clearDisplay();learn=null;current=null}if(data.seq<cursor){finish('采集服务已重启');cursor=0;lastSeq=0}const frames=fresh?data.frames.slice(-1):data.frames;fresh=false;for(const f of frames){if(f.seq<=lastSeq)continue;ms=f.ms;all=f.devices;const old=selected?.id;selected=all.find(d=>d.id===old)??all.find(d=>d.key===cfg.device)??all[0]??null;if(rec.active&&old!==selected?.id)finish(selected?'设备已更换':'设备已断开');if(selected){const identity=selected.id+':'+(selected.generation??0);if(pulseDevice!==identity){pulses.fill(0);pulseDevice=identity;learn=null;current=null}learnFrom(selected);const next=C.normalise(selected,cfg);for(let i=0;i<26;i++)if(next.buttons[i]&&!current?.buttons[i])pulses[i]=performance.now()+70;current=next;rec.input(current,ms)}else{current=null;learn=null;pulses.fill(0);pulseDevice=''};cursor=f.seq;lastSeq=f.seq}if(selected&&current)draw(current);else{clearDisplay()}if(rec.last&&rec.last!==savedLast){savedLast=rec.last;showExport()}renderDevice();refreshStatus()}catch(e){if(disposed||generation!==epoch)return;delay=1000;if(rec.active)finish('采集连接中断');current=null;selected=null;all=[];learn=null;clearDisplay();renderDevice();refreshStatus('手柄服务未连接：请运行新版完整 EXE。'+e.message)}finally{if(!disposed&&generation===epoch&&visible())timer=setTimeout(poll,delay)}}
 function syncActivity(){epoch++;fresh=true;clearTimeout(timer);timer=null;if(!visible()){finish('界面已隐藏');clearDisplay();learn=null;current=null;return}poll()}
 updateOptions();showExport();poll();return {toggle,syncActivity,get recording(){return rec.active},dispose(){if(disposed)return;finish('离开手柄界面');disposed=true;epoch++;clearTimeout(timer);if(url)URL.revokeObjectURL(url);root.replaceChildren()}};
}
