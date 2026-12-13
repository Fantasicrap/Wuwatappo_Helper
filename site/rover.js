'use strict';

// Interactive landing page. Release data, mirrors, and theme preferences remain owned by app.js.
function mountRover({applyTheme, readStorage, writeStorage, state, lookup}) {
  const root = document.getElementById('tappo-views');
  const $ = sel => root.querySelector(sel);
  const stage = $('.wt-stage');
  const pet = $('.wt-pet');
  const bubble = $('.wt-bubble');
  const claim = $('[data-claim]');
  const logo = document.getElementById('rover-logo');
  const buttons = document.querySelectorAll('button[data-rover]');
  const art = {
    default: ['warm', null], aemeath: ['pink', 1210],
    denia: ['lilac', 1211], phrolova: ['wine', 1608]
  };
  const copy = {
    zh: {
      brand:['女漂','男漂','鸣潮桌宠 · Helper 增强版','下载完整版','怎么选版本 →','免费开源 · 非官方工具','使用指南 ↗','试试键盘映射和按键气泡','原版'],
      chest:['自动开箱','不用守倒计时','自动开箱补点，','桌宠','随心换肤','。','宝箱到期后，需要自己点击领取。','开启自动开箱，满足条件后自动尝试领取。','宝箱到点啦！'],
      daily:['本地补点','一键或自动补足','点击数不够？','一键','补一万','。','靠敲键盘、点鼠标累积点击数。','一键加一万，也可在低于一万时自动补点。','试试一键补点！'],
      skins:['角色主题','额外三套主题','从计数栏到气泡，','都能','换主题','。','桌宠面板使用默认暖色。','另有三套角色主题，还能自选面板背景。'],
      trial:['图鉴试装','没抽到也能试','还没抽到的角色，','也能','先试装','。','未拥有的角色和配件只能在图鉴里查看。','在本机先试装，云端穿搭和库存保持原样。','未拥有 · 弗洛洛'],
      notes:['原版暖色','飞行雪绒播放器','生日蛋糕与方块','i弗TV 专属台词'],
      actions:['到期 5 秒后尝试领取','试试自动领取','模拟自动开箱','还剩','秒','符合条件，已自动领取','再试一次','自动领取成功！','本地点击余量 · 模拟','本地试装','不改变账号库存','试装弗洛洛','还原外观','仅自己可见']
    },
    tw: {
      brand:['女漂','男漂','鳴潮桌寵 · Helper 增強版','下載完整版','怎麼選版本 →','免費開源 · 非官方工具','使用指南 ↗','試試鍵盤對應和按鍵氣泡','原版'],
      chest:['自動開箱','不用盯著倒數','自動開箱補點，','桌寵','隨心換裝','。','寶箱倒數結束後，需要自己點選領取。','開啟自動開箱後，符合條件就會自動嘗試領取。','寶箱時間到！'],
      daily:['本機補點','一鍵或自動補足','點擊數不夠？','一鍵','補一萬','。','靠敲鍵盤、點滑鼠累積點擊數。','一鍵加一萬，也可在低於一萬時自動補點。','試試一鍵補點！'],
      skins:['角色主題','額外三套主題','從計數欄到氣泡，','都能','換主題','。','桌寵面板使用預設暖色。','另有三套角色主題，還能自選面板背景。'],
      trial:['圖鑑試穿','沒抽到也能試','還沒抽到的角色，','也能','先試穿','。','未擁有的角色和配件只能在圖鑑裡查看。','先在本機試穿，雲端穿搭和庫存維持不變。','尚未擁有 · 弗洛洛'],
      notes:['原版暖色','飛行雪絨播放器','生日蛋糕與方塊','i弗TV 專屬台詞'],
      actions:['倒數結束 5 秒後嘗試領取','試試自動領取','模擬自動開箱','還剩','秒','符合條件，已自動領取','再試一次','自動領取成功！','本機剩餘點擊數 · 模擬','本機試穿','不變更帳號庫存','試穿弗洛洛','還原外觀','僅自己可見']
    },
    ko: {
      brand:['여랑자','남랑자','명조 데스크톱 펫 · Helper','일반판 받기','버전 비교 →','무료 오픈 소스 · 비공식 도구','사용 안내 ↗','키 입력과 말풍선 체험하기','원본'],
      chest:['자동 수령','기다림 없이','상자는 자동으로','테마는 ','내 맘대로','!','시간이 되면 상자를 직접 클릭해 받아야 합니다.','자동 수령을 켜면 조건을 충족할 때 상자 수령을 시도합니다.','상자를 받을 시간!'],
      daily:['클릭 충전','수동 또는 자동','클릭이 부족하면','한 번에 ','1만 회','!','키보드나 마우스로 클릭을 모읍니다.','한 번에 1만 회를 추가하거나 1만 회 미만일 때 자동 충전합니다.','클릭을 충전해 보세요!'],
      skins:['캐릭터 테마','테마 3종 추가','카운터부터','말풍선까지 ','새롭게','!','기본 패널은 따뜻한 색상입니다.','캐릭터 테마 3종과 원하는 패널 배경을 선택할 수 있습니다.'],
      trial:['도감 미리 입기','획득 전에도 체험','아직 없더라도','도감에서 ','미리 입기','!','미보유 캐릭터와 액세서리는 도감에서만 볼 수 있습니다.','내 PC에서만 적용되며 계정의 외형과 보유 아이템은 그대로입니다.','미보유 · 플로로'],
      notes:['기본 색상','플릿 스노우플러프 플레이어','생일 케이크와 블록','i弗TV 전용 대사'],
      actions:['종료 5초 후 수령 시도','체험하기','자동 수령 체험','남은 시간','초','자동으로 받았습니다','다시 하기','수령 성공!','남은 클릭 · 예시','미리 입기','보유 아이템 유지','플로로 입기','원래대로','나에게만 표시']
    },
    ja: {
      brand:['女漂泊者','男漂泊者','鳴潮デスクトップペット · Helper','通常版を入手','版を比較 →','無料・オープンソース・非公式','ガイド ↗','キーボードと吹き出しを試す','標準'],
      chest:['自動開封','待ち時間を節約','宝箱は自動で。','外観は','お好みで','。','時間になるたびに、宝箱を手動で開けます。','条件を満たすと自動で開封を試みます。','宝箱の時間！'],
      daily:['回数追加','手動・自動に対応','残り少なくても','ワンタップで','1万回','。','キーボードやマウスで回数を増やします。','1万回を追加。残り1万未満で自動補充も可能。','クリックで追加！'],
      skins:['テーマ','3つの追加テーマ','カウンターも','吹き出しも','衣替え','。','通常の暖色パネルを表示します。','3つのテーマと好きな背景を選べます。'],
      trial:['試着','入手する前に','気になる外観を','図鑑で','試着','。','未所持の外観は図鑑で確認します。','端末上で試着しても所持品は変わりません。','未所持 · フローヴァ'],
      notes:['標準カラー','音楽プレイヤー','ケーキとブロック','i弗TV セリフ'],
      actions:['終了5秒後に開封','試してみる','自動開封デモ','残り','秒','開封しました','もう一度','開封成功！','クリック残数・デモ','試着デモ','所持品は変わりません','試着する','元に戻す','自分だけに表示']
    },
    en: {
      brand:['Rover ♀','Rover ♂','WuwaTappo · Helper','Get Full','Compare editions →','Free · Unofficial · Open source','Guide ↗','Try keyboard input and bubbles','Original'],
      chest:['Auto-claim','Skip the wait','Claim chests.','Pick ','your style','.','Click each chest when its timer ends.','Helper tries to claim eligible chests automatically.','Chest ready!'],
      daily:['Add clicks','Manual or auto','Running low?','Add ','10,000','.','Build up clicks with your mouse and keyboard.','Add 10,000 at once or refill automatically below 10,000.','Give it a tap!'],
      skins:['Themes','Three new looks','New counters.','New ','bubbles','.','The desktop panel has a warm default palette.','Pick a character theme and set a custom background.'],
      trial:['Try on','Preview outfits','Still missing it?','Try it ','anyway','.','View unowned characters and items in the catalog.','Preview them locally without changing your inventory.','Locked · Phrolova'],
      notes:['Classic','Music player','Cake & blocks','Custom lines'],
      actions:['5s after expiry','Try it','Demo','Wait','s','Chest claimed','Replay','Claimed!','Click balance · demo','Local trial','Inventory unchanged','Try on','Restore','Only you see this']
    }
  };
  function disk(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)}
 function fillPath(ctx,shape,color){
  ctx.fillStyle=color;ctx.fill(new Path2D(shape));
 }
 function drawCake(canvas,lit){
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.setTransform(8,0,0,8,0,0);ctx.clearRect(0,0,80,64);ctx.lineWidth=1.6;ctx.lineJoin='round';
  function ellipse(x,y,rx,ry,color){
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
   ctx.strokeStyle='#805876';ctx.stroke();
  }
  ellipse(40,54,37,8,'#e8d8f4');
  function tier(x,y,w,h){
   const edge=new Path2D('M'+x+' '+y+'v'+h+'q'+w/2+' 12 '+w+' 0v-'+h+'z');
   ctx.fillStyle='#ffe1b6';ctx.fill(edge);ctx.strokeStyle='#805876';ctx.stroke(edge);
   ctx.save();ctx.clip(edge);
   ctx.fillStyle='#efa77e';ctx.fillRect(x,y+h*.54,w,3);
   const drips=['M'+x+' '+y,'h'+w,'v5'];
   for(let i=0;i<5;i++)drips.push('q-'+w/10+' '+(i%2?13:9)+' -'+w/5+' '+(i%2?1:-1));
   fillPath(ctx,drips.join(' ')+'z','#fff3ec');ctx.restore();
   ellipse(x+w/2,y,w/2,5.5,'#fff7eb');
  }
  tier(7,38,66,13);tier(17,24,46,12);
  for(const [x,y] of [[14,36],[65,36],[22,23],[53,23]]){
   disk(ctx,x,y,3.5);ctx.fillStyle='#be5c85';ctx.fill();
   disk(ctx,x-1,y-1,1);ctx.fillStyle='#ffdeeb';ctx.fill();
  }
  for(const [x,y] of [[22,38],[60,37],[30,22],[48,22]]){
   ctx.beginPath();ctx.arc(x,y,5,0,Math.PI);ctx.closePath();ctx.fillStyle='#ef9149';ctx.fill();ctx.strokeStyle='#ffd492';ctx.stroke();
  }
  fillPath(ctx,'M37 11h6v13h-6z','#a798d7');
  fillPath(ctx,'M37 18l6-5v3l-6 5z','#e9dcfa');
  if(lit){
   ctx.save();ctx.shadowBlur=24;ctx.shadowColor='#ffcb80';
   fillPath(ctx,'M40 1q7 7 1 9q-6 0-1-9z','#eba457');ctx.restore();
   fillPath(ctx,'M40 5q3 3 1 4q-3 0-1-4z','#fff1ad');
  }
 }
  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 512;
  drawCake(canvas, true);
  root.style.setProperty('--cake','url('+canvas.toDataURL()+')');

  let rover = readStorage('local','wuwa:rover') === 'male' ? 'male' : 'female';
  let scene = state.theme === 'default' ? 'chest' : 'skins';
  let fitted = false, timer;
  const txt = (selector, value) => { $(selector).textContent = value; };
  const labels = () => copy[state.lang] || copy.zh;
  function paint() {
    clearInterval(timer);
    claim.disabled = false;
    const t = labels(), a = t.actions, b = t.brand;
    const theme = scene === 'skins' ? state.theme : 'default';
    const [skin, role] = art[theme];
    const wearing = scene === 'trial' && fitted;
    const id = wearing ? 1608 : role || (rover === 'male' ? 1501 : 1502);
    root.dataset.rover = rover;
    pet.dataset.roleId = id;
    pet.setAttribute('aria-label', wearing ? lookup('themes.phrolova.name') : role ? lookup('themes.'+theme+'.name') : b[Number(rover==='male')]);
    stage.dataset.scene = scene;
    stage.dataset.skin = skin;
    stage.classList.toggle('wt-try-on', wearing);
    $('.wt-play').dataset.appearance = skin;
    $('.wt-play').setAttribute('aria-label',b[2]);
    $('.wt-picks').setAttribute('aria-label',b[4]);
    $('.wt-skins').setAttribute('aria-label',t.skins[0]);
    logo.src = 'assets/pets/' + (rover === 'male' ? 1501 : 1502) + '.webp';
    document.getElementById('helper-wordmark').src = 'assets/brand/wordmark-'+art[state.theme][0]+'.svg';
    document.getElementById('rover-favicon').href = logo.src;
    buttons.forEach((btn,i)=>{
      btn.textContent = b[i];
      btn.setAttribute('aria-pressed',String(btn.dataset.rover===rover));
    });
    txt('.wt-kicker b',b[2]); txt('.wt-cta span',b[3]); txt('.wt-alt',b[4]);
    txt('.wt-meta','Windows x64  ·  '+b[5]);
    document.getElementById('rover-guide').textContent=b[6];
    document.querySelector('.keyboard-preview summary').textContent=b[7];
    txt('.wt-compare b',b[8]);
    const row = t[scene], em = document.createElement('em');
    em.textContent = row[4];
    $('h1').replaceChildren(row[2], document.createElement('br'), row[3], em, row[5]);
    txt('.wt-compare span', row[6]); txt('.wt-compare div+div span', row[7]);
    bubble.textContent = scene==='skins' ? t.notes[Object.keys(art).indexOf(theme)] : wearing ? a[13] : row[8];
    txt('.wt-chest-demo strong',t.chest[0]); txt('.wt-chest-demo small',a[0]); claim.textContent=a[1];
    txt('.wt-plus small',a[8]); txt('.wt-fitting strong',a[9]); txt('.wt-fitting small',a[10]);
    txt('[data-try]',wearing ? a[12] : a[11]);
    const panels = {chest:'.wt-chest-demo',daily:'.wt-plus',skins:'.wt-skins',trial:'.wt-fitting'};
    stage.querySelectorAll('.wt-bar').forEach(el=>el.hidden=!el.matches(panels[scene]));
    root.querySelectorAll('[data-play]').forEach(btn=>{
      const key = btn.dataset.play;
      btn.setAttribute('aria-pressed',String(scene===key));
      btn.querySelector('b').textContent=t[key][0];
      btn.querySelector('small').textContent=t[key][1];
    });
    stage.querySelectorAll('button[data-skin]').forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',String(btn.dataset.skin===skin));
      btn.textContent=i ? lookup('themes.'+Object.keys(art)[i]+'.name') : b[8];
    });
  }

  // Alternate the original left and right hand frames, independently of blinking.
  let nextLeft = true, handReset;
  function tap() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearTimeout(handReset);
    pet.style.setProperty('--hand', nextLeft ? '50%' : '100%');
    nextLeft = !nextLeft;
    handReset = setTimeout(()=>pet.style.removeProperty('--hand'), 220);
  }
  stage.addEventListener('pointerdown', tap);
  root.addEventListener('click', event=>{
    if (event.target.closest('[data-play]') || event.detail === 0) tap();
  });

  buttons.forEach(btn=>btn.addEventListener('click',()=>{
    rover=btn.dataset.rover;
    writeStorage('local','wuwa:rover',rover);
    if(scene==='skins'||fitted){applyTheme('default');scene='chest';fitted=false;}
    paint();
  }));
  root.querySelectorAll('[data-play]').forEach(btn=>btn.addEventListener('click',()=>{
    scene=btn.dataset.play;
    fitted=false;
    if(scene==='skins' && state.theme==='default') applyTheme('denia');
    else paint();
  }));
  stage.querySelectorAll('button[data-skin]').forEach((btn,i)=>btn.addEventListener('click',()=>applyTheme(Object.keys(art)[i])));
  $('[data-try]').addEventListener('click',()=>{ fitted=!fitted;paint(); });
  $('[data-boost]').addEventListener('click',()=>{
    document.getElementById('demo-boost-btn').click();
    bubble.textContent='+10,000!';
  });
  claim.addEventListener('click',()=>{
    const deadline=Date.now()+5000, a=labels().actions;
    claim.disabled=true;
    txt('.wt-chest-demo strong',a[2]);
    function tick(){
      const n=Math.ceil((deadline-Date.now())/1000);
      if(n>0){claim.textContent=a[3]+' '+n+a[4];return;}
      clearInterval(timer);claim.disabled=false;
      txt('.wt-chest-demo small',a[5]); claim.textContent=a[6]; bubble.textContent=a[7];
    }
    timer=setInterval(tick,200);tick();
  });
  return {
    paint,
    changeTheme(){scene='skins';fitted=false;paint();},
    count(value){txt('.wt-plus strong',value);tap();}
  };
}
