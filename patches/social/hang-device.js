const __wtVmHost=async(path,body)=>{
 const r=await fetch('http://127.0.0.1:48642/hang/'+path,{method:body?'POST':'GET',headers:{'X-Wuwa-Action':'1','Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(6500),body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw Error();
 return r.json();
};
let __wtVmLookup;
function __wtVm(){
 return __wtVmLookup??=__wtVmHost("guest").then(x=>x.name||"").catch(()=>{__wtVmLookup=null;return ""});
}
async function __wtVmLoginDevice(){
 const d=await getLoginDevice(),name=await __wtVm();
 return d&&name?{...d,device_name:name}:d;
}
const __wtVmHash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
async function __wtVmRun(account,activate,closed){
 if(!await __wtVm()||closed())return;
 let ack="",attempt="",last=0,owner="",device="",previous;
 async function poll(){
  if(closed())return;
  const token=getCookie("infoToken");
  try{
   if(token!==previous){owner=device="";if(!token||!previous)ack=attempt="";previous=token}
   const me=account();
   if(token&&me?.id){
    owner=await __wtVmHash("user:"+me.id);
    if(me.device_id&&me.device_id!=="legacy")device=await __wtVmHash(me.device_id);
   }
   const state=!token?"signed-out":isDeviceSessionSleeping()?"offline":me?.id?"online":"error";
   const r=await __wtVmHost("guest",{state,owner,device,ack});
   if(closed()||token!==getCookie("infoToken"))return;
   if(!r.ok)throw Error();
   last=Date.now();
   if(!token)return;
   if(r.desired==="offline"){
    if(!isDeviceSessionSleeping())setDeviceSessionSleeping(true);
    ack=r.revision;
   }else if(state==="online")ack=attempt=r.revision;
   else if(attempt!==r.revision&&isDeviceSessionSleeping()){
    attempt=r.revision;
    await activate();
    if(!closed()&&token===getCookie("infoToken")&&!isDeviceSessionSleeping())ack=r.revision;
   }
  }catch{
   if(!closed()&&token&&token===getCookie("infoToken")&&Date.now()-last>15000&&!isDeviceSessionSleeping()){
    setDeviceSessionSleeping(true);attempt=ack="";
   }
  }finally{if(!closed())setTimeout(poll,2500)}
 }
 await poll();
}
// CN Full. Only a configured TappoHang hook can receive these manual choices.
function __wtHangListener(account,activate,dispose){
 let closed=false,stop;
 __wtVmRun(account,activate,()=>closed).catch(()=>{});
 dispose(()=>{closed=true;stop?.()});
 listen("wt-hang-local",({payload})=>{
  if(!closed&&isDeviceSessionSleeping()&&payload===String(account()?.id))activate();
 }).then(fn=>closed?fn():stop=fn).catch(()=>{});
}

function __wtHangSettings(ref,account){
 const list=ref(null),busy=ref(false),message=ref("先在 Webhook 设置中保存 TappoHang 专属链接。");
 const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
 async function choose(choice){
  if(busy.value)return;
  busy.value=true;
  const token=getCookie("infoToken"),id=String(account()?.id||"");
  const same=()=>token===getCookie("infoToken")&&id===String(account()?.id);
  try{
   if(!token||!Number(id))return message.value="请先登录国服账号。";
   message.value="正在核对设备…";
   const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
   const digest=text=>__wtVmHash(salt+":"+text);
   if(choice==="check"){
    list.value=null;
    const [res,local]=await Promise.all([getDeviceList(token),getLoginDevice()]);
    const devices=parseLoginDeviceLimit(res?.data??res?.result);
    if(!same())return;
    if(!devices||!isApiSuccess(Number(res.code)))return message.value="设备列表暂时不可用，请稍后刷新。";
    list.value={id,devices,local:local?.device_id};
   }
   const owner=await digest(await __wtVmHash("user:"+id));
   let desktop="";
   if(choice==="check"&&list.value?.local&&list.value.local!=="legacy")desktop=await digest("device:"+await __wtVmHash(list.value.local));
   else if(choice!=="local"){
    const res=await userInfo(token),me=res?.data??res?.result;
    if(!isApiSuccess(Number(res?.code))||String(me?.id)!==id)throw Error();
    if(typeof me.device_id==="string"&&me.device_id.trim()&&me.device_id!=="legacy"){
     const fingerprint=hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(me.device_id))));
     desktop=await digest("device:"+fingerprint);
    }
   }
   if(!same())return;
   const r=await fetch("http://127.0.0.1:48642/hang/device",{method:"POST",headers:{"X-Wuwa-Action":"1","Content-Type":"application/json"},body:JSON.stringify({choice,salt,owner,desktop})});
   const data=await r.json();
   if(!same())return;
   if(data.error)return message.value=data.error;
   if(data.mode==="token"&&choice!=="local")return message.value="复制 Token 登录 · 保留原设备名，退出桌面端后再接管。";
   const name=data.name||"云端";
   if(choice==="check"&&data.proof&&data.mode==="separate"){
    for(const row of list.value.devices.devices){
     if(await digest("device:"+await __wtVmHash(row.deviceId))===data.proof&&same())list.value.cloud=row.deviceId;
    }
   }
   if(data.mode==="shared")return message.value=name+" · 共用登录记录，请退出桌面端后再由云端接管。";
   if(!data.ok&&data.mode==="separate")return message.value="云端尚未确认上线，请在挂机网页查看状态。";
   if(!data.ok||choice!=="local"&&data.mode!=="separate")return message.value="未能确认虚拟机独立登录，请在挂机网页检查云端设备。";
   if(choice==="cloud"){
    setDeviceSessionSleeping(true);
    if(list.value)list.value.devices.activeDeviceId=list.value.cloud;
    message.value=name+" 已在虚拟机激活，本机待命。";
   }else if(choice==="local"){
    if(list.value)list.value.devices.activeDeviceId="";
    if(isDeviceSessionSleeping())await emit("wt-hang-local",id);
    message.value="已通知云端让位。如本机仍在待命，点击桌宠旁的「激活」。";
   }else message.value=name+" · 独立登录，可分别切换。";
  }catch{message.value="核对失败，请检查登录状态和 TappoHang 专属链接。"}
  finally{busy.value=false}
 }
 return h=>h("div",{class:"setting-item",style:{display:"block"}},[
  h("div",{class:"setting-title"},"TappoHang · 上线设备"),
  h("div",{class:"setting-sub","aria-live":"polite",style:{whiteSpace:"normal",margin:"4px 0 8px"}},message.value),
  h("div",{class:"wt-ui-actions"},[["check",list.value?"刷新设备":"全部设备"],["local","原设备上线"],["cloud","云端上线"]].map(([key,label])=>
   h("button",{type:"button",class:"setting-btn",disabled:busy.value,onMousedown:e=>e.stopPropagation(),onClick:()=>choose(key)},label))),
  list.value?.id===String(account()?.id)?renderList(h,list.value):null
 ]);
 function renderList(h,{local,cloud,devices:d}){
  return h("div",{style:{marginTop:"10px"}},[
   h("div",{class:"setting-sub"},"已登录 "+d.count+" 台"+(d.limit?" / 上限 "+d.limit+" 台":"")),
   ...d.devices.map(row=>{
    const here=row.deviceId===local,vm=row.deviceId===cloud,active=row.deviceId===d.activeDeviceId;
    return h("div",{style:{display:"flex",alignItems:"center",gap:"6px",padding:"10px",marginTop:"6px",borderRadius:"10px",border:active?"1px solid #ee941d":"1px solid #e3c9a6"}},[
     h("div",{style:{flex:"1",minWidth:"0",overflowWrap:"anywhere"}},[
      h("strong",{},row.name+(here?" · 本设备":vm?" · 云端":"")+(active?" · 已激活":"")),
      h("div",{class:"setting-sub",style:{whiteSpace:"normal"}},[row.platform,row.lastActiveAt?"最近活跃 "+new Date(row.lastActiveAt).toLocaleString():""].filter(Boolean).join(" · "))
     ]),
     !active&&(here||vm)?h("button",{type:"button",class:"setting-btn",disabled:busy.value,onMousedown:e=>e.stopPropagation(),onClick:()=>choose(here?"local":"cloud")},"切换"):null
    ])
   })
  ]);
 }
}

export {__wtHangListener,__wtHangSettings,__wtVm};
