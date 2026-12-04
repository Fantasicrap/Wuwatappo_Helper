'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Exact same module order as scripts/build-controller-host.ps1
const UI_MODULES = [
  'patches/controller-core.js',
  'patches/controller-ui.js',
  'patches/room-history-core.js',
  'patches/room-history-ui.js',
  'patches/monitor-preference.js',
  'patches/settings-backup.js',
  'patches/leaderboard-ui.js',
  'patches/update-ui.js',
  'patches/theme-assets.js',
  'patches/denia-theme.js',
  'patches/phrolova-theme.js',
];

function main() {
  const [, , targetVer, baseExeVer, outputDir] = process.argv;
  if (!targetVer || !baseExeVer || !outputDir) {
    console.error('Usage: node scripts/build-helper-hotui.cjs <target-ver> <base-exe-ver> <output-dir>');
    process.exit(1);
  }

  const root = path.resolve(__dirname, '..');
  const parts = UI_MODULES.map((rel) => fs.readFileSync(path.join(root, rel), 'utf8'));
  const bundle = parts.join('\n');

  if (!bundle.includes('mountHelperUpdate')) {
    throw new Error('Hot-UI bundle missing mountHelperUpdate export');
  }

  // Validate ES module syntax using bundled babelParse when available
  try {
    const { babelParse } = require('playwright/lib/transform/babelBundle');
    babelParse(bundle, 'controller-ui.js', true);
  } catch (err) {
    if (err.code !== 'MODULE_NOT_FOUND') throw err;
  }

  const fileName = `Wuwatappo_Helper-${targetVer}-hotui-for-${baseExeVer}.js`;
  const outPath = path.resolve(outputDir, fileName);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const buf = Buffer.from(bundle, 'utf8');
  fs.writeFileSync(outPath, buf);

  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  console.log(JSON.stringify({
    fileName,
    bytes: buf.length,
    sha256,
    outputPath: outPath,
  }, null, 2));
}

main();
