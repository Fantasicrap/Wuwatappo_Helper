'use strict';
// Exercise the shipped catalog logic against synthetic future assets only.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const zlib = require('node:zlib');
const {target} = require('./fixtures/upstream-fixtures.cjs');
const host = 'https://catalog.test';
const row = {asset_id: 800001, asset_type: 'character_skin', asset_name: 'future.png'};
function skin(file) {
  return {url:file+'.png', head1:{url:file+'-head.png'}, body1:{url:file+'-body.png'}};
}
function catalog(extra) {
  const payload = {character_skin:{1:skin('existing')},character_skin_atlas:{2:{height_light_id:1,url:'old.png'}}};
  if(extra){
    payload.character_skin[row.asset_id] = skin(extra);
    payload.character_skin_atlas[900001] = {height_light_id:row.asset_id,url:extra+'-thumb.png'};
  }
  return payload;
}
function moduleSource(dir){
  const checkpoint=JSON.parse(fs.readFileSync(dir+'/checkpoint.json'));
  const meta=checkpoint.resources.find(r=>r.asset.endsWith('index-BgjmWemv.js'));
  const file=fs.openSync(dir+'/payload.exe','r'), bytes=Buffer.alloc(meta.compressed);
  try{assert.equal(fs.readSync(file,bytes,0,bytes.length,meta.offset),bytes.length)}
  finally{fs.closeSync(file)}
  return zlib.brotliDecompressSync(bytes).toString();
}
function setup(source,state){
  const cut=(from,to)=>{
    const a=source.indexOf(from),b=source.indexOf(to,a);
    assert(a>=0&&b>a,from);
    return source.slice(a,b);
  };
  const ctx=vm.createContext({
    URL,AbortController,setTimeout,clearTimeout,shallowRef:value=>({value}),
    LOCAL_ROLE_ASSETS_HOST:'__local_role_assets__',
    logDiagnostic(){},diagnosticErrorCode:()=>0,
    loadRemoteDictionary:async(_,opts)=>{assert.equal(opts.force,true);state.names++},
    idbGetAppearanceAssetCache:async()=>state.cache,
    idbPutAppearanceAssetCache:async record=>{state.cache=record},
    fetchDiagnosticJson:async(_,file,url)=>{
      if(state.down)throw Error('offline');
      if(file==='appearance_asset_host.json'){
        assert.equal(new URL(url).pathname,'/app/json-host/appearance_asset_host.json');
        return {url:state.url};
      }
      assert.equal(url,state.url);
      return state.payload;
    }
  });
  const body=cut('function isLocalRoleAssetsHost','function appearanceAssetPath')+
    cut('const APPEARANCE_ASSET_HOST_FILE_NAME','let clickInputPaused=');
  return vm.runInContext(body+';({refreshAppearanceAssetCatalog,ensureAppearanceAssetCatalog,resolveBagAppearanceImageUrl,resolveCharacterSkinLayerUrl,resolvePetAssetIdFromAppearanceId,resolveAppearanceAssetFileName,getLoadedAppearanceAssetJsonUrl,getAppearanceAssetById})',ctx);
}
async function run(suffix){
  const dir='dist/migration-'+target+suffix;
  const common=moduleSource(dir),panel=fs.readFileSync(dir+'/index-D6nMp6kH.js','utf8');
  assert(panel.includes('setInterval(()=>{__wu107_204123(!0)},__wu107_132079)'));
  assert(panel.includes('[__wu105_130050.value,C.value].some'));
  assert(panel.includes('await be(true)'));
  const state={names:0,url:host+'/a.json',payload:catalog()};
  const main=setup(common,state);
  assert(await main.refreshAppearanceAssetCatalog(host));
  assert.equal(main.getAppearanceAssetById(row.asset_id),null);
  state.payload=catalog('future');
  assert(await main.refreshAppearanceAssetCatalog(host,true));
  assert.equal(main.resolvePetAssetIdFromAppearanceId(900001),row.asset_id);
  assert.equal(main.resolveAppearanceAssetFileName(900001),'future.png');
  assert.equal(main.resolveBagAppearanceImageUrl(host,row),host+'/future-thumb.png');
  for(const layer of ['head','body'])assert.equal(main.resolveCharacterSkinLayerUrl({assetId:row.asset_id,layer,action:1}),host+'/future-'+layer+'.png');
  assert.equal(await main.refreshAppearanceAssetCatalog(host,true),false);
  assert.equal(state.names,2);
  const good=state.cache;
  state.payload={character_skin:{}};
  assert.equal(await main.refreshAppearanceAssetCatalog(host,true),false);
  assert.equal(state.cache,good);
  state.down=true;
  assert.equal(await main.refreshAppearanceAssetCatalog(host,true),false);
  const settings=setup(common,state);
  const sync=()=>settings.ensureAppearanceAssetCatalog({assetsHost:host,assetsJsonTs:state.cache.assets_json_ts,
    assetsJsonUrl:state.cache.assets_json_url,contentRevision:state.cache.content_revision});
  assert(await sync());
  assert.equal(settings.resolveAppearanceAssetFileName(900001),'future.png');
  state.down=false;
  state.url=host+'/b.json';
  state.payload=catalog('changed');
  assert(await main.refreshAppearanceAssetCatalog(host));
  assert(await sync());
  assert.equal(settings.getLoadedAppearanceAssetJsonUrl(),state.url);
  assert.equal(settings.resolveBagAppearanceImageUrl(host,row),host+'/changed-thumb.png');
  console.log('PASS catalog refresh '+(suffix||'CN')+' (no server requests)');
}
(async()=>{for(const suffix of ['', '-global', '-lite', '-lite-global'])await run(suffix)})().catch(err=>{console.error(err);process.exitCode=1});
