// Offline launcher smoke test. No desktop pet, real account, or input capture.
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const net = require('node:net');
const {spawn} = require('node:child_process');
const {setTimeout: delay} = require('node:timers/promises');
const version = require('../package.json').releaseVersion;
const out = path.resolve(process.argv[2] || 'dist/out');
async function probe(suffix) {
  const server = net.createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  const profile = fs.mkdtempSync(path.join(out, 'probe-'));
  const exe = path.join(out, 'Wuwatappo_Helper-' + version + suffix + '.exe');
  const child = spawn(exe, ['--probe','--probe-profile',profile,'--probe-port',String(port)], {windowsHide:true,stdio:'inherit'});
  const call = (route, method='GET', origin='http://tauri.localhost') =>
    fetch('http://127.0.0.1:' + port + route, {method,headers:{Origin:origin,'X-Wuwa-Action':'1'},signal:AbortSignal.timeout(3000)});
  const poll = '/region/auth/result/' + '0'.repeat(32);
  try {
    let response;
    for (let i=0;i<100 && child.exitCode===null;i++) {
      try {response=await call(poll);break} catch {await delay(150)}
    }
    assert(response,'Host did not respond '+suffix+' '+child.exitCode);
    assert.equal(response.status,200);
    assert.equal((await call(poll,'GET','https://example.invalid')).status,403);
    if (suffix) {
      assert.equal((await response.json()).status,'closed');
      for(const route of ['/region/switch/cn','/region/language','/theme-packs','/ui.js']) {
        assert.equal((await call(route)).status,404,route);
      }
      assert(!fs.existsSync(path.join(profile,'region.txt')));
    } else {
      for(const locale of ['zh','tw','kr','jp','en','ko','zh-TW']) {
        assert.equal((await (await call('/region/language/'+locale,'POST')).json()).accepted,true);
        const expected=({'ko':'kr','zh-TW':'tw'})[locale]||locale;
        assert.equal((await (await call('/region/language')).json()).locale,expected);
      }
      assert.equal((await (await call('/region/language/bad','POST')).json()).accepted,false);
      assert.equal((await (await call('/region/language')).json()).locale,'tw');
      assert((await (await call('/ui.js')).text()).includes('function writeText'));
    }
    console.log('PASS',suffix||'Full','offline probe');
  } finally {
    if(child.exitCode===null)child.kill();
  }
}
(async()=>{await probe('-Lite-Global');await probe('')})().catch(e=>{console.error(e);process.exitCode=1});
