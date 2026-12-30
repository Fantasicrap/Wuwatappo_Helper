'use strict';

// The bridge and the catalog live in different WebViews. Keep using the
// official CDN, revision propagation, single-flight lock and retry timers.
module.exports = function catalogRefresh(panel, common, once) {
  common = once(common, 'appearanceCatalogRevision.value=o,loadedAssetsHost=t',
    'if(o>0&&o!==appearanceCatalogRevision.value)loadRemoteDictionary(void 0,{force:true}).catch(()=>{});appearanceCatalogRevision.value=o,loadedAssetsHost=t');
  // An empty response should not replace a working catalog.
  common = once(common, 'if(i&&JSON.stringify([...a.atlases])',
    'if(!a.assets.size||!a.atlases.size)return !1;if(i&&JSON.stringify([...a.atlases])');

  // The inventory can receive a skin before the user opens the Atlas tab.
  // Reuse the official missing-thumbnail retry (60 s), including on Lite.
  panel = once(panel, 'return __wu105_130050.value.some(__wu107_203887=>!__wu107_1502(__wu107_203864,__wu107_203887))',
    'return [__wu105_130050.value,C.value].some(rows=>Array.isArray(rows)&&rows.some(row=>!__wu107_1502(__wu107_203864,row)))');
  const commit = panel.includes('C.value=__wtItems;I.value=!1') ?
    'C.value=__wtItems;I.value=!1' : 'C.value=Gm(__wu107_134023);I.value=!1';
  panel = once(panel, commit, commit + ';__wu107_203915()');
  // A publisher can replace the JSON contents without changing its URL.
  panel = once(panel, '__wu107_204123(__wu107_203861(L.value))', '__wu107_204123(!0)');
  // After a real change reload the catalog rows without touching the user's
  // equipment or bag. Leave a concurrent normal Atlas request in charge.
  panel = once(panel, 'function be(){return Q||', 'function be(keep=false){return Q||');
  panel = once(panel, 'if(__wu104_128460.value="failed",Qa(e))return;',
    'if(keep&&__wu105_130050.value.length)return;if(__wu104_128460.value="failed",Qa(e))return;');
  panel = once(panel, 'await qo({cdnHost:__wu107_204138}),it()',
    'await qo({cdnHost:__wu107_204138}),!Q&&!__wu107_710()&&await be(true),it()');
  return { panel, common };
};
