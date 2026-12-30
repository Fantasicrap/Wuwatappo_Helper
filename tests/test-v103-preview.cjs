const {fixturePath:resolveFixture,target,v106,v107}=require('./fixtures/upstream-fixtures.cjs');
const lite=process.argv.includes('--lite'),alpha=process.argv.includes('--alpha');
const globalRegion=process.argv.includes('--global');
const suffix=(lite?'-lite':alpha?'-alpha':'')+(globalRegion?'-global':'');
const fixturePath=file=>resolveFixture(file).replace('dist/migration-'+target+'/', 'dist/migration-'+target+suffix+'/');
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),{babelParse,traverse}=require('playwright/lib/transform/babelBundle');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'dist/migration-1.0.3.4');
function globals(s){const names=new Set();traverse(babelParse(s,'resource.mjs',true),{ReferencedIdentifier(p){if(!p.scope.getBinding(p.node.name))names.add(p.node.name)}});return names}
const browser=new Set(['undefined','Object','Event','HTMLInputElement','HTMLTextAreaElement','HTMLSelectElement','getComputedStyle','ClipboardItem','performance','setInterval','clearInterval','fetch','AbortSignal','localStorage','IntersectionObserver']);
// The shared settings layout checks for the optional module with typeof.
// A direct reference or any copy of the module must still fail Lite checks.
const withoutFeatureProbe = source => lite ? source.replace("typeof __wtPetFun!=='undefined'","false") : source;
const resources=['index-pp8VWaUF.js','index-CuzHFfJW.js','index-CiT_jZa7.js','switchDisplayMonitor-B50jXMGD.js','index-BEWn23m-.js'];
const modules=new Map();
for(const name of resources){
 const before=globals(fs.readFileSync(fixturePath(path.join(root,'dist/upstream-1.0.3',name)),'utf8'));
 const file=fixturePath(path.join(dir,name)),source=fs.readFileSync(file,'utf8');
 const after=globals(withoutFeatureProbe(source));
 assert.deepEqual([...after].filter(n=>!before.has(n)&&!browser.has(n)),[],'Unbound migrated identifiers in '+name);
 modules.set(path.basename(file),babelParse(source,file,true).program.body);
}
for(const [name,body] of modules)for(const node of body){
 if(node.type!=='ImportDeclaration'||!node.specifiers.some(s=>s.local.name.startsWith('__wt')))continue;
 const provider=modules.get(path.posix.basename(node.source.value));
 assert(provider,'Helper import must resolve to a packaged module: '+node.source.value);
 const exported=new Set(provider.filter(n=>n.type==='ExportNamedDeclaration').flatMap(n=>n.specifiers.map(s=>s.exported.name)));
 for(const specifier of node.specifiers){
  assert(exported.has(specifier.imported.name),name+' imports missing export '+specifier.imported.name);
 }
}
const panel=fs.readFileSync(fixturePath(path.join(dir,'index-pp8VWaUF.js')),'utf8');
if(!lite&&panel.includes('__wtFrameMouseMoves')){
 const common=fs.readFileSync(fixturePath(path.join(dir,'index-CuzHFfJW.js')),'utf8');
 const definition=modules.get(path.basename(fixturePath(path.join(dir,'index-CuzHFfJW.js'))))
  .find(node=>node.type==='FunctionDeclaration'&&node.id.name==='__wtFrameMouseMoves');
 assert(definition,'Packaged frame coalescing helper is missing');
 const frames=new Map(),positions=[];
 let frameId=0;
 const batch=vm.runInNewContext(common.slice(definition.start,definition.end)+';__wtFrameMouseMoves()',{
  requestAnimationFrame:fn=>{frames.set(++frameId,fn);return frameId},
  cancelAnimationFrame:id=>frames.delete(id)
 });
 const move=batch.listen(value=>positions.push(value));
 batch.edge('left');
 const press=batch.generation;
 for(let i=1;i<=8000;i++)move(i);
 assert.equal(frames.size,1,'High-rate mouse positions should schedule one frame');
 assert.deepEqual(positions,[]);
 [...frames.values()][0]();
 assert.deepEqual(positions,[8000]);
 move(8001);
 batch.edge('left');
 assert.notEqual(batch.generation,press,'A release invalidates a pending async drag start');
 assert.deepEqual(positions,[8000,8001],'Apply the latest position before finishing the drag');
 assert.equal(frames.size,0,'No queued pre-release move may run afterward');
 move(8002);batch.dispose();
 assert.equal(frames.size,0);
}
if(!lite){
const animate=v106?'Op':'Ul';
const animation={};traverse(babelParse(panel,'panel.mjs',true),{FunctionDeclaration(p){if([animate,'Vc'].includes(p.node.id.name))animation[p.node.id.name]=panel.slice(p.node.start,p.node.end)}});const held={__wu107_141490:{value:false},__wu107_141538(){},A:{value:1},nn:null,qr:new Set(['Q','E']),va:new Set(),Bl:n=>n,clearTimeout:()=>{},setTimeout:()=>1,__wtHotkeys:{nativeUp:()=>{}},__wtKeyboard:{key:()=>{}},Ie:()=>false,R:{incrementLocalClickCount:()=>{}},Wl:()=>{}};held.__wtThrust={up(){}};held.__wtFun={input(){}};held.__wtKey=(key,down)=>{held.__wtKeyboard.key(key,down);held.__wtFun.input("keyboard",key,down)};vm.createContext(held);vm.runInContext(animation[animate]+';'+animation.Vc+';'+animate+'(3);Vc("Q");',held);assert.equal(held.A.value,3);vm.runInContext('Vc("E");',held);assert.equal(held.A.value,1);
}else{
 const settings=fs.readFileSync(fixturePath(path.join(dir,'index-CiT_jZa7.js')),'utf8');
 const shared=fs.readFileSync(fixturePath(path.join(dir,'index-CuzHFfJW.js')),'utf8');
 for(const marker of ['__wtKeyboard','__wtPetFun','__wtInventoryShare','__wtLocalWardrobe','__wtRoomHistory','__wtAutoEmotes',...(globalRegion?[]:['127.0.0.1:48642'])])
  assert(![panel,settings,shared].some(source=>withoutFeatureProbe(source).includes(marker)),'Lite includes optional subsystem '+marker);
 if(globalRegion){
  assert(shared.includes('const APP_REGION="GLOBAL"') && shared.includes('__wtRegionUi'));
  assert(!settings.includes('__wtRegionUi.render('),'Global Lite has no region selector');
  assert(!shared.includes('api-mc-wuwatappo.kurogames-global.com'));
  assert(fs.readFileSync(fixturePath(path.join(dir,v107?'useLogin-CY_kOIEg.js':'useLogin-C3_W3LAq.js')),'utf8').includes('__wtRegionUi.signIn()'));
 }
 assert(settings.includes('__wtSynthesis.renderBasicSettings'));
 assert(panel.includes('__wtSynth.start()')&&panel.includes('boost:()=>__wtBoostLocalClicks(1e4)'));
}
const start=panel.indexOf('const __wtAutoChestKey='),end=panel.indexOf('function jp(',start);assert(start>=0&&end>start);
const calls=[],storage=new Map();let now=10000;const ctx={__wu107_710:()=>false,R:{isLoggedIn:true,userInfo:{id:1},totalClickCount:2000},Ie:()=>false,nt:{value:{status:'online'}},Mi:{value:false},br:{value:false},Qn:{value:true},Fn:{value:false},Ns:1000,Wn:{value:true},Gn:{value:false},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},Date:{now:()=>now},performance:{now:()=>now},console,__wtRenewSession:async()=>{},pc:async s=>{calls.push(s);ctx.Wn.value=false}};
if(v106)ctx.__wu106_140492=ctx.Fn;
ctx.__wtChestLedger={sync:async()=>true};
let longRun;const shared=fs.readFileSync(fixturePath(path.join(dir,'index-CuzHFfJW.js')),'utf8');traverse(babelParse(shared,'common',true),{VariableDeclarator(p){if(p.node.id.name==='__wtLongRun')longRun=shared.slice(p.node.init.start,p.node.init.end)}});
vm.createContext(ctx);ctx.__wtLongRun=vm.runInContext(longRun,ctx);vm.runInContext(panel.slice(start,end)+';this.enable=__wtSetAutoChest;this.tick=__wtAutoChestTick;',ctx);
(async()=>{ctx.enable(true);await ctx.tick();now+=4999;await ctx.tick();assert.equal(calls.length,0);now++;await ctx.tick();assert.deepEqual(calls,['left']);assert(panel.includes('app-shortcut'),'Keep official 1.0.3 shortcut handling');
const report={passed:true,actualMigratedCodeTested:true,newUnboundSymbols:[],autoChestGracePeriodVerified:true,officialShortcutsRetained:true,serverRequestsMade:false,nativeInputTested:false,uiRuntimeTested:false};fs.writeFileSync(fixturePath(path.join(dir,'verification.json')),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2))})().catch(e=>{console.error(e.stack);process.exitCode=1});
