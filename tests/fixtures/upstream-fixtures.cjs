const target = process.env.WUWA_TEST_TARGET || require('../../package.json').releaseVersion;
const v107 = target.startsWith('1.0.7.');
const v106 = v107 || target.startsWith('1.0.6.');
const v105 = v106 || target.startsWith('1.0.5.');
const v104 = v105 || target.startsWith('1.0.4.');
const assets = new Map(v107 ? [
  ['index-pp8VWaUF.js', 'index-D6nMp6kH.js'],
  ['index-CuzHFfJW.js', 'index-BgjmWemv.js'],
  ['index-CiT_jZa7.js', 'index-Bf6bMMDu.js'],
  ['switchDisplayMonitor-B50jXMGD.js', 'switchDisplayMonitor-Dqw3HSV8.js'],
  ['index-BEWn23m-.js', 'index-BxWT9Jjh.js'],
  ['index-C3fG-hsi.css', 'index-CbmlPvlT.css'],
  ['index-CaMAtNXT.css', 'index-CMjnZ4Wr.css']
] : v106 ? [
  ['index-pp8VWaUF.js', 'index-BIjyJvO4.js'],
  ['index-CuzHFfJW.js', 'index-xsA2MGQ8.js'],
  ['index-CiT_jZa7.js', 'index-BCb7EsMS.js'],
  ['switchDisplayMonitor-B50jXMGD.js', 'switchDisplayMonitor-BrGq9p38.js'],
  ['index-BEWn23m-.js', 'index-D3U9U4xf.js'],
  ['index-C3fG-hsi.css', 'index-DgN7tvXV.css']
] : v105 ? [
  ['index-pp8VWaUF.js', 'index-BGIVWra7.js'],
  ['index-CuzHFfJW.js', 'index-BelNnexT.js'],
  ['index-CiT_jZa7.js', 'index-Gk2CevxF.js'],
  ['switchDisplayMonitor-B50jXMGD.js', 'switchDisplayMonitor-CKvd7TTl.js'],
  ['index-BEWn23m-.js', 'index-DerGl5Jb.js'],
  ['index-C3fG-hsi.css', 'index-DMZxgGaC.css']
] : [
  ['index-pp8VWaUF.js', 'index-BFg5ADH5.js'],
  ['index-CuzHFfJW.js', 'index-CM6qA69G.js'],
  ['index-CiT_jZa7.js', 'index-BIzzuO5B.js'],
  ['switchDisplayMonitor-B50jXMGD.js', 'switchDisplayMonitor-Dqub4lRn.js'],
  ['index-BEWn23m-.js', 'index-inPQAlmI.js'],
  ['index-C3fG-hsi.css', 'index-BbF1ZWW_.css']
]);
function fixturePath(filename) {
  if (!v104) return filename;
  const file = filename.replace(/\\/g, '/');
  if (!/dist\/(?:migration-1\.0\.3\.4|upstream-1\.0\.3)(?:\/|$)/.test(file)) return filename;
  return file.replace('dist/migration-1.0.3.4', 'dist/migration-' + target)
    .replace('dist/upstream-1.0.3', 'dist/upstream-' + target.split('.').slice(0, 3).join('.'))
    .replace(/[^/]+$/, name => assets.get(name) ?? name);
}
module.exports = { fixturePath, target, v104, v105, v106, v107 };
