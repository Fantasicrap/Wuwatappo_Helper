const {fixturePath,v106}=require('./fixtures/upstream-fixtures.cjs');
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{babelParse,traverse}=require('playwright/lib/transform/babelBundle');
const common=fs.readFileSync(fixturePath('dist/migration-1.0.3.4/index-CuzHFfJW.js'),'utf8'),panel=fs.readFileSync(fixturePath('dist/migration-1.0.3.4/index-pp8VWaUF.js'),'utf8');let code;const input={};
traverse(babelParse(common,'c.js',true),{VariableDeclaration(p){if(p.node.declarations.some(d=>d.id.name==='__wtAutoEmotes'))code=common.slice(p.node.start,p.node.end) }});
// 1.0.6 delegates random emotes to the official client. Keep the older
// Helper engine covered independently, and exercise the native path below.
if(v106){
 assert.equal(code,undefined,'Do not install a second auto-emote engine');
 code=fs.readFileSync('patches/core/auto-emotes.js','utf8').replace('export {__wtAutoEmotes};','');
}
assert(code);
const sender=v106?'__wu106_163936':'Ap';
traverse(babelParse(panel,'p.js',true),{FunctionDeclaration(p){if(['Uc','Vc',sender,'__wu106_164147'].includes(p.node.id.name))input[p.node.id.name]=panel.slice(p.node.start,p.node.end)}});
const emote=(id,quantity=1,role=1)=>({asset_id:id,asset_type:'emote',asset_name:'emote_'+id,quantity,role_id:role}),settle=async()=>{for(let i=0;i<8;i++)await Promise.resolve()};
function setup(mode='off',loader=async()=>[emote(8),emote(9,1,999)]){let time=0,loads=0,blocked=false;const saved=new Map(),sent=[],listeners=new Map(),state={account:1,equipped:[{id:3,name:'slot_1'},{id:4,name:'slot_2'}]},ctx={localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},window:{addEventListener:(n,fn)=>listeners.set(n,fn),removeEventListener:n=>listeners.delete(n)},performance:{now:()=>time},console};vm.createContext(ctx);vm.runInContext(code+';this.api=__wtAutoEmotes;',ctx);saved.set(ctx.api.key,mode);const engine=ctx.api.create({state:()=>state,load:()=>{loads++;return loader()},send:item=>sent.push(item),blocked:()=>blocked,now:()=>time,random:()=>.99,normalize:v=>v});return{ctx,engine,state,sent,listeners,saved,loads:()=>loads,time:n=>time=n,block:v=>blocked=v,mode:v=>{saved.set(ctx.api.key,v);engine.sync()}}}
(async()=>{
 const off=setup();for(let i=0;i<100;i++)off.engine.down('Q');assert.equal(off.loads(),0);assert.equal(off.sent.length,0);assert.equal(off.engine.inventory([emote(7)],1),false);
 let deferredLoads=0;off.saved.set(off.ctx.api.key,'owned');const gated=off.ctx.api.create({defer:true,state:()=>off.state,load:async()=>{deferredLoads++;return[emote(1)]},send(){}});gated.refresh();gated.down('Q');assert.equal(deferredLoads,0,'No inventory requests before the normal consent/startup gate');gated.start();await settle();assert.equal(deferredLoads,1);gated.dispose();
 const equipped=setup('equipped');assert(equipped.engine.down('Q'));equipped.time(100);assert(equipped.engine.down('W'));equipped.time(200);assert(equipped.engine.down('E'));for(let i=0;i<100;i++)assert.equal(equipped.engine.down('R'),false);assert.equal(equipped.sent.length,3);equipped.time(999);assert.equal(equipped.engine.down('R'),false);equipped.time(1000);assert(equipped.engine.down('E'));assert.equal(equipped.engine.down('R'),false,'Only one slot expires at this boundary');assert.deepEqual(equipped.sent.map(x=>x.id),[3,4,3,4]);assert.equal(equipped.loads(),0);equipped.time(4000);for(const key of ['Ctrl','Alt','Shift','Meta','PrintScreen'])assert.equal(equipped.engine.down(key),false);equipped.block(true);assert.equal(equipped.engine.down('R'),false);equipped.block(false);
 const rolling=setup('equipped');rolling.time(800);for(let i=0;i<3;i++)assert(rolling.engine.down('Q'));rolling.time(1000);assert.equal(rolling.engine.down('Q'),false,'Crossing a calendar-second boundary must not reset the budget');rolling.mode('off');rolling.mode('equipped');assert.equal(rolling.engine.down('Q'),false,'Switching modes cannot reset the send budget');rolling.time(1799);assert.equal(rolling.engine.down('Q'),false);rolling.time(1800);for(let i=0;i<3;i++)assert(rolling.engine.down('Q'));assert.equal(rolling.sent.length,6,'Suppressed key presses must never be replayed');assert.equal(rolling.engine.down('Q'),false);
 const held=setup('equipped');Object.assign(held.ctx,{__wtKeyboard:{key(){}},__wtHotkeys:{nativeDown:()=>null,nativeUp(){}},__wtPerformHelperAction(){},__wtAutoEmote:held.engine,qr:new Set(),va:new Set(),Fo:false,Ie:()=>false,se:{value:''},Yo(){},R:{incrementLocalClickCount(){}},Wl(){},A:{value:1},nn:null});held.ctx.__wtThrust={down(){},up(){}};held.ctx.__wtFun={input(){}};held.ctx.__wtKey=(key,down)=>{held.ctx.__wtKeyboard.key(key,down);held.ctx.__wtFun.input("keyboard",key,down)};
 if(v106){
  let fraction=0;
  Object.assign(held.ctx,{
   __wu107_141538(){},Th:()=>false,__wu107_141490:{value:false},__wu106_139686:{value:5},_:{value:true},La:{value:held.state.equipped},te:s=>s,
   Math:{floor:Math.floor,random:()=>fraction},[sender]:(item,via)=>{assert.equal(via,'input');held.sent.push(item)}
  });
  vm.runInContext(input.__wu106_164147,held.ctx);
  fraction=.05;held.ctx.__wu106_164147();
  fraction=0;held.ctx.__wu106_139686.value=0;held.ctx.__wu106_164147();
  held.ctx.__wu106_139686.value=5;held.ctx._.value=false;held.ctx.__wu106_164147();
  held.ctx._.value=true;held.ctx.La.value=[];held.ctx.__wu106_164147();
  assert.equal(held.sent.length,0,'Chance boundary, disabled, hidden and empty states cannot send');
  held.ctx.La.value=held.state.equipped;
 }
 vm.runInContext(input.Uc+';'+input.Vc+';Uc("Q");',held.ctx);held.time(5000);vm.runInContext('Uc("Q");',held.ctx);assert.equal(held.sent.length,1,'Native auto-repeat must remain suppressed after the cooldown');vm.runInContext('Vc("Q");Uc("Q");',held.ctx);assert.equal(held.sent.length,2,'A real release then press can trigger again');
 const owned=setup('owned');assert.equal(owned.engine.down('Q'),false,'Never queue a key while loading');await settle();assert(owned.engine.down('Q'));assert.equal(owned.sent[0].id,9,'Owned emotes may belong to a different role');assert.equal(owned.loads(),1);assert.equal(owned.ctx.api.pool([emote(1,0),emote(2,Infinity),emote(3,.5),{...emote(4),asset_type:'accessory'},emote(5),emote(5)]).length,1);owned.time(2500);owned.engine.inventory([emote(11)],1);owned.engine.down('E');assert.equal(owned.sent.at(-1).id,11,'Inventory reread updates the cached owned pool without another fetch');owned.mode('off');owned.time(5000);assert.equal(owned.engine.down('R'),false);
 const deferred=[];const switched=setup('owned',()=>new Promise(resolve=>deferred.push(resolve)));switched.state.account=2;switched.engine.refresh();deferred[0]([emote(100)]);await settle();assert.equal(switched.engine.down('Q'),false,'Old account responses cannot populate the new account pool');deferred[1]([emote(200)]);await settle();switched.engine.down('Q');assert.equal(switched.sent[0].id,200);
 const failed=setup('owned',async()=>{throw Error('offline')});await settle();for(let i=0;i<100;i++)failed.engine.down('Q');assert.equal(failed.loads(),1);failed.time(5000);failed.engine.down('Q');await settle();assert.equal(failed.loads(),2,'Failure retries only on later key activity, with backoff');assert.equal(failed.sent.length,0);
 equipped.engine.dispose();assert.equal(equipped.listeners.size,0);assert.equal(equipped.engine.down('Q'),false);
 const sent=[];const ap={__wu107_141490:{value:false},R:{isLoggedIn:true},ih:id=>sent.push(id),J:()=>null,Mm(){},Hf:()=>({offsetX:0,offsetY:0}),_t:{value:[]},Pd:0,mn(){}};vm.createContext(ap);vm.runInContext(input[sender]+';'+sender+'({id:9,src:"emote/test"});',ap);assert.deepEqual(sent,[9],'Use the official emotion sender with the chosen owned ID');
 console.log('PASS: native input, emote sender and legacy Helper engine: rolling 3-per-second limit and boundaries, no queued replay or mode-reset bypass, native hold/release, owned filtering, inventory refresh, account races, retries and official sender; no server requests made');
})().catch(e=>{console.error(e);process.exitCode=1});
