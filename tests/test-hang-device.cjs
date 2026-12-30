'use strict';
const {fixturePath}=require('./fixtures/upstream-fixtures.cjs');
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto');
const src=fs.readFileSync(fixturePath('dist/migration-1.0.3.4/index-CuzHFfJW.js'),'utf8');
const code=src.slice(src.indexOf('const __wtVmHost'),src.indexOf('export {__wtHangListener'));
assert(code.includes('function __wtHangSettings'));
let called=0,sleeping=false,activations=0,listener,dispose,token='private-mock',mode='separate',online=true;
const account=()=>({id:7}), sha=value=>crypto.createHash('sha256').update(value).digest('hex');
const context={
 crypto:crypto.webcrypto, TextEncoder, AbortSignal, getCookie:()=>token, isApiSuccess:c=>c===0,
 getDeviceList:async()=>({code:0,data:{count:3,limit:3,activeDeviceId:'device-fixture',devices:[
  {deviceId:'device-fixture',name:'Windows PC',platform:'windows',lastActiveAt:1700000000000},
  {deviceId:'paired',name:'Tappo-00001',platform:'windows'},
  {deviceId:'other',name:'Tappo-00001',platform:'windows'}]}}),
 parseLoginDeviceLimit:x=>x,getLoginDevice:async()=>({device_id:'device-fixture'}),
 userInfo:async()=>({code:0,data:{id:7,device_id:'device-fixture'}}),
 isDeviceSessionSleeping:()=>sleeping, setDeviceSessionSleeping:v=>{sleeping=v},
 listen:async(name,fn)=>{listener=fn;return ()=>{listener=null}},
 emit:async(name,payload)=>listener({payload}),
 fetch:async(url,request)=>{
  if(url.endsWith('/guest'))return {ok:true,json:async()=>({name:''})};
  called++;
  assert.equal(url,'http://127.0.0.1:48642/hang/device');
  assert(!request.body.includes(token)&&!request.body.includes('device-fixture'));
  const {choice,salt,owner,desktop}=JSON.parse(request.body);
  assert.equal(owner,sha(salt+':'+sha('user:7')));
  if(choice!=='local')assert.equal(desktop,sha(salt+':device:'+sha('device-fixture')));
  return {json:async()=>({mode:choice==='local'?'unknown':mode,ok:choice!=='cloud'||online,name:'Tappo-00001',proof:sha(salt+':device:'+sha('paired'))})};
 }
};
vm.runInNewContext(code,context);
const render=context.__wtHangSettings(value=>({value}),account);
context.__wtHangListener(account,()=>activations++,fn=>{dispose=fn});
const view=()=>render((tag,props,children)=>({tag,props,children})).children;
const select=async idx=>{await view()[2].children[idx].props.onClick();return view()[1].children};
(async()=>{
 assert.match(await select(0),/独立登录/);
 const rows=view()[3].children;
 assert.equal(rows.length,4);
 assert.match(rows[1].children[0].children[0].children,/本设备.*已激活/);
 assert.equal(rows[2].children[1].children,'切换');
 assert.equal(rows[3].children[1],null,'a duplicate device name must not receive a switch action');
 mode='token';assert.match(await select(2),/保留原设备名/);assert(!sleeping);
 mode='shared';assert.match(await select(2),/共用/);assert(!sleeping);
 mode='unknown';assert.match(await select(2),/未能确认/);assert(!sleeping);
 mode='separate';online=false;assert.match(await select(2),/尚未确认/);assert(!sleeping);
 online=true;assert.match(await select(2),/已在虚拟机激活/);assert(sleeping);
 await select(1);assert.equal(activations,1);
 listener({payload:'8'});assert.equal(activations,1);
 token='';assert.match(await select(1),/先登录/);assert.equal(called,7);
 dispose();assert.equal(listener,null);
 console.log('PASS Helper device selector, privacy, timeout, account guard, local activation and cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
