const {fixturePath,v105,v106,v107}=require('./fixtures/upstream-fixtures.cjs');
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{babelParse,traverse}=require('playwright/lib/transform/babelBundle');
function extract(s){const found={};traverse(babelParse(s,'common',true),{FunctionDeclaration(p){if(['parseTokenExpireMs','getTokenRemainingMs','shouldRenewToken','applyAuthTokens','extendTokenExpireLocally','clearAuthTokens','renewTokenIfNeeded','handleApiCode','processResponseError','renewTokenBeforeRequest'].includes(p.node.id.name))found[p.node.id.name]=s.slice(p.node.start,p.node.end)},ClassDeclaration(p){if(p.node.id.name==='Request')found.Request=s.slice(p.node.start,p.node.end)},VariableDeclarator(p){if(p.node.id.name==='__wtLongRun')found.longRun=s.slice(p.node.init.start,p.node.init.end)}});return found}
const original=extract(fs.readFileSync(fixturePath('dist/upstream-1.0.3/index-CuzHFfJW.js'),'utf8')),patched=extract(fs.readFileSync(fixturePath('dist/migration-1.0.3.4/index-CuzHFfJW.js'),'utf8')),day=86400000;
function setup(code=patched){
 let time=0,requests=0,logouts=0;const jar=new Map(),calls=[],hooks={};const renewal=()=>({data:v105?{expire_at_ms:1800000000000+time+7*day}:true});let response=async()=>renewal();
 const ctx={isDeviceSessionSleeping:()=>jar.get("deviceSleeping")?.value==="1",setDeviceSessionSleeping:v=>ctx.setCookie("deviceSleeping",v?"1":"",v?1:-1),performance:{now:()=>time},Date:class extends Date{static now(){return 1800000000000+time}},Math,Number,String,console:{warn(){}},...(!v106&&{TOKEN_COOKIE_DAYS:7}),TOKEN_RENEW_THRESHOLD_MS:2*day,renewInFlight:null,__wtRenewRetryAt:0,__wtRenewLastClock:0,
 getCookie:key=>{const e=jar.get(key);return e&&e.until>time?e.value:null},setCookie:(key,value,days)=>{if(days<0)jar.delete(key);else jar.set(key,{value,until:days instanceof Date?days.getTime()-1800000000000:time+days*day})},
 refreshToken:()=>{requests++;return response()},unwrapApiData:e=>e.data,parseApiErrorCode:e=>typeof e.code==='number'?e.code:null,
 isApiSuccess:c=>c===0||c===200,logDiagnostic:(scope,event,props)=>calls.push({scope,event,props}),__vitePreload:async()=>({logoutAccount:()=>{logouts++}}),
 AxiosHeaders:{from:headers=>({get:key=>headers?.[key]})},
 axios:{create:()=>({interceptors:{request:{use(fn){hooks.request=fn}},response:{use(success,error){hooks.success=success;hooks.error=error}}}})},
 useLoading:()=>({showLoading(){},hideLoading(){}}),getLocalStorage:()=>'',setLocalStorage(){},globalStore:{},generateUUID:()=>'',MAINTENANCE_HTTP_STATUS:599,parseApiEnvelope:e=>typeof e?.code==='number'?e:null,
 logApiNetworkError(){},logApiBusinessError(){},logTracedApiResult(){},reportApiBusinessFailure(){},showApiErrorToast(){},reportAlert(){},reportNetworkTransportFailure(){},isNetworkApiError:()=>false,ApiBusinessError:class extends Error{constructor(code,msg){super(msg);this.code=code}},HOST:'https://test.invalid/',AUTH_SKIP_RENEW_PATHS:['renew-token','api/auth/login']};
 vm.createContext(ctx);vm.runInContext(Object.entries(code).filter(([k])=>!['Request','longRun','renewTokenBeforeRequest'].includes(k)).map(([,v])=>v.replaceAll('import.meta.url','"https://test.invalid/module.js"')).join(';')+';this.renew=renewTokenIfNeeded;this.extend=typeof extendTokenExpireLocally==="function"?extendTokenExpireLocally:null;this.apply=applyAuthTokens;this.remaining=getTokenRemainingMs;this.authFailure=handleApiCode;',ctx);
 if(code===patched)vm.runInContext(code.Request+';this.client=new Request({});',ctx);
 ctx.apply({token:'test-session-A',expire_time:String(1800000000000+7*day)});
 return{ctx,jar,hooks,calls,setTime(v){time=v},advance(v){time+=v},setResponse(fn){response=fn},renewal,get requests(){return requests},get logouts(){return logouts}};
}
const settle=async()=>{for(let i=0;i<8;i++)await Promise.resolve()};
const error=(status,token='test-session-A',data)=>({config:{url:'api/frontend/user/me',headers:token?{Authorization:'Bearer '+token}:{}},response:{status,data,headers:{}},message:'HTTP '+status});
(async()=>{
 const old=setup(original);old.setTime(5*day+60000);await old.ctx.renew();old.setTime(8*day);assert.equal(old.ctx.getCookie('infoToken'),v106?'test-session-A':null,'1.0.6 upstream uses the server expiration date');
 const fixed=setup();fixed.setTime(5*day+60000);assert.equal(await fixed.ctx.renew(),true);assert.equal(fixed.requests,1);assert.equal(fixed.ctx.remaining(),7*day,'Expiry estimate is based on renewal time, never inflated by adding to an old future expiry');fixed.setTime(8*day);assert.equal(fixed.ctx.getCookie('infoToken'),'test-session-A');
 if(!v105){const seconds=setup();seconds.ctx.setCookie('lastLoginTime',String(Math.floor((1800000000000+7*day)/1000)),7);seconds.ctx.extend();assert.equal(seconds.ctx.getCookie('lastLoginTime').length,10)}
 if(v106){
  const short=setup();short.setTime(6*day);const expires=1800000000000+6*day+7200000;
  short.setResponse(async()=>({data:{expire_at_ms:expires}}));
  assert.equal(await short.ctx.renew(),true);
  assert.equal(short.jar.get('infoToken').until,expires-1800000000000);
  assert.equal(short.jar.get('lastLoginTime').until,expires-1800000000000);
  const invalidDate=setup();invalidDate.setTime(6*day);
  invalidDate.setResponse(async()=>({data:{expire_at_ms:Number.MAX_SAFE_INTEGER}}));
  assert.equal(await invalidDate.ctx.renew(),false);
  assert.equal(invalidDate.jar.get('infoToken').until,7*day);
 }
 if(v107){
  const asleep=setup();
  asleep.ctx.authFailure(12002);
  assert.equal(asleep.ctx.isDeviceSessionSleeping(),true);
  assert.equal(await asleep.ctx.renew(true),true);
  assert.equal(asleep.jar.get('deviceSleeping').until,asleep.jar.get('infoToken').until);
  assert.equal(asleep.logouts,0);
 }
 const down=setup();down.setTime(6*day);down.setResponse(async()=>{throw new Error('Network Error')});assert.equal(await down.ctx.renew(),false);for(let i=0;i<50;i++)await down.ctx.renew();assert.equal(down.requests,1,'Transport failures back off instead of renewing before every save');assert.equal(down.ctx.getCookie('infoToken'),'test-session-A');down.advance(30000);down.setResponse(async()=>down.renewal());assert.equal(await down.ctx.renew(),true);assert.equal(down.requests,2);
 const race=setup();race.setTime(6*day);let release;race.setResponse(()=>new Promise(r=>release=r));const first=race.ctx.renew(),second=race.ctx.renew();assert.equal(race.requests,1);race.ctx.apply({token:'test-session-B',expire_time:String(1800000000000+20*day)});const expiry=race.ctx.getCookie('lastLoginTime');release(race.renewal());assert.equal(await first,false);assert.equal(await second,false);assert.equal(race.ctx.getCookie('lastLoginTime'),expiry,'Old renewals cannot extend another account');
 const plain=setup();await assert.rejects(plain.hooks.error(error(403)),/HTTP 403/);await settle();assert.equal(plain.ctx.getCookie('infoToken'),'test-session-A');assert.equal(plain.logouts,0,'A proxy/CDN/permission 403 is not proof of an invalid login');
 const invalid=setup();await assert.rejects(invalid.hooks.error(error(401)));await settle();assert.equal(invalid.ctx.getCookie('infoToken'),null);assert.equal(invalid.logouts,1,'Explicit server 401 still logs out');assert.equal(invalid.calls[0].props.code,10002);assert(!JSON.stringify(invalid.calls).includes('test-session'),'Diagnostics must never contain tokens');
 const business=setup();await assert.rejects(business.hooks.error(error(403,'test-session-A',{code:10003})));await settle();assert.equal(business.logouts,1,'Explicit business authentication failures still log out even with 403');
 const stale=setup();stale.ctx.apply({token:'test-session-B',expire_time:'1900000000000'});await assert.rejects(stale.hooks.error(error(401,'test-session-A')));await settle();assert.equal(stale.ctx.getCookie('infoToken'),'test-session-B');assert.equal(stale.logouts,0,'Old account response cannot clear the current account');
 const anonymous=setup();await assert.rejects(anonymous.hooks.error(error(401,null)));await settle();assert.equal(anonymous.logouts,0);
 const delayed=setup();let importReady;delayed.ctx.__vitePreload=()=>new Promise(r=>importReady=r);await assert.rejects(delayed.hooks.error(error(401)));delayed.ctx.apply({token:'test-session-B',expire_time:'1900000000000'});importReady({logoutAccount:()=>{throw Error('New login must not be logged out by delayed import')}});await settle();assert.equal(delayed.ctx.getCookie('infoToken'),'test-session-B');
 const rejected=setup();rejected.setTime(6*day);rejected.setResponse(async()=>{rejected.ctx.clearAuthTokens();throw Object.assign(new Error('Expired'),{code:10002})});await assert.rejects(rejected.ctx.renew(),e=>e.code===10002,'Invalid renewal must abort the waiting request instead of proceeding without a token');
 const success=setup();await assert.rejects(success.hooks.success({config:{url:'api/frontend/user/me',headers:{Authorization:'Bearer test-session-A'}},headers:{},status:200,data:{code:10002}}));await settle();assert.equal(success.logouts,1);
 const preflight=setup();preflight.ctx.__vitePreload=async()=>({renewTokenIfNeeded:async()=>preflight.ctx.apply({token:'test-session-B',expire_time:'1900000000000'})});vm.runInContext(patched.renewTokenBeforeRequest.replaceAll('import.meta.url','"https://test.invalid/module.js"')+';this.preflight=renewTokenBeforeRequest;',preflight.ctx);await assert.rejects(preflight.ctx.preflight('api/frontend/chests/open'),e=>e.code===-1,'A pending request cannot be sent for an account logged in during its renewal');
 const soak=setup(),api=vm.runInNewContext(patched.longRun);let online=true;const keeper=api.session({online:()=>online,blocked:()=>false,now:()=>soak.ctx.performance.now(),renew:soak.ctx.renew});for(let minute=0;minute<=8*1440;minute++){soak.setTime(minute*60000);await keeper.tick()}assert.equal(soak.requests,1,'Eight simulated days only require the threshold-triggered renewal, not a request every minute');assert.equal(soak.ctx.getCookie('infoToken'),'test-session-A');keeper.dispose();
 const report={passed:true,originalCookieExpiryReproduced:!v106,simulatedSessionDays:8,simulatedRenewRequests:soak.requests,refreshesCookieOnlyAfterServerSuccess:true,networkFailurePreservesSession:true,plain403PreservesSession:true,genuineAuthFailureStillLogsOut:true,staleResponseAndDelayedLogoutGuard:true,realServerTested:false};fs.writeFileSync(fixturePath('dist/migration-1.0.3.4/session-lifetime-verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
})().catch(e=>{console.error(e);process.exitCode=1});
