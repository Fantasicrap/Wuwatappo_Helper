'use strict';

(() => {
  let roverHome;
  const REPO = 'Fantasicrap/Wuwatappo_Helper';
  const REPO_URL = 'https://github.com/' + REPO;
  const RELEASE_API = 'https://api.github.com/repos/' + REPO + '/releases/latest';
  const DOWNLOAD_PREFIX = REPO_URL + '/releases/download/';
  const PROXY_PREFIX = 'https://gh-proxy.com/';

  const STORAGE_THEME = 'wt-site-theme';
  const STORAGE_LANG = 'wt-site-lang';
  const STORAGE_MIRROR = 'wt-site-mirror';
  const CACHE_RELEASE = 'wt-site-latest-release-v4';
  const CACHE_TTL_MS = 10 * 60 * 1000;

  const VALID_THEMES = ['default', 'aemeath', 'denia', 'phrolova'];
  const VALID_LANGS = ['zh', 'tw', 'ko', 'ja', 'en'];
  const VALID_LAYERS = ['host', 'bridge', 'inject', 'update'];
  const VALID_MIRRORS = ['gh-proxy', 'github'];

  const FALLBACK_RELEASE = {
    tag: 'v1.0.6.6',
    version: '1.0.6.6',
    live: false,
    assets: {
      full: { name: 'Wuwatappo_Helper-1.0.6.6.exe', size: 69922304 },
      setup: { name: 'Wuwatappo_Helper-1.0.6.6-Setup.exe', size: 71414331 },
      portable: { name: 'Wuwatappo_Helper-1.0.6.6-Portable.zip', size: 69480685 },
      lite: { name: 'Wuwatappo_Helper-1.0.6.6-Lite.exe', size: 67334656 },
      globalLite: { name: 'Wuwatappo_Helper-1.0.6.6-Lite-Global.exe', size: 67604480 },
      aemeath: { name: 'aemeath.wttheme', size: 17995154 },
      denia: { name: 'denia.wttheme', size: 10678 },
      phrolova: { name: 'phrolova.wttheme', size: 10666 },
      checksums: { name: 'SHA256SUMS.txt', size: 986 }
    }
  };

  const state = {
    theme: 'default',
    lang: 'zh',
    layer: 'host',
    mirror: 'gh-proxy',
    counter: 24860,
    release: FALLBACK_RELEASE,
    toastTimer: 0
  };

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  function getStore(kind) {
    try { return kind === 'session' ? window.sessionStorage : window.localStorage; } catch { return null; }
  }

  function readStorage(kind, key) {
    try {
      const store = getStore(kind);
      return store ? store.getItem(key) : null;
    } catch { return null; }
  }

  function writeStorage(kind, key, val) {
    try {
      const store = getStore(kind);
      if (store) store.setItem(key, val);
    } catch { /* ignore storage quota/privacy blocks */ }
  }

  function dict(lang = state.lang) {
    const all = window.SITE_I18N || {};
    return all[lang] || all.zh || {};
  }

  function lookup(path, lang = state.lang) {
    const parts = path.split('.');
    let node = dict(lang);
    for (const part of parts) {
      if (node == null || typeof node !== 'object' || !(part in node)) return null;
      node = node[part];
    }
    return node;
  }

  function formatSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '—';
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function formatCount(n) {
    return Number(n).toLocaleString('en-US');
  }

  function showToast(message) {
    const el = document.getElementById('site-toast');
    if (!el || !message) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  /* --------------------------------------------------------------------------
     Ambient Sparks
     -------------------------------------------------------------------------- */
  function renderAmbientSparks() {
    const host = document.getElementById('ambient-sparks');
    if (!host) return;
    host.textContent = '';
    if (reducedMotion && reducedMotion.matches) return;
    const positions = [
      [12, 18, 0.2, 7.5],
      [28, 62, 1.4, 8.2],
      [48, 22, 2.7, 6.8],
      [74, 15, 0.9, 7.9],
      [86, 46, 3.1, 8.8],
      [62, 78, 1.8, 7.2],
      [18, 84, 2.2, 8.4],
      [91, 82, 0.5, 6.9]
    ];
    const frag = document.createDocumentFragment();
    for (const [left, top, delay, dur] of positions) {
      const s = document.createElement('span');
      s.className = 'floating-spark';
      s.style.left = left + '%';
      s.style.top = top + '%';
      s.style.animationDelay = delay + 's';
      s.style.animationDuration = dur + 's';
      frag.appendChild(s);
    }
    host.appendChild(frag);
  }

  /* --------------------------------------------------------------------------
     Theme Switcher (4 Real Helper Themes)
     -------------------------------------------------------------------------- */
  function syncThemeText() {
    const label = document.getElementById('mockup-theme-label');
    const discovery = document.getElementById('demo-discovery-text');
    const themeInfo = lookup('themes.' + state.theme);
    if (label && themeInfo && themeInfo.name) label.textContent = themeInfo.name;
    if (discovery && themeInfo && themeInfo.discovery) discovery.textContent = themeInfo.discovery;

    document.querySelectorAll('.swatch-btn[data-set-theme]').forEach((btn) => {
      const id = btn.dataset.setTheme;
      const name = lookup('themes.' + id + '.name');
      if (name) {
        btn.title = name;
        btn.setAttribute('aria-label', name);
      }
    });
  }

  function applyTheme(next, announce = false) {
    const chosen = VALID_THEMES.includes(next) ? next : 'default';
    state.theme = chosen;
    document.documentElement.dataset.theme = chosen;
    writeStorage('local', STORAGE_THEME, chosen);

    document.querySelectorAll('.swatch-btn[data-set-theme]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setTheme === chosen));
    });
    document.querySelectorAll('.theme-card[data-set-theme]').forEach((card) => {
      const active = card.dataset.setTheme === chosen;
      card.classList.toggle('active', active);
      card.setAttribute('aria-checked', String(active));
    });

    syncThemeText();
    roverHome?.changeTheme();

    if (announce) {
      const tpl = lookup('toast.themeSwitched') || 'Theme: {name}';
      const themeName = lookup('themes.' + chosen + '.name') || chosen;
      showToast(tpl.replace('{name}', themeName));
    }
  }

  /* --------------------------------------------------------------------------
     Architecture Interactive Layer Panel
     -------------------------------------------------------------------------- */
  function renderArchLayer(layerId) {
    const id = VALID_LAYERS.includes(layerId) ? layerId : 'host';
    state.layer = id;

    document.querySelectorAll('.arch-node[data-arch-layer]').forEach((node) => {
      const active = node.dataset.archLayer === id;
      node.classList.toggle('active', active);
      node.setAttribute('aria-selected', String(active));
    });

    const data = lookup('arch.layers.' + id);
    if (!data) return;

    const badge = document.getElementById('arch-detail-badge');
    const title = document.getElementById('arch-detail-title');
    const desc = document.getElementById('arch-detail-desc');
    const bullets = document.getElementById('arch-detail-bullets');
    const files = document.getElementById('arch-detail-files');

    if (badge) badge.textContent = data.badge || '';
    if (title) title.textContent = data.title || '';
    if (desc) desc.textContent = data.desc || '';

    if (bullets) {
      bullets.textContent = '';
      const frag = document.createDocumentFragment();
      for (const line of data.bullets || []) {
        const li = document.createElement('li');
        li.textContent = line;
        frag.appendChild(li);
      }
      bullets.appendChild(frag);
    }

    if (files) {
      files.textContent = '';
      const frag = document.createDocumentFragment();
      for (const relPath of data.files || []) {
        const a = document.createElement('a');
        a.className = 'arch-file-chip';
        a.href = REPO_URL + '/blob/main/' + encodeURI(relPath);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = relPath + ' ↗';
        frag.appendChild(a);
      }
      files.appendChild(frag);
    }
  }

  /* --------------------------------------------------------------------------
     Language preferences and localized content
     -------------------------------------------------------------------------- */
  function languageCode(value) {
    const code = (value || '').trim().toLowerCase().replace(/_/g, '-');
    if (/^zh-(hant|tw|hk|mo)(-|$)/.test(code)) return 'tw';
    const primary = code.split('-')[0];
    if (primary === 'kr') return 'ko';
    if (primary === 'jp') return 'ja';
    return VALID_LANGS.includes(primary) ? primary : null;
  }

  function detectInitialLang() {
    const saved = languageCode(readStorage('local', STORAGE_LANG));
    if (saved) return saved;
    const param = languageCode(new URLSearchParams(window.location.search).get('lang'));
    return param || languageCode(navigator.language) || 'zh';
  }

  function applyLang(next) {
    const chosen = languageCode(next) || 'zh';
    state.lang = chosen;
    writeStorage('local', STORAGE_LANG, chosen);

    const meta = lookup('meta', chosen);
    if (meta && meta.htmlLang) document.documentElement.lang = meta.htmlLang;
    if (meta && meta.title) document.title = meta.title;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = lookup(key, chosen);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('.lang-btn[data-set-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === chosen));
    });

    const guide = chosen === 'tw' ? 'i18n/README.zh-TW.md'
      : chosen === 'ko' ? 'i18n/README.ko.md' : 'README.md';
    document.querySelectorAll('#rover-guide, [data-i18n="comm.ghDocs"]').forEach(link => {
      link.href = REPO_URL + '/blob/main/docs/' + guide;
    });

    syncThemeText();
    roverHome?.paint();
    renderArchLayer(state.layer);
    renderReleaseUI();
  }

  /* --------------------------------------------------------------------------
     Hero Interactive Desktop-Pet Playground
     -------------------------------------------------------------------------- */
  function updateCounterDisplay() {
    const el = document.getElementById('demo-counter');
    if (el) el.textContent = formatCount(state.counter);
    roverHome?.count(formatCount(state.counter));
  }

  function spawnKeyBubble(keyLabel) {
    const stage = document.getElementById('demo-bubble-stage');
    if (!stage) return;
    const hint = stage.querySelector('.bubble-hint');
    if (hint) hint.hidden = true;

    const existing = stage.querySelectorAll('.live-bubble');
    if (existing.length >= 3) existing[0].remove();

    const prefix = lookup('themes.' + state.theme + '.bubblePrefix') || 'Key';
    const bubble = document.createElement('span');
    bubble.className = 'live-bubble';
    bubble.textContent = prefix + ' · ' + keyLabel;
    stage.appendChild(bubble);

    window.setTimeout(() => {
      bubble.remove();
      if (!stage.querySelector('.live-bubble') && hint) hint.hidden = false;
    }, 860);
  }

  function triggerDemoKey(keyLabel, btnEl) {
    state.counter += 1;
    updateCounterDisplay();
    spawnKeyBubble(keyLabel);

    const target = btnEl || document.querySelector('.demo-key[data-key="' + keyLabel + '"]');
    if (target) {
      target.classList.add('is-pressed');
      window.setTimeout(() => target.classList.remove('is-pressed'), 150);
    }
  }

  /* --------------------------------------------------------------------------
     Feature Category Filter
     -------------------------------------------------------------------------- */
  function applyFeatureFilter(category) {
    document.querySelectorAll('.filter-btn[data-filter]').forEach((btn) => {
      const active = btn.dataset.filter === category;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    document.querySelectorAll('#features-grid .bento-card').forEach((card) => {
      const show = category === 'all' || card.dataset.category === category;
      card.classList.toggle('is-hidden', !show);
    });
  }

  /* --------------------------------------------------------------------------
     Smart Download Hub & GitHub Latest Release Sync
     -------------------------------------------------------------------------- */
  function buildDownloadUrl(tag, assetName) {
    const direct = DOWNLOAD_PREFIX + encodeURIComponent(tag) + '/' + encodeURIComponent(assetName);
    return state.mirror === 'gh-proxy' ? PROXY_PREFIX + direct : direct;
  }

  function assetUrl(asset, defaultTag) {
    const useTag = (asset && asset.tag) || defaultTag;
    return buildDownloadUrl(useTag, asset.name);
  }

  function renderReleaseUI() {
    const rel = state.release || FALLBACK_RELEASE;
    const tag = rel.tag;

    const navVer = document.getElementById('nav-version');
    const heroVer = document.getElementById('hero-version');
    const dlVer = document.getElementById('dl-version-tag');
    const syncStatus = document.getElementById('dl-sync-status');
    const shaLink = document.getElementById('dl-sha-link');

    if (navVer) navVer.textContent = tag;
    if (heroVer) heroVer.textContent = tag;
    if (dlVer) dlVer.textContent = tag;
    if (syncStatus) {
      syncStatus.textContent = lookup(rel.live ? 'dl.syncLive' : 'dl.syncStatic') || '';
    }
    if (shaLink) {
      const shaTag = (rel.assets.checksums && rel.assets.checksums.tag) || tag;
      shaLink.href = DOWNLOAD_PREFIX + encodeURIComponent(shaTag) + '/' + encodeURIComponent(rel.assets.checksums.name);
    }

    const slots = [
      ['full', 'dl-full-name', 'dl-full-size', 'dl-full-link'],
      ['setup', 'dl-setup-name', 'dl-setup-size', 'dl-setup-link'],
      ['portable', 'dl-portable-name', 'dl-portable-size', 'dl-portable-link'],
      ['lite', 'dl-lite-name', 'dl-lite-size', 'dl-lite-link'],
      ['globalLite', 'dl-global-name', 'dl-global-size', 'dl-global-link']
    ];
    for (const [key, nameId, sizeId, linkId] of slots) {
      const asset = rel.assets[key];
      if (!asset) continue;
      const nameEl = document.getElementById(nameId);
      const sizeEl = document.getElementById(sizeId);
      const linkEl = document.getElementById(linkId);
      if (nameEl) nameEl.textContent = asset.name;
      if (sizeEl) sizeEl.textContent = formatSize(asset.size);
      if (linkEl) linkEl.href = assetUrl(asset, tag);
      if (key === 'full') document.getElementById('rover-download').href = assetUrl(asset, tag);
    }

    const hasGlobalLite = Boolean(rel.assets.globalLite);
    const globalLink = document.getElementById('dl-global-link');
    document.getElementById('dl-global-pending').hidden = hasGlobalLite;
    document.getElementById('dl-global-meta').hidden = !hasGlobalLite;
    globalLink.hidden = !hasGlobalLite;
    if (!hasGlobalLite) globalLink.removeAttribute('href');

    for (const packKey of ['aemeath', 'denia', 'phrolova']) {
      const pack = rel.assets[packKey];
      const linkEl = document.getElementById('dl-pack-' + packKey);
      if (pack && linkEl) {
        linkEl.href = assetUrl(pack, tag);
      }
    }
  }

  function applyMirror(next, announce = false) {
    const chosen = VALID_MIRRORS.includes(next) ? next : 'gh-proxy';
    state.mirror = chosen;
    writeStorage('local', STORAGE_MIRROR, chosen);

    document.querySelectorAll('.mirror-btn[data-mirror]').forEach((btn) => {
      const active = btn.dataset.mirror === chosen;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    renderReleaseUI();

    if (announce) {
      showToast(lookup(chosen === 'gh-proxy' ? 'toast.mirrorProxy' : 'toast.mirrorGithub'));
    }
  }

  function parseGitHubRelease(payload) {
    if (!payload || typeof payload !== 'object') return null;
    const tag = typeof payload.tag_name === 'string' ? payload.tag_name.trim() : '';
    if (!/^v\d+\.\d+\.\d+\.\d+$/.test(tag)) return null;
    if (payload.draft || payload.prerelease) return null;
    const version = tag.slice(1);
    const parts = version.split('.').map(Number);
    const floor = FALLBACK_RELEASE.version.split('.').map(Number);
    const diff = parts.findIndex((part, i) => part !== floor[i]);
    if (diff >= 0 && parts[diff] < floor[diff]) return null;
    const list = Array.isArray(payload.assets) ? payload.assets : [];

    const required = {
      full: 'Wuwatappo_Helper-' + version + '.exe',
      setup: 'Wuwatappo_Helper-' + version + '-Setup.exe',
      portable: 'Wuwatappo_Helper-' + version + '-Portable.zip',
      lite: 'Wuwatappo_Helper-' + version + '-Lite.exe',
      checksums: 'SHA256SUMS.txt'
    };
    const optionalPacks = {
      aemeath: 'aemeath.wttheme',
      denia: 'denia.wttheme',
      phrolova: 'phrolova.wttheme'
    };

    const byName = new Map();
    for (const item of list) {
      if (!item || typeof item.name !== 'string' || typeof item.browser_download_url !== 'string') continue;
      if (item.browser_download_url !== DOWNLOAD_PREFIX + tag + '/' + item.name) continue;
      if ((item.state && item.state !== 'uploaded') || !Number.isSafeInteger(item.size) || item.size <= 0) continue;
      byName.set(item.name, item);
    }

    // Require all primary packages & checksums to exist on the new release; otherwise retain verified fallback
    const assets = {};
    for (const [slot, fileName] of Object.entries(required)) {
      const found = byName.get(fileName);
      if (!found) return null;
      assets[slot] = { name: found.name, size: Number(found.size) || 0, tag };
    }

    // Global Lite is optional. Never synthesize a link to a missing or older build.
    const globalLite = byName.get('Wuwatappo_Helper-' + version + '-Lite-Global.exe');
    if (globalLite) assets.globalLite = { name: globalLite.name, size: globalLite.size, tag };
    else if (tag === FALLBACK_RELEASE.tag) return null;

    // Theme packs are cross-version compatible; if omitted on a minor release, link to verified fallback tag
    for (const [slot, fileName] of Object.entries(optionalPacks)) {
      const found = byName.get(fileName);
      assets[slot] = found
        ? { name: found.name, size: Number(found.size) || 0, tag }
        : { name: FALLBACK_RELEASE.assets[slot].name, size: FALLBACK_RELEASE.assets[slot].size, tag: FALLBACK_RELEASE.tag };
    }

    return { tag, version, live: true, assets };
  }

  async function syncLatestRelease() {
    try {
      const rawCache = readStorage('session', CACHE_RELEASE);
      if (rawCache) {
        const cached = JSON.parse(rawCache);
        const age = Date.now() - cached.ts;
        const release = age >= 0 && age < CACHE_TTL_MS && parseGitHubRelease(cached.payload);
        if (release) {
          state.release = release;
          renderReleaseUI();
          return;
        }
      }
    } catch { /* ignore broken cache */ }

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeoutId = controller ? window.setTimeout(() => controller.abort(), 4000) : 0;

    try {
      const res = await fetch(RELEASE_API, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) return;
      const payload = await res.json();
      const parsed = parseGitHubRelease(payload);
      if (!parsed) return;
      state.release = parsed;
      const assets = Object.values(parsed.assets).filter(asset => asset.tag === parsed.tag)
        .map(({name, size}) => ({name, size, browser_download_url: DOWNLOAD_PREFIX + parsed.tag + '/' + name}));
      writeStorage('session', CACHE_RELEASE, JSON.stringify({
        ts: Date.now(), payload: {tag_name: parsed.tag, assets}
      }));
      renderReleaseUI();
    } catch {
      /* Offline or API rate-limited: silently retain static v1.0.6.6 manifest */
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  /* --------------------------------------------------------------------------
     QQ Group Copy Helper (1130030892)
     -------------------------------------------------------------------------- */
  async function copyQQGroup(qqNumber) {
    const value = String(qqNumber || '1130030892').trim();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        showToast(lookup('toast.qqCopied'));
        return;
      }
    } catch { /* fall through to textarea fallback */ }

    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    showToast(lookup(ok ? 'toast.qqCopied' : 'toast.qqFallback'));
  }

  /* --------------------------------------------------------------------------
     Navigation Scroll-Spy
     -------------------------------------------------------------------------- */
  function initScrollSpy() {
    if (typeof IntersectionObserver !== 'function') return;
    const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
    const sections = navLinks
      .map((a) => ({ link: a, el: document.querySelector(a.getAttribute('href')) }))
      .filter((item) => item.el);
    if (!sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = '#' + entry.target.id;
        for (const item of sections) {
          item.link.classList.toggle('is-active', item.link.getAttribute('href') === id);
        }
      }
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 });

    for (const item of sections) observer.observe(item.el);
  }

  /* --------------------------------------------------------------------------
     Event Wiring & Boot
     -------------------------------------------------------------------------- */
  function bindEvents() {
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest('a')) return;
        applyTheme(btn.dataset.setTheme, true);
      });
      if (btn.tagName !== 'BUTTON') {
        btn.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            applyTheme(btn.dataset.setTheme, true);
          }
        });
      }
    });

    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => applyLang(btn.dataset.setLang));
    });

    document.querySelectorAll('.arch-node[data-arch-layer]').forEach((node) => {
      node.addEventListener('click', () => renderArchLayer(node.dataset.archLayer));
    });

    document.querySelectorAll('.filter-btn[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => applyFeatureFilter(btn.dataset.filter));
    });

    document.querySelectorAll('.mirror-btn[data-mirror]').forEach((btn) => {
      btn.addEventListener('click', () => applyMirror(btn.dataset.mirror, true));
    });

    document.querySelectorAll('.copy-qq-btn').forEach((btn) => {
      btn.addEventListener('click', () => copyQQGroup(btn.dataset.qq));
    });

    const boostBtn = document.getElementById('demo-boost-btn');
    if (boostBtn) {
      boostBtn.addEventListener('click', () => {
        state.counter += 10000;
        updateCounterDisplay();
        spawnKeyBubble('+10000');
        showToast(lookup('toast.boosted'));
      });
    }

    document.querySelectorAll('.demo-key[data-key]').forEach((keyBtn) => {
      keyBtn.addEventListener('click', () => triggerDemoKey(keyBtn.dataset.key, keyBtn));
    });

    document.querySelectorAll('.mockup-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.mockup-tab').forEach((t) => t.classList.toggle('active', t === tab));
      });
    });

    const physicalKeyMap = {
      KeyQ: 'Q', KeyW: 'W', KeyE: 'E', KeyR: 'R',
      KeyA: 'A', KeyS: 'S', KeyD: 'D', KeyF: 'F',
      Space: 'Space'
    };
    window.addEventListener('keydown', (ev) => {
      if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
      const target = ev.target;
      const tag = target && target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (target && target.isContentEditable)) return;
      const mapped = physicalKeyMap[ev.code];
      if (!mapped) return;
      if (ev.code === 'Space') {
        // Let focused buttons/links use native activation once; outside them preserve normal page scroll unless focus is inside the demo widget
        if (tag === 'BUTTON' || tag === 'A') return;
        if (!target || !target.closest || !target.closest('.mockup-window')) return;
        ev.preventDefault();
      }
      triggerDemoKey(mapped);
    });
  }

  function init() {
    const savedTheme = readStorage('local', STORAGE_THEME);
    const savedMirror = readStorage('local', STORAGE_MIRROR);
    const initialLang = detectInitialLang();

    state.theme = VALID_THEMES.includes(savedTheme) ? savedTheme : 'default';
    state.mirror = VALID_MIRRORS.includes(savedMirror) ? savedMirror : 'gh-proxy';

    renderAmbientSparks();
    bindEvents();
    applyTheme(state.theme, false);
    applyMirror(state.mirror, false);
    roverHome = mountRover({applyTheme, readStorage, writeStorage, state, lookup});
    applyLang(initialLang);
    updateCounterDisplay();
    initScrollSpy();
    syncLatestRelease();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
