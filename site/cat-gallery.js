(() => {
  const roles = window.CAT_ROLES;
  const copy = {
    zh: {
      nav: '猫耳图鉴', title: '猫耳小人图鉴', note: '暂未上线，仅供示例',
      intro: '57 位角色的猫耳同人形象，按登场版本排列。目前无法在桌宠中使用。',
      search: '搜索角色名或编号', version: '登场版本', all: '全部版本',
      pose: '造型', poses: ['键帽', '趴趴', '眨眼'], reset: '清空筛选',
      pages: '图鉴分页', empty: '没有找到匹配的角色', unit: '位角色',
      close: '关闭', prev: '上一位', next: '下一位'
    },
    tw: {
      nav: '貓耳圖鑑', title: '貓耳小人圖鑑', note: '暫未上線，僅供示例',
      intro: '57 位角色的貓耳同人造型，依登場版本排列。目前無法在桌寵中使用。',
      search: '搜尋角色名稱或編號', version: '登場版本', all: '全部版本',
      pose: '造型', poses: ['鍵帽', '趴趴', '眨眼'], reset: '清除篩選',
      pages: '圖鑑分頁', empty: '找不到符合條件的角色', unit: '位角色',
      close: '關閉', prev: '上一位', next: '下一位'
    },
    ko: {
      nav: '고양이 귀 도감', title: '고양이 귀 캐릭터 도감', note: '출시 전 · 예시용',
      intro: '캐릭터 57명의 팬아트를 첫 등장 버전 순으로 모았습니다. 현재 데스크톱 펫에는 적용할 수 없습니다.',
      search: '이름 또는 ID 검색', version: '첫 등장 버전', all: '모든 버전',
      pose: '포즈', poses: ['키캡', '엎드리기', '윙크'], reset: '필터 초기화',
      pages: '도감 페이지', empty: '일치하는 캐릭터가 없습니다', unit: '명',
      close: '닫기', prev: '이전 캐릭터', next: '다음 캐릭터'
    },
    ja: {
      nav: '猫耳図鑑', title: '猫耳ミニキャラ図鑑', note: '未実装・サンプルのみ',
      intro: '57人の猫耳ファンアートを初登場順に掲載。現在、デスクトップペットでは使用できません。',
      search: '名前またはIDで検索', version: '初登場バージョン', all: '全バージョン',
      pose: 'ポーズ', poses: ['キーキャップ', '伏せ', 'ウインク'], reset: '絞り込みを解除',
      pages: 'ページ', empty: '該当するキャラがいません', unit: '人',
      close: '閉じる', prev: '前のキャラ', next: '次のキャラ'
    },
    en: {
      nav: 'Cat ears', title: 'Cat-ear gallery', note: 'Preview only · Not released',
      intro: 'Fan art of 57 characters in debut order. These designs are unavailable in the desktop pet.',
      search: 'Search by name or ID', version: 'Debut version', all: 'All versions',
      pose: 'Pose', poses: ['Keycap', 'Peek', 'Wink'], reset: 'Clear filters',
      pages: 'Gallery pages', empty: 'No matching characters', unit: 'characters',
      close: 'Close', prev: 'Previous character', next: 'Next character'
    }
  };
  const $ = selector => document.querySelector(selector);
  const gallery = $('#cat-gallery');
  const grid = $('.cat-grid');
  const search = $('#cat-search');
  const version = $('#cat-version');
  const pages = $('#cat-pages');
  const view = $('#cat-view');
  const poseGroups = gallery.querySelectorAll('.cat-poses');
  const aliases = { 1502: '女漂 女主', 1501: '男漂 男主', 1211: '达尼娅 達尼婭' };
  const pageSize = 12;
  let lang, t, current, matches, page = 0;

  function sprite(id) {
    const frame = document.createElement('span');
    frame.className = 'cat-sprite';
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.src = 'assets/cat-gallery/' + id + '.svg';
    frame.append(img);
    return frame;
  }
  $('.cat-trio').append(...[1210, 1502, 1211].map(sprite));

  function button(label, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.onclick = onClick;
    return btn;
  }
  function setPose(index) {
    gallery.dataset.pose = index;
    poseGroups.forEach(group => Array.from(group.children).forEach((btn, i) => {
      btn.setAttribute('aria-pressed', i === index);
    }));
  }
  function meta(role) {
    return 'V' + role.version + '  ·  #' + role.id;
  }
  function show(index) {
    current = (index + matches.length) % matches.length;
    const role = matches[current];
    view.style.setProperty('--role', role.accent);
    $('#cat-picture').replaceChildren(sprite(role.id));
    $('#cat-name').textContent = role[lang];
    $('#cat-meta').textContent = meta(role);
    $('#cat-prev').disabled = $('#cat-next').disabled = matches.length < 2;
    if (!view.open) view.showModal();
  }
  $('#cat-close').onclick = () => view.close();
  $('#cat-prev').onclick = () => show(current - 1);
  $('#cat-next').onclick = () => show(current + 1);
  view.addEventListener('click', event => {
    if (event.target !== view) return;
    const rect = view.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) view.close();
  });
  view.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  function render() {
    const start = page * pageSize;
    const batch = matches.slice(start, start + pageSize);
    grid.replaceChildren(...batch.map((role, i) => {
      const card = button('', () => show(start + i));
      card.setAttribute('aria-haspopup', 'dialog');
      card.style.setProperty('--role', role.accent);
      const label = document.createElement('strong');
      label.textContent = role[lang];
      const info = document.createElement('small');
      info.textContent = meta(role);
      card.append(sprite(role.id), label, info);
      return card;
    }));
    $('#cat-count').textContent = matches.length
      ? (start + 1) + '–' + (start + batch.length) + ' / ' + matches.length + ' ' + t.unit
      : t.empty;
    $('#cat-reset').hidden = matches.length > 0;
    const count = Math.ceil(matches.length / pageSize);
    pages.hidden = count < 2;
    pages.replaceChildren(...Array.from({length: count}, (_, i) => {
      const btn = button(i + 1, () => {
        page = i;
        render();
        pages.children[i].focus({preventScroll: true});
        if ($('.cat-tools').getBoundingClientRect().top < 80) {
          $('.cat-tools').scrollIntoView({block: 'start'});
        }
      });
      if (page === i) btn.setAttribute('aria-current', 'page');
      return btn;
    }));
  }
  function normalize(text) {
    return text.normalize('NFKC').toLowerCase().replace(/[\s()#·・-]/g, '');
  }
  function filter() {
    const term = normalize(search.value);
    matches = roles.filter(role =>
      (!version.value || version.value === role.version) &&
      [role.zh, role.tw, role.ko, role.en, role.ja, String(role.id), aliases[role.id] || '']
        .some(name => normalize(name).includes(term))
    );
    page = 0;
    render();
  }
  search.oninput = version.onchange = filter;
  $('#cat-reset').onclick = () => {
    search.value = version.value = '';
    filter();
    search.focus();
  };

  function localize() {
    const locale = document.documentElement.lang === 'zh-TW' ? 'tw' : document.documentElement.lang.split('-')[0];
    lang = copy[locale] ? locale : 'zh';
    t = copy[lang];
    document.querySelectorAll('[data-cat]').forEach(el => el.textContent = t[el.dataset.cat]);
    const nav = $('[data-cat="nav"]');
    nav.title = t.note;
    nav.setAttribute('aria-label', t.nav + ' · ' + t.note);
    search.placeholder = t.search;
    search.setAttribute('aria-label', t.search);
    version.setAttribute('aria-label', t.version);
    version.options[0].text = t.all;
    pages.setAttribute('aria-label', t.pages);
    for (const key of ['prev', 'next', 'close']) $('#cat-' + key).setAttribute('aria-label', t[key]);
    poseGroups.forEach(group => {
      group.setAttribute('aria-label', t.pose);
      group.replaceChildren(...t.poses.map((label, i) => button(label, () => setPose(i))));
    });
    setPose(Number(gallery.dataset.pose));
    render();
    if (view.open) show(current);
  }
  version.add(new Option('', ''));
  for (const v of new Set(roles.map(role => role.version))) version.add(new Option('V' + v, v));
  matches = roles;
  localize();
  new MutationObserver(localize).observe(document.documentElement, {attributeFilter: ['lang']});
})();
