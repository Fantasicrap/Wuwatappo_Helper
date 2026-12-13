// Exercise the live controller UI and locale observer without hardware or an upstream fixture.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const read = file => fs.readFileSync(path.join(__dirname, '../patches', file), 'utf8');
const locale = read('i18n/helper-locale.js')
  .replace('__WT_LOCALE_ENDPOINT__', 'null')
  .replace(/__WT_LOCALE_MESSAGES(?:_(TW|JP|KR))?__/g, (_, id = 'EN') =>
    JSON.stringify(read('i18n/helper-' + id.toLowerCase() + '.txt')));
const pad = ['input/controller-core.js', 'input/controller-ui.js']
  .map(file => read(file).replace(/^export /gm, '')).join('\n');

(async () => {
  const browser = await chromium.launch({headless: true, channel: 'msedge'});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setContent('<main></main>');
    await page.addScriptTag({content: locale + '\n' + pad});
    const result = await page.evaluate(async () => {
      const root = document.querySelector('main');
      const setLanguage = __wtLocale.install(document, 'kr');
      let seq = 0, devices = [], visible = true, mutations = 0;
      const fetcher = async () => ({ok: true, json: async () => ({
        protocol: 1, seq: ++seq, frames: [{seq, ms: seq * 40, devices}]
      })});
      const ui = mount(root, {fetcher, visible: () => visible});
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const tick = async () => { ui.syncActivity(); await wait(0); };
      const observer = new MutationObserver(rows => { mutations += rows.length; });
      async function idle() {
        mutations = 0;
        const start = seq;
        observer.observe(root, {subtree: true, childList: true, characterData: true, attributes: true});
        await wait(350);
        observer.disconnect();
        return {polls: seq - start, mutations};
      }
      await wait(50);
      const empty = await idle();
      const device = {id: 'one', key: 'one', generation: 1, name: 'First', layout: 'xbox',
        mapping: 'sdl', vendor: 1, product: 2, buttons: [], axes: [0, 0, 0, 0, 0, 0]};
      devices = [device];
      await tick();
      const connected = await idle();
      const button = root.querySelector('.wt-pad-actions button');
      const korean = button.textContent;
      setLanguage('zh');
      const chinese = button.textContent;
      setLanguage('tw');
      const traditional = button.textContent;
      ui.toggle();
      device.buttons[0] = true;
      device.axes[4] = 1;
      await tick();
      const pressed = root.querySelector('.wt-pad-face-0').classList.contains('wt-key-on');
      const trigger = root.querySelector('.wt-pad-trigger i').style.width;
      device.buttons[0] = false;
      await tick();
      await wait(120);
      const released = !root.querySelector('.wt-pad-face-0').classList.contains('wt-key-on');
      devices = [];
      await tick();
      const stopped = !ui.recording && !!root.querySelector('.wt-pad-exports a');
      const reset = root.querySelector('.wt-pad-trigger i').style.width;
      devices = [{...device, name: 'Second', generation: 2, layout: 'ps'}];
      await tick();
      const reconnected = root.querySelector('.wt-pad-device button').textContent;
      visible = false;
      await tick();
      const last = seq;
      await wait(120);
      ui.dispose();
      return {empty, connected, korean, chinese, traditional, pressed, trigger, released,
        stopped, reset, reconnected, hidden: seq === last};
    });
    assert.deepEqual(errors, []);
    for (const state of [result.empty, result.connected]) {
      assert(state.polls >= 2, 'Polling should continue while visible');
      assert.equal(state.mutations, 0, 'Idle polls must not rewrite the DOM');
    }
    assert.match(result.korean, /[가-힣]/);
    assert.equal(result.chinese, '开始录制');
    assert.match(result.traditional, /錄/);
    assert(result.pressed && result.released && result.stopped && result.hidden);
    assert.equal(result.trigger, '100%');
    assert.equal(result.reset, '0%');
    assert.equal(result.reconnected, 'Second');
    console.log('Controller UI idle mutation checks passed.', result);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
