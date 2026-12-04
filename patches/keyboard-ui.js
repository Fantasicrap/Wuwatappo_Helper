const __wtKeyboardUi=(()=>{
 const storageKey='wuwatappo-keyboard-ui-v1',modes=['hidden','letters','wuwa','controller'];
 const lastModeKey='wuwatappo-keyboard-last-mode-v1';
 const controlsKey='wuwatappo-mapping-controls-v1';
 const positionKey='wuwatappo-mapping-position-v1';
 const wuwaKeysKey='wuwatappo-wuwa-keys-v1';
 const css=`
.wt-input-ui[hidden]{display:none!important}
.wt-input-bubble{position:absolute;left:22%;top:43%;transform:translate(-50%,-50%);max-width:42%;box-sizing:border-box;padding:3px 7px;border:1px solid #bf966f;border-radius:12px;background:#fff5e4;color:#805639;font:600 clamp(10px,calc(var(--pet-base-size,200px) * .075),18px)/1.35 "Microsoft YaHei",sans-serif;text-align:center;overflow-wrap:anywhere;pointer-events:none;box-shadow:0 2px 3px #70442722;z-index:14}
:root:is([lang=en],[lang=ja]) .wt-input-bubble{padding-inline:clamp(4px,calc(var(--pet-base-size,200px) * .035),8px);font-size:clamp(8px,calc(var(--pet-base-size,200px) * .065),17px);text-wrap:balance}
.wt-input-bubble:after{content:'';position:absolute;width:5px;height:5px;bottom:-4px;left:65%;background:inherit;border-right:1px solid #bf966f;border-bottom:1px solid #bf966f;transform:rotate(45deg)}
.cat-stack[data-wt-input-bubbles] .wt-phrolova-speech{left:auto!important;right:2%;max-width:47%!important}
.cat-stack[data-wt-input-bubbles] .wt-phrolova-speech>i{left:24%!important}
.wt-input-ui{position:relative;z-index:15;width:200px;box-sizing:border-box;margin:-24px 0 5px;color:#8e5e43;font:11px "Microsoft YaHei",sans-serif;pointer-events:auto;user-select:none;touch-action:none}
.wt-controls-hidden .wt-input-toolbar,.wt-controls-hidden .wt-record-controls,.wt-controls-hidden .wt-export-controls,.wt-controls-hidden .wt-pad-device,.wt-controls-hidden .wt-pad-actions,.wt-controls-hidden .wt-pad-options,.wt-controls-hidden .wt-pad-exports{display:none!important}.wt-controls-hidden:not(.wt-is-recording)>.wt-status,.wt-controls-hidden .wt-pad:not(.wt-pad-recording-active)>.wt-pad-info{display:none!important}
.pet-info-container.wt-info-with-keyboard{width:200px;height:32px;margin-top:8px;align-self:center;flex-shrink:0;z-index:1}.pet-info-container.wt-info-with-keyboard.wt-keyboard-collapsed{margin-top:-21px}.wt-info-with-keyboard .pet-info{flex:1 1 0;min-width:0;width:auto}.wt-info-with-keyboard .pet-info .text{padding-left:8px;font-size:16px;white-space:nowrap;text-overflow:ellipsis}.wt-info-with-keyboard .wt-keyboard-toggle{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:0 0 28px;width:28px;height:28px;box-sizing:border-box;padding:0;margin:0 4px 0 0;border:1px solid #e7b77c;border-radius:14px;background:#fff3dd;color:#8e5e43;cursor:pointer;line-height:1;filter:none}.wt-keyboard-toggle[aria-expanded=true]{background:#fed291}.wt-keyboard-toggle svg{display:block;width:21px;height:17px;pointer-events:none}.wt-input-ui>.wt-status{position:static;display:block;height:auto;margin:0;line-height:15px;white-space:normal;clear:both}
.wt-input-ui *{box-sizing:border-box}.wt-input-toolbar{display:flex;align-items:center;gap:3px;padding:0 3px 4px}.wt-input-ui button,.wt-input-ui a{position:static;font:inherit;color:#8e5e43;line-height:1.3;text-align:center;text-decoration:none;cursor:pointer;border:1px solid #e7b77c;border-radius:10px;background:#fff3dd;padding:3px 7px;min-width:0;height:auto;filter:none;white-space:nowrap}.wt-input-ui button:disabled{opacity:.55;cursor:default}.wt-input-ui button[aria-pressed=true]{background:#fed291}.wt-input-ui .wt-close{margin-left:auto;padding:1px 6px}.wt-keyboard-plate{position:relative;border:2px solid #b88764;border-bottom-width:5px;border-radius:18px 19px 21px 15px;padding:8px 7px 6px;background:linear-gradient(160deg,#fff8e9,#ffdcaa);box-shadow:0 3px 0 #ead3b7,0 5px 7px #8e5e4320;transform:perspective(480px) rotateX(12deg);transform-origin:50% 100%}.wt-keyboard-plate:before{content:'';position:absolute;width:14px;height:5px;left:15px;top:-5px;border-radius:4px;background:#e7b77c;border:1px solid #b88764}.wt-keyboard-plate:after{content:'';position:absolute;width:8px;height:8px;right:9px;bottom:7px;border-radius:50%;background:#c8dcc4;border:1px solid #9eb397}.wt-key-row{display:flex;justify-content:center;gap:3px;margin:3px 0}.wt-input-ui kbd{display:flex;align-items:center;justify-content:center;position:relative;flex:none;width:15px;height:19px;border:1px solid #be9879;border-bottom-width:3px;border-radius:5px 5px 6px 5px;background:#fffaf0;color:#8e5e43;font:bold 9px "Microsoft YaHei",sans-serif;box-shadow:0 1px 0 #f0cca3;transition:background .06s,transform .06s,box-shadow .06s}.wt-input-ui kbd.wt-key-on{background:#ffc977;color:#6e452d;border-color:#ba8050;transform:translateY(2px);box-shadow:0 0 5px #ffe391,0 0 0 1px #ffe391}.wt-qer-board{display:flex;gap:8px;align-items:center;padding:4px 3px}.wt-qer-left{width:111px}.wt-qer-row{display:flex;gap:5px}.wt-qer-board kbd{width:33px;height:30px;border-radius:8px;font-size:13px;overflow:hidden;padding:0 1px}.wt-qer-board kbd.wt-key-compact{font-size:9px;letter-spacing:-.3px}.wt-qer-board kbd.wt-space{width:109px;height:23px;margin-top:5px;font-size:10px}.wt-mouse{display:flex;width:52px;height:59px;border:2px solid #b88764;border-bottom-width:4px;border-radius:20px 20px 16px 16px;background:#f4e1c8;overflow:hidden}.wt-mouse kbd{width:24px;height:54px;border:0;border-radius:16px 0 0 12px;font-size:9px;box-shadow:none;writing-mode:vertical-rl}.wt-mouse kbd+ kbd{border-left:1px solid #be9879;border-radius:0 16px 12px 0}.wt-record-controls{display:flex;gap:4px;align-items:center;margin-top:8px}.wt-record-controls button{flex:1;background:#fed291}.wt-input-ui .wt-record-button{background:#fff0e8;border-color:#d39d87}.wt-is-recording .wt-record-button{background:#ffd4cc;border-color:#c87664}.wt-status{font-size:10px;line-height:1.45;min-height:15px;padding:5px 6px 0;overflow-wrap:anywhere}.wt-is-recording .wt-status:before{content:'● ';color:#c85545}.wt-export-controls{display:flex;gap:4px;flex-wrap:wrap;margin:5px 4px}.wt-export-controls a{background:#e6efda}.wt-input-ui .wt-event-count{font-variant-numeric:tabular-nums}.wt-letter-extra kbd{width:43px;height:22px;font-size:10px}.wt-letter-extra kbd[data-wt-key=Space]{width:70px}.wt-letter-label{font-size:9px;text-align:center;color:#af8a6e;margin-top:3px;letter-spacing:2px}
.wt-wuwa-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0}
.wt-wuwa-slot{display:flex;flex-direction:column;gap:2px;align-items:center;padding:6px 5px;border:1px solid var(--wt-ui-border,#d6ae83);border-radius:9px;background:var(--wt-ui-field,#fffaf1);color:var(--wt-ui-text,#68452f);cursor:pointer;font:inherit;min-width:0}
.wt-wuwa-slot:hover{background:var(--wt-ui-hover,#f9e7c9)}
.wt-wuwa-slot[aria-pressed=true]{background:var(--wt-ui-accent-fill,#f6d49d);border-color:var(--wt-ui-accent,#cfa374)}
.wt-wuwa-slot small{font-size:10px;color:var(--wt-ui-muted,#775e4b)}
.wt-wuwa-slot b{font-size:13px;overflow-wrap:anywhere}
`;
 const defaultWuwaKeys=['1','2','3','Q','E','R','Space','MouseLeft','MouseRight'];
 const slotNames=['上排 1','上排 2','上排 3','中排 1','中排 2','中排 3','底宽键','右侧键 1','右侧键 2'];
 const capLabels={Space:'空 格',MouseLeft:'左键',MouseRight:'右键',MouseMiddle:'中键',MouseX1:'侧键1',MouseX2:'侧键2',CapsLock:'Caps'};
 const settingsLabels={Space:'空格',MouseLeft:'鼠标左键',MouseRight:'鼠标右键',MouseMiddle:'鼠标中键',MouseX1:'鼠标侧键 1',MouseX2:'鼠标侧键 2',CapsLock:'CapsLock'};
 function readMode(){try{const value=localStorage.getItem(storageKey);return modes.includes(value)?value:'letters'}catch{return 'letters'}}
 function lastMode(){try{const value=localStorage.getItem(lastModeKey);return ['wuwa','controller'].includes(value)?value:'letters'}catch{return 'letters'}}
 function saveMode(mode){if(!modes.includes(mode))return;try{localStorage.setItem(storageKey,mode)}catch{}return emit('wt-keyboard-config',{mode}).catch(()=>{})}
 function readControls(){try{return localStorage.getItem(controlsKey)!=='hidden'}catch{return true}}
 function readPosition(){try{const p=localStorage.getItem(positionKey);return ['left','right'].includes(p)?p:'bottom'}catch{return 'bottom'}}
 function readWuwaKeys(){
  try{
   const raw=JSON.parse(localStorage.getItem(wuwaKeysKey)||'null');
   return typeof __wtInputRecorder!=='undefined'?__wtInputRecorder.sanitizeKeys(raw):[...defaultWuwaKeys];
  }catch{return [...defaultWuwaKeys]}
 }
 function saveWuwaKeys(keys){
  const clean=typeof __wtInputRecorder!=='undefined'?__wtInputRecorder.sanitizeKeys(keys):[...defaultWuwaKeys];
  try{localStorage.setItem(wuwaKeysKey,JSON.stringify(clean))}catch{}
  return emit('wt-keyboard-config',{wuwaKeys:clean}).catch(()=>{});
 }
 const bubbleKey='wuwatappo-input-bubbles-v1';
 const compactBubbles={'Left mouse button':'LMB','Right mouse button':'RMB','Middle mouse button':'MMB','Mouse button 4':'Mouse 4','Mouse button 5':'Mouse 5'};
 function readBubbles(){try{return localStorage.getItem(bubbleKey)==='1'}catch{return false}}
 function settings(ref,toast){
  const model={mode:ref(readMode()),controls:ref(readControls()),position:ref(readPosition()),bubbles:ref(readBubbles()),wuwaKeys:ref(readWuwaKeys()),pickingSlot:ref(-1),slotMsg:ref('')};
  model.set=mode=>{model.mode.value=mode;saveMode(mode);toast('键盘映射已切换')};
  model.setPosition=p=>{if(!['bottom','left','right'].includes(p))return;model.position.value=p;try{localStorage.setItem(positionKey,p)}catch{}emit('wt-keyboard-config',{position:p}).catch(()=>{})};
  model.toggleControls=()=>{const visible=!model.controls.value;model.controls.value=visible;try{localStorage.setItem(controlsKey,visible?'visible':'hidden')}catch{}emit('wt-keyboard-config',{controls:visible}).catch(()=>{});toast(visible?'映射控制已显示':'映射控制已隐藏')};
  model.setBubbles=bubbles=>{
   model.bubbles.value=bubbles;
   try{localStorage.setItem(bubbleKey,bubbles?'1':'0')}catch{}
   if(bubbles&&model.mode.value==='hidden'){model.mode.value=lastMode();try{localStorage.setItem(storageKey,model.mode.value)}catch{}}
   emit('wt-keyboard-config',{bubbles,mode:model.mode.value}).catch(()=>{});
  };
  model.bindSlot=(index,raw)=>{
   const key=typeof __wtInputRecorder!=='undefined'?__wtInputRecorder.normalizeAny(raw):'';
   if(!key){model.slotMsg.value='暂不支持此按键，请使用字母、数字、F1–F12、Shift/Tab/Ctrl/Alt、空格或鼠标键。';return}
   const next=[...model.wuwaKeys.value];
   const existing=next.indexOf(key);
   if(existing>=0&&existing!==index){next[existing]=next[index]}
   next[index]=key;
   model.wuwaKeys.value=next;model.pickingSlot.value=-1;
   model.slotMsg.value='已更新槽位为 '+(settingsLabels[key]??key);
   saveWuwaKeys(next);
  };
  model.resetWuwaKeys=()=>{
   model.wuwaKeys.value=[...defaultWuwaKeys];model.pickingSlot.value=-1;
   model.slotMsg.value='已恢复默认 9 键。';saveWuwaKeys(model.wuwaKeys.value);
  };
  return model;
 }
 function renderSettings(h,model){
  const active=model.mode.value!=='hidden',visual=active&&!model.bubbles.value;
  const option=(label,checked,onChange)=>h('label',{class:'wt-ui-actions'},[
   h('input',{type:'checkbox',checked,onChange:event=>onChange(event.target.checked)},null,8,['checked']),h('span',null,label)
  ]);
  const slots=model.wuwaKeys?.value??defaultWuwaKeys;
  const picking=model.pickingSlot?.value??-1;
  const wuwaEditor=visual&&model.mode.value==='wuwa'?h('details',{class:'wt-ui-optional'},[
   h('summary',null,'自定义鸣潮专属键位'),
   h('p',{class:'wt-ui-card-description'},'点击任意槽位后按下键盘按键，或下方快捷填入鼠标中键/侧键。与已有槽位重复时会自动互换。'),
   h('div',{class:'wt-wuwa-slots'},slots.map((k,index)=>h('button',{
    type:'button',class:'wt-wuwa-slot','aria-pressed':picking===index,
    onClick:()=>{model.pickingSlot.value=picking===index?-1:index;model.slotMsg.value=model.pickingSlot.value===index?'请按键盘按键或点下方鼠标键…':''},
    onKeydown:event=>{if(model.pickingSlot.value!==index)return;event.preventDefault();event.stopPropagation();if(event.key==='Escape'){model.pickingSlot.value=-1;model.slotMsg.value='';return}model.bindSlot(index,event.code||event.key)}
   },[h('small',null,slotNames[index]),h('b',null,picking===index?'请按键…':(settingsLabels[k]??k))]))),
   h('div',{class:'wt-ui-actions',style:{marginTop:'6px'}},[
    ...[['MouseLeft','左键'],['MouseRight','右键'],['MouseMiddle','中键'],['MouseX1','侧键1'],['MouseX2','侧键2']].map(([code,label])=>
     h('button',{type:'button',class:'wt-ui-button',disabled:picking<0,onClick:()=>{if(picking>=0)model.bindSlot(picking,code)}},label)),
    h('button',{type:'button',class:'wt-ui-button',onClick:()=>model.resetWuwaKeys()},'恢复默认 9 键')
   ]),
   model.slotMsg?.value?h('p',{role:'status',class:'wt-ui-card-description',style:{marginTop:'6px'}},model.slotMsg.value):null
  ]):null;
  const node=h('section',null,[
   h('h3',{class:'wt-ui-card-title'},'桌面输入映射'),
   h('div',{class:'wt-ui-mapping-controls',role:'group','aria-label':'映射模式'},
    [['hidden','不显示'],['letters','26 字母键'],['wuwa','鸣潮专属'],['controller','手柄']].map(([mode,label])=>
     h('button',{type:'button',class:'wt-ui-button','aria-pressed':model.mode.value===mode,onClick:()=>model.set(mode)},label,8,['aria-pressed']))),
   option('用气泡显示输入',model.bubbles.value,model.setBubbles),
   visual?h('div',{class:'wt-ui-mapping-controls'},[
    h('label',{class:'wt-ui-actions'},['映射位置',h('select',{value:model.position.value,onChange:event=>model.setPosition(event.target.value)},
     [['bottom','下方'],['left','左侧'],['right','右侧']].map(([value,label])=>h('option',{value},label)),8,['value'])]),
    option('在桌宠旁显示映射控制',model.controls.value,model.toggleControls)
   ]):null,
   visual&&model.mode.value==='wuwa'?h('p',{class:'wt-ui-card-description'},'鸣潮专属仅录制当前面板配置的 9 个键位，默认 1/2/3、Q/E/R、空格和鼠标左右键。'):null,
   wuwaEditor
  ],512);
  node.patchFlag=-2;
  return node;
 }
 function create(deps={}){
  let wuwaKeys=readWuwaKeys();
  const doc=deps.document??document,core=__wtInputRecorder.create({...deps.recorderOptions,allowedKeys:wuwaKeys});
  let mode=readMode(),previousMode=mode==='hidden'?lastMode():mode,root=null,status=null,recordButton=null,exportsBox=null,counter=null,expandButton=null,stopListen=null,stopMouse=null,ticker=null,disposed=false;
  let controller=null,renderId=0,listening=false,bubbles=readBubbles(),bubble=null,bubbleTimer=null;
  const keys=new Map(),onAt=new Map(),timers=new Map(),urls=[],bubbleHeld=new Set();
  const bubbleHost=()=>root?.parentElement?.querySelector('.cat-stack');
  const bubbleActive=()=>!!root&&!disposed&&bubbles&&mode!=='hidden'&&(!deps.visible||deps.visible());
  const inputLabels={Space:'空格',MouseLeft:'鼠标左键',MouseRight:'鼠标右键',MouseMiddle:'鼠标中键',MouseX1:'鼠标侧键 1',MouseX2:'鼠标侧键 2',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',PrintScreen:'截图键',NumpadAdd:'小键盘 +',NumpadSubtract:'小键盘 −',NumpadMultiply:'小键盘 ×',NumpadDivide:'小键盘 ÷',NumpadDecimal:'小键盘 .',NumpadEnter:'小键盘 Enter',Minus:'−',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Backslash:'\\',Comma:',',Period:'.',Slash:'/',Backquote:'`'};
  function hideBubble(){clearTimeout(bubbleTimer);bubbleTimer=null;bubble?.remove();bubble=null}
  function showBubble(label){
   const host=bubbleHost();if(!label||!host||!bubbleActive()||!allow())return;
   if(bubble?.parentElement!==host){hideBubble();bubble=doc.createElement('div');bubble.className='wt-input-bubble';host.append(bubble)}
   // A theme may animate the bubble. Replay it for each input because the element is reused.
   else for(const animation of bubble.getAnimations?.({subtree:true})??[]){animation.currentTime=0;animation.play()}
   const fullLabel=globalThis.__wtTranslate?.(label)??label;
   bubble.textContent=compactBubbles[fullLabel]??fullLabel;
   bubble.setAttribute('aria-label',fullLabel);
   clearTimeout(bubbleTimer);bubbleTimer=setTimeout(hideBubble,1000);
  }
  function inputActive(){return !!root&&!disposed&&(bubbleActive()||mode==='letters'||mode==='wuwa')&&(!deps.visible||deps.visible())}
  function syncActivity(){
   const active=inputActive();
   const host=bubbleHost();if(host)host.toggleAttribute('data-wt-input-bubbles',bubbleActive());
   if(!bubbleActive()){bubbleHeld.clear();hideBubble()}
   if(!active){if(core.active)finish('pet_hidden');releaseInputs()}
   if(listening!==active){listening=active;const action=active?'addEventListener':'removeEventListener';doc[action]('keydown',domKey,true);doc[action]('keyup',domKey,true);for(const name of ['mouseup','pointerup','pointermove'])doc[action](name,domMouse,true)}
   controller?.syncActivity?.();deps.activity?.();
  }
  function syncTicker(){clearInterval(ticker);ticker=core.active?setInterval(refresh,200):null}
  function allow(){return !deps.blocked?.()}
  function layout(){deps.layout?.()}
  function button(label,action,parent){const node=doc.createElement('button');node.type='button';node.textContent=label;node.onclick=action;parent.append(node);return node}
  function makeKey(key,label,parent){
   const text=label??capLabels[key]??key;
   const node=doc.createElement('kbd');node.textContent=text;node.dataset.wtKey=key;node.setAttribute('aria-label',settingsLabels[key]??key);
   if(text.length>2&&key!=='Space')node.classList.add('wt-key-compact');
   parent.append(node);keys.set(key,node);return node;
  }
  function paint(key,down){
   const node=keys.get(key);if(!node)return;
   const old=timers.get(key);if(old){clearTimeout(old);timers.delete(key)}
   if(down){onAt.set(key,performance.now());node.classList.add('wt-key-on');return}
   const delay=Math.max(0,80-(performance.now()-(onAt.get(key)??0)));
   timers.set(key,setTimeout(()=>{node.classList.remove('wt-key-on');timers.delete(key);onAt.delete(key)},delay));
  }
  function formatSummary(result){
   const stats=__wtInputRecorder.summary(result);
   return stats.apm?stats.totalEvents+' 条 · '+stats.apm+' APM':stats.totalEvents+' 条';
  }
  function refresh(){
   if(!root)return;
   root.classList.toggle('wt-controls-hidden',!readControls());
   if(core.active&&deps.visible&&!deps.visible()){finish('pet_hidden');return}
   if(expandButton){const expanded=mode!=='hidden',label=expanded?(bubbles?'关闭输入气泡':'收起键盘'):(bubbles?'开启输入气泡':'展开键盘');expandButton.setAttribute('aria-expanded',String(expanded));expandButton.setAttribute('aria-label',label);expandButton.title=label;counter.classList.toggle('wt-keyboard-collapsed',!expanded||bubbles)}
   root.classList.toggle('wt-is-recording',core.active);
   root.querySelectorAll('[data-mode]').forEach(node=>{node.disabled=core.active;node.setAttribute('aria-pressed',String(node.dataset.mode===mode))});
   if(recordButton)recordButton.textContent=core.active?'结束录制':'开始录制';
   const shortcut=deps.hotkeys?.read().record||'未设置快捷键';
   if(status)status.textContent=core.active?'录制中 '+(core.duration/1000).toFixed(1)+'s · '+core.count+' 条':core.last?(core.last.stop_reason==='event_limit'?'条目达上限，已结束 · ':'已结束 · ')+formatSummary(core.last)+'，可导出':'未录制 · '+shortcut;
  }
  function revoke(){urls.splice(0).forEach(url=>URL.revokeObjectURL(url));if(exportsBox)exportsBox.replaceChildren()}
  function exportResult(result){
   revoke();if(!exportsBox||!result)return;
   const stamp=result.started_at.replace(/[:.]/g,'-');
   for(const[extension,type,content]of [['txt','text/plain;charset=utf-8',__wtInputRecorder.txt(result)]]){
    const url=URL.createObjectURL(new Blob([content],{type}));urls.push(url);const link=doc.createElement('a');link.href=url;link.download='Wuwa-操作录制-'+stamp+'.'+extension;link.textContent='导出 '+extension.toUpperCase();exportsBox.append(link);
   }
   const copyBtn=button('复制摘要',async()=>{
    const stats=__wtInputRecorder.summary(result);
    const tr=globalThis.__wtTranslate||(v=>v);
    const top=stats.topKeys.map(([k,n])=>(tr(settingsLabels[k]??k))+'×'+n).join(' / ');
    const line=tr('鸣潮专属操作录制')+' · '+stats.durationSec.toFixed(1)+'s · '+stats.presses+' '+tr('次按键')+(stats.apm?' · '+stats.apm+' APM':'')+(top?' · '+top:'');
    try{
     if(window.navigator?.clipboard?.writeText)await window.navigator.clipboard.writeText(line);
     else throw Error();
     copyBtn.textContent='已复制';setTimeout(()=>{if(copyBtn.isConnected)copyBtn.textContent='复制摘要'},1400);
    }catch{if(status)status.textContent='复制摘要失败，请使用导出 TXT'}
   },exportsBox);
   refresh();if(result.stop_reason==='event_limit'&&status)status.textContent='条目已达上限，录制已结束，请导出';layout();
  }
  function finish(reason='user'){const result=core.stop(reason);syncTicker();exportResult(result);refresh();return result}
  function toggle(){
   if(disposed)return;
   if(bubbles)return;
   if(mode==='controller'){controller?.toggle();return}
   if(core.active){finish();return}
   if(!allow())return;
   if(mode!=='wuwa')setMode('wuwa');
   revoke();core.start();syncTicker();refresh();layout();
  }
  function render(){
   if(!root)return;
   const id=++renderId;controller?.dispose();controller=null;
   for(const timer of timers.values())clearTimeout(timer);timers.clear();keys.clear();onAt.clear();root.replaceChildren();status=null;recordButton=null;exportsBox=null;
   root.hidden=mode==='hidden'||bubbles;refresh();syncActivity();if(root.hidden){layout();return}
   const toolbar=doc.createElement('div');toolbar.className='wt-input-toolbar';root.append(toolbar);
   for(const[value,label]of [['letters','26键'],['wuwa','鸣潮专属'],['controller','手柄']]){const item=button(label,()=>setMode(value),toolbar);item.dataset.mode=value}
   const close=button('×',()=>setMode('hidden'),toolbar);close.className='wt-close';close.title='收起键盘，可从计数器左侧展开';
   if(mode==='controller'){const target=doc.createElement('div');target.textContent='正在连接手柄服务…';root.append(target);import('http://127.0.0.1:48642/ui.js').then(module=>{if(!disposed&&renderId===id){target.replaceChildren();controller=module.mount(target,{layout,visible:()=>mode==='controller'&&(!deps.visible||deps.visible())});layout()}}).catch(()=>{if(renderId===id){target.textContent='手柄服务未启动，请运行新版完整 EXE。';layout()}});return}
   const plate=doc.createElement('div');plate.className='wt-keyboard-plate';root.append(plate);
   if(mode==='letters'){
    for(const row of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']){const container=doc.createElement('div');container.className='wt-key-row';plate.append(container);for(const key of row)makeKey(key,key,container)}
    const extra=doc.createElement('div');extra.className='wt-key-row wt-letter-extra';plate.append(extra);makeKey('MouseLeft','左键',extra);makeKey('Space','空格',extra);makeKey('MouseRight','右键',extra);
    const label=doc.createElement('div');label.className='wt-letter-label';label.textContent='TAP TAP';plate.append(label);
   }else{
    const board=doc.createElement('div');board.className='wt-qer-board';plate.append(board);const left=doc.createElement('div');left.className='wt-qer-left';board.append(left);const row=doc.createElement('div');row.className='wt-qer-row';left.append(row);const digits=doc.createElement('div');digits.className='wt-qer-row';digits.style.marginBottom='5px';left.insertBefore(digits,row);
    for(const key of wuwaKeys.slice(0,3))makeKey(key,capLabels[key]??key,digits);
    for(const key of wuwaKeys.slice(3,6))makeKey(key,capLabels[key]??key,row);
    makeKey(wuwaKeys[6],capLabels[wuwaKeys[6]]??wuwaKeys[6],left).classList.add('wt-space');
    const mouse=doc.createElement('div');mouse.className='wt-mouse';board.append(mouse);
    makeKey(wuwaKeys[7],capLabels[wuwaKeys[7]]??wuwaKeys[7],mouse);
    makeKey(wuwaKeys[8],capLabels[wuwaKeys[8]]??wuwaKeys[8],mouse);
    const controls=doc.createElement('div');controls.className='wt-record-controls';root.append(controls);recordButton=button('开始录制',toggle,controls);recordButton.className='wt-record-button';recordButton.title='录制鸣潮专属面板上的 9 个键位';
    button('清除',()=>{if(core.active)finish('cleared');core.clear();revoke();for(const node of keys.values())node.classList.remove('wt-key-on');refresh();layout()},controls);
    exportsBox=doc.createElement('div');exportsBox.className='wt-export-controls';root.append(exportsBox);if(core.last)exportResult(core.last);
   }
   status=doc.createElement('div');status.className='wt-status wt-event-count';status.setAttribute('role','status');root.append(status);
   for(const key of core.held)keys.get(key)?.classList.add('wt-key-on');refresh();layout();
  }
  function setMode(value,external=false){
   if(!modes.includes(value)||disposed)return;
   if(core.active&&value!=='wuwa')finish('mode_changed');
   releaseInputs();mode=value;if(value!=='hidden'){previousMode=value;try{localStorage.setItem(lastModeKey,value)}catch{}}if(!external)saveMode(value);render();
  }
  function key(raw,down,options={}){
   if(!root||(!inputActive()&&!options.control))return;
   if(bubbleActive()){
    const name=Object.hasOwn(inputLabels,raw)?raw:deps.hotkeys?.displayKey?.(raw)||deps.hotkeys?.normalizeKey?.(raw)||__wtInputRecorder.normalizeAny(raw);
    if(!name)return;
    if(!down){bubbleHeld.delete(name);return}
    if(options.control||!allow()||bubbleHeld.has(name))return;
    bubbleHeld.add(name);showBubble(inputLabels[name]??name.replace(/^Numpad(?=\d$)/,'小键盘 '));return;
   }
   if(core.active&&deps.visible&&!deps.visible())finish('pet_hidden');
   const normalized=mode==='wuwa'?__wtInputRecorder.normalizeAny(raw):__wtInputRecorder.normalize(raw),before=core.active;
   const changed=core.input(raw,down,{capture:allow()&&!options.control});
   if(changed)paint(normalized,down);if(before&&!core.active){syncTicker();exportResult(core.last)}
  }
  function inside(point){
   if(!root||!point)return false;const local=deps.toClient?.(point.x,point.y);if(!local)return false;return [root,expandButton].some(node=>{if(!node)return false;const rect=node.getBoundingClientRect();return rect.width>0&&rect.height>0&&local.x>=rect.left&&local.x<=rect.right&&local.y>=rect.top&&local.y<=rect.bottom});
  }
  function mouse(buttonName,action,point){if(!inputActive()||action!=='press'&&action!=='release')return;const name={left:'MouseLeft',right:'MouseRight',middle:'MouseMiddle',x1:'MouseX1',x2:'MouseX2'}[buttonName];if(name)key(name,action==='press',{control:inside(point)})}
  function releaseInputs(){bubbleHeld.clear();for(const heldKey of core.held)key(heldKey,false,{control:true})}
  function domMouse(event){
   if(event.pointerType&&event.pointerType!=='mouse')return;
   for(const[buttonName,button,mask]of [['left',0,1],['right',2,2],['middle',1,4],['x1',3,8],['x2',4,16]]){
    // Use actual release/button-mask evidence, never a timeout: a real hold
    // must remain highlighted and keep its full recorded duration.
    if(event.type==='pointermove'?!(event.buttons&mask):event.button===button)mouse(buttonName,'release');
   }
  }
  function domKey(event){if(deps.hotkeys?.editable(event.target))return;key(event.code||event.key,event.type==='keydown',{control:deps.hotkeys?.fromEvent?.(event)==='record'})}
  async function mount(){
   if(root||disposed)return;
   const dock=doc.querySelector('.pet-dock-content');if(!dock)throw Error('Pet dock not mounted');
   if(!doc.getElementById('wt-input-style')){const style=doc.createElement('style');style.id='wt-input-style';style.textContent=css;doc.head.append(style)}
   root=doc.createElement('section');root.className='wt-input-ui';root.setAttribute('aria-label','桌面键盘映射');
   root.id='wt-input-keyboard';
   root.addEventListener('mousedown',event=>{event.stopPropagation();if(event.target.closest('button'))event.preventDefault()});root.addEventListener('click',event=>event.stopPropagation());root.addEventListener('contextmenu',event=>{event.preventDefault();event.stopPropagation()});
   counter=dock.querySelector('.pet-info-container');if(!counter)throw Error('Pet counter not mounted');counter.classList.add('wt-info-with-keyboard');
   expandButton=button('',()=>setMode(mode==='hidden'?previousMode:'hidden'),counter);expandButton.className='wt-keyboard-toggle';expandButton.setAttribute('aria-controls',root.id);
   expandButton.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" aria-hidden="true"><rect x="1" y="1" width="22" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 5h2m3 0h2m3 0h2M5 8.5h2m3 0h2m3 0h2M7 12h10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
   expandButton.addEventListener('mousedown',event=>{event.preventDefault();event.stopPropagation()});expandButton.addEventListener('click',event=>event.stopPropagation());counter.insertBefore(expandButton,counter.firstChild);
   dock.insertBefore(root,counter);render();
   if(deps.listen)stopListen=await deps.listen('wt-keyboard-config',event=>{
    const payload=event.payload;
    const switched=typeof payload?.bubbles==='boolean'&&payload.bubbles!==bubbles;
    if(switched){if(core.active)finish('mode_changed');releaseInputs();hideBubble();bubbles=payload.bubbles}
    if(Array.isArray(payload?.wuwaKeys)){
     if(core.active)finish('mode_changed');
     wuwaKeys=__wtInputRecorder.sanitizeKeys(payload.wuwaKeys);
     core.setAllowedKeys(wuwaKeys);
     if(mode==='wuwa')render();
    }
    if(modes.includes(payload?.mode)&&payload.mode!==mode)setMode(payload.mode,true);
    else if(switched)render();
    else if(typeof payload?.controls==='boolean'||payload?.position){refresh();layout()}
   });
   if(disposed){stopListen?.();return}
   if(deps.listen)stopMouse=await deps.listen('wt-raw-mouse',event=>{const p=event.payload;if(p?.button==='right')mouse('right',p.action,deps.pointer?.())});
   if(disposed){stopMouse?.();return}
   if(deps.listen){const stop=await deps.listen('wt-hotkeys-updated',refresh);if(disposed){stop();return}const previous=stopListen;stopListen=()=>{previous?.();stop()}}
  }
  function dispose(){disposed=true;bubbleHost()?.removeAttribute('data-wt-input-bubbles');hideBubble();bubbleHeld.clear();renderId++;controller?.dispose();controller=null;if(core.active)core.stop('app_closed');stopListen?.();stopMouse?.();clearInterval(ticker);doc.removeEventListener('keydown',domKey,true);doc.removeEventListener('keyup',domKey,true);for(const name of ['mouseup','pointerup','pointermove'])doc.removeEventListener(name,domMouse,true);for(const timer of timers.values())clearTimeout(timer);revoke();core.clear();if(root?.parentElement)root.parentElement.style.transform='';root?.remove();expandButton?.remove();counter?.classList.remove('wt-info-with-keyboard','wt-keyboard-collapsed');root=null}
  return {mount,dispose,key,mouse,toggle,setMode,syncActivity,releaseInputs,controllerInput:label=>showBubble('手柄 '+label),stopRecording:finish,get bubbleActive(){return bubbleActive()},get inputActive(){return inputActive()},get recording(){return core.active||!!controller?.recording},get last(){return core.last}};
 }
 return {create,settings,renderSettings,readMode,readWuwaKeys,css};
})();
export {__wtKeyboardUi};
