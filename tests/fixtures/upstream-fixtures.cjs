const target = process.env.WUWA_TEST_TARGET || require('../../package.json').releaseVersion;
const v105 = target.startsWith('1.0.5.');
const v104 = v105 || target.startsWith('1.0.4.');
const assets = new Map(v105 ? [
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
    .replace('dist/upstream-1.0.3', v105 ? 'dist/upstream-1.0.5' : 'dist/upstream-1.0.4')
    .replace(/[^/]+$/, name => assets.get(name) ?? name);
}
module.exports = { fixturePath, target, v104, v105 };
