'use strict';

window.SITE_I18N = {
  zh: {
    meta: {
      htmlLang: 'zh-CN',
      title: 'Wuwatappo_Helper — 鸣潮桌宠 WuwaTappo 开源增强工具'
    },
    nav: {
      optimizations: '深度优化',
      architecture: '实现原理',
      features: '特色功能',
      themes: '主题实验室',
      download: '下载与交流'
    },
    hero: {
      eyebrow: '开源免费 · 适配官方 WuwaTappo v1.0.6 · Windows x64',
      title: '让鸣潮桌宠更轻、更稳、更懂你的桌面伴侣',
      desc: 'Wuwatappo_Helper 是基于原生 .NET 4.x 轻量宿主与 WebView2 差量注入构建的非官方开源增强工具。它在保留原汁原味桌宠体验的基础上，带来闲置零唤醒低占用优化、国服/国际服双区独立会话、三语界面、键鼠手柄映射录制、四套实时换肤主题与三层增量热更新。',
      ctaDownload: '立即下载',
      ctaGithub: 'GitHub 源码',
      ctaQQ: 'QQ 群：1130030892',
      trust1: '完全免费开源 · 仅供娱乐',
      trust2: '零 Token / Cookie 上传',
      trust3: 'SHA-256 严格校验',
      trust4: '国服 / 国际服双区独立',
      mockupIdle: '闲置 0 唤醒',
      tabAssist: '基础辅助',
      tabInput: '键鼠手柄',
      tabRoom: '联机管理',
      tabTheme: '外观主题',
      counterLabel: '当前本地点击余量',
      keyHint: '点按下方按键或敲击键盘试试主题反馈 ✨',
      discoveryBadge: '主题彩蛋',
      teleDelta: '差分更新',
      teleWake: '闲置钩子',
      teleDisk: '缓存瘦身'
    },
    metrics: {
      m1Title: '闲置定时器唤醒',
      m1Sub: '无输入请求时完全停用键鼠钩子与 SDL3，按需毫秒唤醒',
      m2Title: '增量补丁流量节省',
      m2Sub: '1.0.6.3 → 1.0.6.4 仅 3.45 MB，纯前端热更低至百 KB 免重启',
      m3Title: '四套主题 · 三语全覆盖',
      m3Sub: '原版/爱弥斯/达妮娅/弗洛洛 + 简中/日本語/English',
      m4Title: '双区服单文件封装',
      m4Sub: 'Deflate 流式内嵌 + WTDP0001 国服/国际服差量复用'
    },
    opt: {
      kicker: 'OPTIMIZATIONS VS UPSTREAM',
      title: '针对原版 WuwaTappo 的六大工程优化',
      lead: '不只是叠加功能，更从底层解决长时间桌面挂机的内存膨胀、CPU 唤醒、磁盘堆积、跨日失步与卸载残留问题。',
      before: '原版痛点',
      after: 'Helper 优化',
      c1Title: '内存与 LOH 大对象堆瘦身',
      c1Before: '每个 WebView 窗口启动都会预解码整套共享 UI 图集，大资源一次性读入数组容易滞留 LOH。',
      c1After: '移除跨窗口冗余预加载、改为流式 Deflate 解压；拉起桌宠后自动执行 LOH 压缩与工作集回收，默认中文下零词表 Map 内存分配。',
      c2Title: '按需运行 · 闲置零 CPU 唤醒',
      c2Before: '常驻全局低级钩子、高频输入轮询和未断开的 DOM 监听，即使把桌宠收起也会持续耗电。',
      c2After: 'MouseCapture 闲置时完全停止 Timer（0 次/秒唤醒），仅在需求窗口内按需唤醒并以 30 Hz 穿透管理员游戏窗口；SDL3 无需求立即退出释放。',
      c3Title: '双区单文件与磁盘残余自动清理',
      c3Before: '多版本升级后旧 runtime 目录成倍堆积，国服/国际服往往需要维护两套完整程序。',
      c3After: '一份国服载荷 + 极小 WTDP0001 差量即可支撑双区服；启动后立即清理历史旧 runtime（省 80～160 MB）、淘汰退役缓存并按赛季修剪账本。',
      c4Title: '安装运行路径统一 & 彻底卸载',
      c4Before: '安装目录与实际进程路径分离，卸载后后台残留 WuwaTappo.exe 进程与缓存文件。',
      c4After: 'Setup 版统一在安装目录下释放 runtime（兼容自启重定向）；卸载前按精确 WMI PID 温和退出再强杀，并清空缓存与受管计划任务。',
      c5Title: '长时间挂机校时与会话保护',
      c5Before: '系统休眠或网络抖动后，宝箱冷却容易偏移、竞态重试或过期请求误清当前登录 Token。',
      c5After: '全程同步服务器时钟、自动开箱延后 5 秒防竞态、仅核验当前生效 Authorization 的会话失效响应，并修复网络探测去重卡死。',
      c6Title: '三层智能更新 · 免重启热更',
      c6Before: '每次小补丁都必须手动重新下载几十 MB 完整包并关闭重开，还容易误触发云挂机顶号。',
      c6After: '纯 UI 改动走百 KB 免重启热更；底层改动走 WTDP0002 增量补丁（省 95%+ 流量）并跳过退出 Webhook；全链路 SHA-256 校验失败自动回退整包。'
    },
    arch: {
      kicker: 'HOW IT WORKS',
      title: '不改原生机器码的清晰四层实现架构',
      lead: '点击下方任意架构层，查看 Wuwatappo_Helper 如何在保障安全边界的前提下完成原生采集、差量注入与热更新。',
      l1Name: '原生 .NET 4.x 轻量宿主',
      l2Name: '本地回环 HTTP 安全桥接',
      l3Name: 'AST 原位 Brotli 前端注入',
      l4Name: '三层增量更新与动态换肤引擎',
      readFull: '阅读完整技术架构文档 (ARCHITECTURE.md) ↗',
      layers: {
        host: {
          badge: 'LAYER 01 · NATIVE HOST',
          title: '单文件 .NET 4.x 外壳：零 %TEMP%\\.net 污染',
          desc: '直接使用 Windows 内置 .NET Framework 4.x 编译为原生 PE，外层以 asInvoker 启动，拉起官方 WuwaTappo.exe 时通过 ShellExecute 优雅触发系统 UAC，绝不向 %TEMP%\\.net 释放百 MB 冗余运行时。',
          bullets: [
            '流式 Raw Deflate 解压 + .meta 元数据长度/SHA-256 校验，避免大文件数组驻留 LOH。',
            'Setup 安装版直接将 runtime/ 释放于安装目录下，便携版则使用 %LOCALAPPDATA%\\Wuwatappo_Helper\\runtime。',
            '子进程启动后延迟 1.8s 触发 LOH 压缩与 SetProcessWorkingSetSize(-1,-1) 物理工作集瘦身。'
          ],
          files: ['native/ControllerHost.cs', 'native/PayloadDelta.cs', 'native/CacheCleanup.cs', 'native/HelperAutostart.cs']
        },
        bridge: {
          badge: 'LAYER 02 · LOOPBACK BRIDGE',
          title: '严格鉴权的本地回环服务（127.0.0.1:48642）',
          desc: '仅绑定 IPAddress.Loopback，不对外网暴露端口；所有写操作均强制核验 Tauri Origin 白名单与自定义请求头（X-Wuwa-Action / X-Wuwa-Update），杜绝跨站脚本越权调用。',
          bullets: [
            '托管预编码缓存的 /ui.js 前端扩展包，支持 uiRevision 变化时原地热替换字节流。',
            '按需响应 /state（SDL3 手柄）与 /mouse（键鼠/滚轮），无请求超过 750ms 即卸载钩子进入 0 Hz 休眠。',
            '托管主题包流式 Range 读取、本地音乐库、社区排行榜代理与 Windows DPAPI 加密的生命周期 Webhook。'
          ],
          files: ['native/ControllerHost.cs', 'native/MouseCapture.cs', 'native/ThemePackages.cs', 'native/HangBridge.cs']
        },
        inject: {
          badge: 'LAYER 03 · AST BROTLI PATCH',
          title: '基于 Babel AST 的原位 Brotli 差量注入',
          desc: '不篡改官方原生机器码，仅在构建阶段基于 AST 精确定位前端锚点并按功能域注入 patches/ 模块，再以 Brotli 重压缩并校验每块资源不超过原字节预算。',
          bullets: [
            '前端模块清晰划分为 core / i18n / input / room / social / themes / versions 七个功能域。',
            '高频迭代与重交互面板优先放在宿主 /ui.js 中，既节省官方资源预算又支持零重启热更。',
            '默认中文下延迟解析英/日词表 Map 并保持 MutationObserver 断开，实现三语零闲置开销。'
          ],
          files: ['patches/versions/v103/build-preview.cjs', 'patches/i18n/helper-locale.js', 'patches/core/counter-guard-runtime.js', 'patches/core/auto-chest-runtime.js']
        },
        update: {
          badge: 'LAYER 04 · UPDATER & THEME ENGINE',
          title: '三层校验更新引擎 + 运行时 HSL 动态换肤',
          desc: '更新引擎严格以 GitHub Releases API 返回的官方 sha256 摘要作为信任锚，结合免重启热更、WTDP0002 滚动哈希增量补丁与整包兜底；主题引擎则在运行时只重映射暖色相。',
          bullets: [
            '第 1 层 Hot-UI：下载 ~130 KB controller-ui.js，校验后内存热替换，不断开官方连接。',
            '第 2 层 WTDP0002：滚动哈希块匹配 + Deflate 差分，几百 KB～3 MB 毫秒级逐字节还原目标 EXE，重启时跳过 exit Webhook。',
            '动态换肤（theme.js）：仅将 12°–58° 暖橙/棕色相映射至角色主题色，金/紫/蓝/绿稀有度配色原样保留。'
          ],
          files: ['native/HelperUpdate.cs', 'scripts/build-helper-patch.cjs', 'scripts/build-helper-hotui.cjs', 'patches/themes/theme.js']
        }
      }
    },
    feat: {
      kicker: 'SIGNATURE FEATURES',
      title: '全场景特别功能一览',
      lead: '从日常低保开箱、键鼠手柄录制、多人联机排布到社区排行榜与开放式 Webhook，全部模块按需开启、互不干扰。',
      fAll: '全部功能',
      fAssist: '挂机与辅助',
      fInput: '键鼠与手柄',
      fSocial: '联机与社交',
      fSystem: '多区与生态',
      pillLite: 'Full & Lite 均支持',
      pillRoom: '100 条历史',
      pillLocal: '纯本地渲染',
      c1Title: '基础辅助、自动开箱与合成提醒',
      c1Desc: '防连点本地 +10000、余量低于 10000 自动低保补点、宝箱冷却后延迟 5 秒安全自动领取，以及平阶（5 重复）/ 升阶（10 重复）独立桌宠悬浮角标提醒。',
      c2Title: '键鼠 / 手柄映射与 TXT 录制',
      c2Desc: '支持 26 键、可自定义 9 键「鸣潮专属」、Xbox / PS / Nintendo / DualSense 原生手柄外形与轴校准、输入气泡；按 Ctrl+Alt+F10 一键录制、复制 APM 摘要或导出 TXT。',
      c3Title: '联机管理、位置记忆与历史房间',
      c3Desc: '快捷键「仅显示自己」、逐人显隐开关、横排/纵排/自定义坐标持久记忆，以及按账号独立保存最近 100 个房间（支持搜索、备注与置顶）。',
      c4Title: '社区排行榜欧气榜 v2',
      c4Desc: '由核武柒 & Daniel_兔兔联合开发，升级 X-Wuwa-Schema: 2 欧气指数算法与金/紫/蓝/绿出货占比条；明确授权后才参与同步，仅公开昵称与遮罩 UID。',
      c5Title: '高清库存长图 & 本地图鉴试装',
      c5Desc: '一键导出按角色/配件/表情分组的高清库存分享长图（带稀有度饼图）；本地图鉴试装让你零消耗试穿未拥有装扮与 6 槽表情，随时恢复云端外观。',
      c6Title: '国服/国际服双区独立 & 三语界面',
      c6Desc: '设置页一键切换国服（CN）与国际服（Global），两区独立 WebView2 数据目录互不串号；全链路完整覆盖简体中文、日本語与 English 三语。',
      c7Title: '开放式生命周期 Webhook、配置备份与 Token 工具',
      c7Desc: '兼容 ServerChan 与第三方 Bot / 云挂机接管服务，支持 start、exit、chest（开箱出金/紫播报）与 ping 测试，URL 经 Windows DPAPI 加密且不随配置 JSON 导出；内置纯本地剪贴板 Token 复制按钮。'
    },
    themes: {
      kicker: 'INTERACTIVE THEME STUDIO',
      title: '四套主题实时换肤实验室',
      lead: '点击下方任意主题卡片，整个网站会立即应用 Helper 真实的色彩体系！所有 .wttheme 主题包跨 v1.0.5.2+ 全版本通用，也可在软件内直接在线下载。',
      active: '使用中',
      hslTitle: '运行时 HSL 动态色域重映射',
      hslDesc: 'Helper 的换肤并非硬编码四套冗余样式，而是通过 theme.js 在运行时只把奶油暖橙/暖棕色相（12°–58°）映射到目标角色色板，完整保留灰阶与道具金/紫/蓝/绿稀有度颜色！',
      rGold: '金 · 保持原色',
      rPurple: '紫 · 保持原色',
      rBlue: '蓝 · 保持原色',
      rGreen: '绿 · 保持原色',
      oathName: '缚誓之核 (BE)',
      oathSub: '集齐 5 枚触发自动演出',
      echoName: '凋落回响 (HE)',
      echoSub: '赫卡忒配件守护专属',
      default: {
        name: '原版暖色',
        tagline: '奶油色与暖棕 · 内置默认',
        desc: '忠实保留官方 WuwaTappo 柔和的奶油杏与暖棕配色，干净耐看，无需额外主题包即可获得完整 Helper 增强体验。',
        discovery: '保留官方奶油暖杏色质感，随时在顶部一键体验 4 套主题实时换肤。',
        bubblePrefix: '敲击'
      },
      aemeath: {
        name: '爱弥斯',
        tagline: '小爱粉与星光气泡 · aemeath.wttheme',
        desc: '小爱粉搭配星光青高亮，附带「隧者兵装」伴飞/长按激光/随机召唤大剑动效，以及支持本地音乐文件夹播放的「飞行雪绒播放器」。',
        discovery: '点一下计数栏的星星，让飞行雪绒陪你听首歌；长按可蓄力触发隧者兵装激光。',
        bubblePrefix: '✦ 星光'
      },
      denia: {
        name: '达妮娅',
        tagline: '珍珠雾紫与拟态泡泡 · denia.wttheme',
        desc: '珍珠雾紫与淡天蓝渐变，包含生日蛋糕、虚质之手、拟态泡泡、剪纸小人宝箱提醒，以及独立窗口小游戏「拉海洛方块」。',
        discovery: '点一下计数栏的星星，开启独立窗口小游戏「拉海洛方块」，还有拟态泡泡与生日蛋糕互动。',
        bubblePrefix: '🫧 泡泡'
      },
      phrolova: {
        name: '弗洛洛',
        tagline: '彼岸绯红与 i弗TV · phrolova.wttheme',
        desc: '暗酒红与彼岸绯红深邃氛围，解锁专属「i弗TV」BE/HE 双分支故事动效、缚誓之核/凋落回响掉落拾取及自定义按键台词气泡。',
        discovery: '展开外观主题下的「i弗TV」，自定义 BE / HE 分支演出、缚誓之核与按键台词气泡。',
        bubblePrefix: '♦ 彼岸'
      }
    },
    dl: {
      kicker: 'GET WUWATAPPO HELPER',
      title: '立即下载与加入社区交流',
      lead: '下载链接自动同步 GitHub 最新 Release。国内网络推荐开启 GH-Proxy 加速镜像；运行前请先从系统托盘退出旧版桌宠。',
      mirrorProxy: 'GH-Proxy 国内加速（推荐）',
      mirrorGithub: 'GitHub 官方直连',
      syncStatic: '默认内置最新发行清单',
      syncLive: '已实时同步 GitHub 最新版',
      recommended: '推荐首选',
      badgeSetup: '标准安装',
      badgePortable: '绿色归档',
      badgeLite: '极简轻量',
      fullTitle: '完整版单文件 EXE',
      fullDesc: '免安装双击即用，包含国服/国际服双区、三语、全部功能、三层应用内热更新与在线主题下载。',
      btnDownload: '下载完整版 EXE',
      setupTitle: 'Windows 安装程序 Setup',
      setupDesc: '自动创建快捷方式、统一安装目录与 runtime 运行路径，卸载时自动结束残留进程并清理缓存。',
      btnSetup: '下载安装程序',
      portableTitle: '绿色便携压缩包 ZIP',
      portableDesc: '完整版单文件 EXE 打包三语 README 与开源许可声明，适合随身拷贝或自定目录存放。',
      btnPortable: '下载便携 ZIP',
      liteTitle: '轻量版 Lite EXE',
      liteDesc: '仅保留 +10000、低保补点、自动开箱与合成提醒，不启动手柄采集和本地 HTTP 服务。',
      btnLite: '下载轻量版 Lite',
      themeStripTitle: '可选角色主题包（v1.0.5.2+ 通用，也可在软件「外观主题」内直接在线下载）',
      themeStripSub: '点击直接按当前所选线路下载离线 .wttheme 安装包：'
    },
    comm: {
      qqKicker: '玩家交流与互助',
      qqTitle: '加入 QQ 交流群',
      qqDesc: '获取第一时间版本更新推送、主题包搭配分享、云挂机与常见问题排查交流，也欢迎提出你的功能脑洞！',
      qqLabel: 'QQ 群号',
      qqCopy: '复制群号',
      qqHint: '复制后打开手机或电脑 QQ → 搜索群号 1130030892 即可申请加入',
      ghKicker: '完全透明 · 开源共创',
      ghTitle: '前往 GitHub 仓库',
      ghDesc: '查看全部源码、技术架构说明、校验清单与历史发行版；欢迎点亮 Star、提交 Bug 反馈或参与翻译与 PR 贡献。',
      ghRepo: '访问 GitHub 主页 ↗',
      ghReleases: '全部 Releases',
      ghIssue: '提交反馈',
      ghDocs: '使用文档'
    },
    footer: {
      warning: '完全免费开源，仅供娱乐使用，创作者概不负责。',
      detail: '本项目为 WuwaTappo 1.0.6 的非官方辅助增强工具，与库洛游戏不存在官方关联；原程序、角色、配件、表情及素材权利归各自权利人所有。若你通过任何渠道付费购得本工具，请立即申请退款。',
      arch: '技术架构',
      changelog: '更新记录',
      disclaimer: '免责声明'
    },
    toast: {
      qqCopied: '已复制 QQ 群号 1130030892，打开 QQ 搜索即可加入！',
      qqFallback: '请手动复制 QQ 群号：1130030892',
      themeSwitched: '已实时切换至「{name}」主题',
      mirrorProxy: '已切换为 GH-Proxy 国内加速线路',
      mirrorGithub: '已切换为 GitHub 官方直连线路',
      boosted: '模拟本地余量 +10,000 ✨'
    }
  },

  ja: {
    meta: {
      htmlLang: 'ja',
      title: 'Wuwatappo_Helper — 鳴潮デスクトップマスコット「WuwaTappo」オープンソース拡張ツール'
    },
    nav: {
      optimizations: '最適化',
      architecture: '仕組み',
      features: '主な機能',
      themes: 'テーマ体験',
      download: 'ダウンロード'
    },
    hero: {
      eyebrow: '完全無料・オープンソース · 公式 WuwaTappo v1.0.6 対応 · Windows x64',
      title: 'より軽く、より安定に。鳴潮マスコットをもっと楽しく',
      desc: 'Wuwatappo_Helper は軽量な .NET 4.x ネイティブホストと WebView2 差分パッチで構築された非公式オープンソース拡張ツールです。待機時ゼロポーリングの省電力設計、中国版／グローバル版の独立切替、3言語フル対応、入力マッピング＆記録、4種類のリアルタイムテーマ切替、3段階スマート更新を備えています。',
      ctaDownload: '今すぐダウンロード',
      ctaGithub: 'GitHub ソース',
      ctaQQ: 'QQ グループ：1130030892',
      trust1: '完全無料・オープンソース',
      trust2: 'Token / Cookie 送信ゼロ',
      trust3: 'SHA-256 厳格検証',
      trust4: 'CN / Global 独立セッション',
      mockupIdle: '待機時 0 Hz',
      tabAssist: '基本補助',
      tabInput: '入力表示',
      tabRoom: 'マルチ管理',
      tabTheme: '外観テーマ',
      counterLabel: 'ローカルクリック残量',
      keyHint: '下のキーを押すかキーボード入力でテーマ反応を体験 ✨',
      discoveryBadge: 'テーマ小ネタ',
      teleDelta: '差分更新',
      teleWake: '待機フック',
      teleDisk: 'キャッシュ削減'
    },
    metrics: {
      m1Title: '待機時タイマー起動',
      m1Sub: '入力要求がない間はフックと SDL3 を完全停止、必要時のみ即復帰',
      m2Title: '差分パッチ通信量削減',
      m2Sub: '1.0.6.3 → 1.0.6.4 はわずか 3.45 MB、UI ホット更新は百 KB 再起動不要',
      m3Title: '4 テーマ × 3 言語対応',
      m3Sub: '標準・エイメス・ダーニャ・フローヴァ ＋ 簡中 / 日本語 / English',
      m4Title: '両リージョン単体 EXE',
      m4Sub: 'Deflate ストリーム展開 ＋ WTDP0001 CN/Global 差分共有'
    },
    opt: {
      kicker: 'OPTIMIZATIONS VS UPSTREAM',
      title: '公式 WuwaTappo に対する 6 つの徹底最適化',
      lead: '単なる機能追加ではなく、長時間放置時のメモリ肥大・待機 CPU 消費・キャッシュ蓄積・アンインストール残存を根本から改善しました。',
      before: '従来の課題',
      after: 'Helper の改善',
      c1Title: 'メモリ＆LOH ヒープの軽量化',
      c1Before: '各 WebView が起動時に共有 UI 画像を全件プリデコードし、大配列が LOH に滞留しがちでした。',
      c1After: '冗長なプリロードを停止しストリーム展開へ移行。起動後に LOH 圧縮とワーキングセット解放を実行し、翻訳辞書も必要時のみ遅延構築します。',
      c2Title: 'オンデマンド稼働・待機時 0 Hz',
      c2Before: '常時稼働する低レベルフックや高頻度ポーリングにより、非表示中でもバックグラウンド負荷が発生していました。',
      c2After: 'MouseCapture は待機中にタイマーを完全停止（0 回/秒）。要求時のみ 30 Hz で管理者権限ゲーム窓にも対応し、SDL3 も未使用時は即時解放します。',
      c3Title: '両リージョン単体化と旧キャッシュ自動削除',
      c3Before: 'バージョン更新のたびに古い runtime フォルダが蓄積し、中国版とグローバル版で別ファイル管理が必要でした。',
      c3After: 'WTDP0001 差分で 1 本の EXE から両区服を起動可能。起動直後に旧 runtime（約 80〜160 MB）や廃止キャッシュ、期限切れ履歴を自動整理します。',
      c4Title: 'インストール先統一＆クリーンアンインストール',
      c4Before: 'インストール先と実行パスが分離しており、アンインストール後もバックグラウンドにプロセスが残ることがありました。',
      c4After: 'Setup 版はインストール先直下に runtime を展開。アンインストール時は WMI で正確な PID を特定して終了し、キャッシュと自動起動タスクも一括削除します。',
      c5Title: '長時間放置の時刻同期とセッション保護',
      c5Before: 'スリープ復帰や通信揺らぎ後に宝箱タイマーがズレたり、古い応答で現在の Token が誤消去される場合がありました。',
      c5After: 'サーバー時刻同期・5 秒遅延の安全な自動宝箱開封・現行 Authorization のみ判定するセッション保護とネットワーク再試行修正を実装しています。',
      c6Title: '3 段階スマート更新＆再起動不要ホット更新',
      c6Before: '小さな修正のたびに毎回約 70 MB のフル版を手動ダウンロードして再起動する必要がありました。',
      c6After: 'UI 修正は百 KB で再起動なし即時反映。ネイティブ更新は WTDP0002 差分パッチで 95% 以上削減し、更新再起動時は終了 Webhook をスキップします。'
    },
    arch: {
      kicker: 'HOW IT WORKS',
      title: '公式ネイティブコードを改変しない 4 層アーキテクチャ',
      lead: '下の各レイヤーをクリックすると、安全境界を守りながら拡張・入力取得・差分更新を行う内部構成を確認できます。',
      l1Name: '軽量 .NET 4.x ネイティブホスト',
      l2Name: 'ローカルループバック HTTP ブリッジ',
      l3Name: 'AST ベースのインプレース Brotli 注入',
      l4Name: '3 段階更新＆動的テーマエンジン',
      readFull: 'アーキテクチャ設計書を読む (ARCHITECTURE.md) ↗',
      layers: {
        host: {
          badge: 'LAYER 01 · NATIVE HOST',
          title: '単体 .NET 4.x シェル：%TEMP%\\.net への展開ゼロ',
          desc: 'Windows 標準の .NET Framework 4.x コンパイラで直接ビルド。外殻は asInvoker で起動し、公式 WuwaTappo.exe 起動時のみ ShellExecute で自然に UAC を要求します。',
          bullets: [
            'Raw Deflate ストリーム展開＋ .meta サイズ/SHA-256 検証で LOH 肥大を防止。',
            'Setup 版は {インストール先}\\runtime\\ へ展開、ポータブル版は %LOCALAPPDATA%\\Wuwatappo_Helper\\runtime を使用。',
            '起動 1.8 秒後に LOH 圧縮と SetProcessWorkingSetSize(-1,-1) で待機メモリを削減。'
          ],
          files: ['native/ControllerHost.cs', 'native/PayloadDelta.cs', 'native/CacheCleanup.cs', 'native/HelperAutostart.cs']
        },
        bridge: {
          badge: 'LAYER 02 · LOOPBACK BRIDGE',
          title: '厳格な検証付きローカル HTTP（127.0.0.1:48642）',
          desc: 'IPAddress.Loopback のみにバインドし外部へは一切公開しません。すべての操作は Tauri Origin と専用ヘッダー（X-Wuwa-Action / X-Wuwa-Update）を必須とします。',
          bullets: [
            '事前エンコード済み /ui.js を配信し、uiRevision 更新時にメモリ上で即時ホット差し替え。',
            '/state（SDL3 コントローラー）と /mouse は要求終了 750ms 後に自動フック解除＆0 Hz 待機。',
            'テーマパックの Range ストリーミング、ローカル音楽、ランキング連携、DPAPI 暗号化 Webhook を統合管理。'
          ],
          files: ['native/ControllerHost.cs', 'native/MouseCapture.cs', 'native/ThemePackages.cs', 'native/HangBridge.cs']
        },
        inject: {
          badge: 'LAYER 03 · AST BROTLI PATCH',
          title: 'Babel AST による正確な Brotli 差分注入',
          desc: '公式バイナリのネイティブ命令は一切変更せず、ビルド時に AST でフロントエンドのアンカーを特定し、機能別 patches/ モジュールを注入して Brotli 容量予算内で再圧縮します。',
          bullets: [
            'core / i18n / input / room / social / themes / versions の 7 ドメインへ整理。',
            '更新頻度の高い設定パネル UI は /ui.js に分離し、容量節約と再起動不要ホット更新を両立。',
            '翻訳辞書 Map の遅延生成と不要時の MutationObserver 切断で多言語オーバーヘッドを極小化。'
          ],
          files: ['patches/versions/v103/build-preview.cjs', 'patches/i18n/helper-locale.js', 'patches/core/counter-guard-runtime.js', 'patches/core/auto-chest-runtime.js']
        },
        update: {
          badge: 'LAYER 04 · UPDATER & THEME ENGINE',
          title: 'SHA-256 検証付き 3 段階更新＆HSL 動的リマップ',
          desc: 'GitHub Releases API の公式 sha256 ダイジェストを信頼基点とし、Hot-UI → WTDP0002 差分 → フル版フォールバックを自動選択。テーマ機能は実行時に暖色相のみを変換します。',
          bullets: [
            'Tier 1 Hot-UI：約 130 KB の controller-ui.js を検証・即時反映（再起動・切断なし）。',
            'Tier 2 WTDP0002：ローリングハッシュ差分パッチでミリ秒合成＆SHA-256 完全一致確認。',
            '動的テーマ（theme.js）：12°–58° の暖色系のみをキャラクター色相へ変換し、レア度カラーを保持。'
          ],
          files: ['native/HelperUpdate.cs', 'scripts/build-helper-patch.cjs', 'scripts/build-helper-hotui.cjs', 'patches/themes/theme.js']
        }
      }
    },
    feat: {
      kicker: 'SIGNATURE FEATURES',
      title: '多彩な拡張機能ラインナップ',
      lead: '日常の自動宝箱開封から入力記録、マルチ配置記憶、ランキング、Webhook 通知まですべて好みに応じてオン／オフ可能です。',
      fAll: 'すべて',
      fAssist: '放置・補助',
      fInput: '入力・記録',
      fSocial: 'マルチ・SNS',
      fSystem: 'リージョン・連携',
      pillLite: 'Full / Lite 対応',
      pillRoom: '履歴 100 件',
      pillLocal: '完全ローカル処理',
      c1Title: '基本補助・自動宝箱開封・合成通知',
      c1Desc: '連打防止付き +10000、残高 10000 未満の自動補充、クールダウン終了 5 秒後の安全な自動開封、同階（5 個）／昇階（10 個）合成バッジ表示。',
      c2Title: 'キーボード／コントローラー表示＆TXT 記録',
      c2Desc: '26 キー・カスタム 9 キー・Xbox / PS / Nintendo / DualSense ネイティブ対応と軸キャリブレーション。Ctrl+Alt+F10 で操作記録・APM コピー・TXT 出力。',
      c3Title: 'マルチ管理・位置記憶・履歴ルーム',
      c3Desc: '「自分のみ表示」ホットキー、メンバー個別表示切替、横並び／縦並び／自由配置の記憶、アカウント別直近 100 ルーム履歴（検索・メモ・ピン留め）。',
      c4Title: 'コミュニティランキング Luck Index v2',
      c4Desc: 'Helper × Native 共同開発。0–100 幸運指数と金/紫/青/緑の内訳バーを表示。明示的に許可した場合のみ同期し、ニックネームと伏せ字 UID のみ公開します。',
      c5Title: '所持品シェア画像＆ローカル図鑑試着',
      c5Desc: 'レア度円グラフ付きの高解像度シェア長画像をワンクリック生成。未所持のキャラ・アクセ・6 スロットスタンプもローカルで自由に試着できます。',
      c6Title: '中国版／グローバル版独立切替＆3 言語 UI',
      c6Desc: '設定画面から CN / Global を独立した WebView2 プロファイルで切替可能。簡体字中国語・日本語・English の 3 言語を隅々までカバーしています。',
      c7Title: '汎用 Webhook 通知・設定バックアップ・Token コピー',
      c7Desc: 'ServerChan や外部 Bot と連携し start / exit / chest / ping を送信可能（URL は DPAPI ローカル暗号化・設定エクスポート除外）。ワンクリック Token コピーも搭載。'
    },
    themes: {
      kicker: 'INTERACTIVE THEME STUDIO',
      title: '4 種類のリアルタイムテーマ体験ラボ',
      lead: '下のカードをクリックすると、このサイト全体が Helper 実際のカラーシステムへ即座に切り替わります！すべての .wttheme は v1.0.5.2 以降で共通利用できます。',
      active: '適用中',
      hslTitle: '実行時 HSL 動的カラーリマッピング',
      hslDesc: '冗長な CSS を複製せず、theme.js が暖色（12°–58°）のみをキャラクター色相へ変換。グレースケールや金・紫・青・緑のレア度配色はそのまま保たれます！',
      rGold: '金 · 原色維持',
      rPurple: '紫 · 原色維持',
      rBlue: '青 · 原色維持',
      rGreen: '緑 · 原色維持',
      oathName: '誓いの核 (BE)',
      oathSub: '5 個回収で自動演出を発動',
      echoName: '凋落の残響 (HE)',
      echoSub: 'ヘカテー装飾ガード専用',
      default: {
        name: '標準ウォーム',
        tagline: 'クリーム＆ブラウン · デフォルト',
        desc: '公式 WuwaTappo の温かみあるクリーム＆ブラウンを基調とし、テーマパック不要で Helper の全機能をスッキリ利用できます。',
        discovery: '公式の柔らかなクリーム配色を維持。ページ上部からいつでも 4 テーマを切り替えられます。',
        bubblePrefix: '入力'
      },
      aemeath: {
        name: 'エイメス',
        tagline: '愛ピンク＆スターライト · aemeath.wttheme',
        desc: 'ピンクとシアン星光アクセント。「エクソストライダー兵装」伴飛・レーザー・大剣演出と、ローカル楽曲再生対応の「フワフロプレーヤー」を搭載。',
        discovery: 'カウント欄の星からフワフロ音楽プレーヤーを起動。長押しで兵装レーザーを放ちます。',
        bubblePrefix: '✦ 星光'
      },
      denia: {
        name: 'ダーニャ',
        tagline: 'パールラベンダー＆バブル · denia.wttheme',
        desc: 'パールラベンダー＆ペリウィンクル配色。バースデーケーキ、虚質の手、バブル、切り絵の宝箱通知、別ウィンドウ「ラハイロイ・ブロック」付き。',
        discovery: 'カウント欄の星からミニゲーム「ラハイロイ・ブロック」を起動！ケーキやバブル演出も楽しめます。',
        bubblePrefix: '🫧 バブル'
      },
      phrolova: {
        name: 'フローヴァ',
        tagline: '彼岸クリムゾン＆iフローヴァTV · phrolova.wttheme',
        desc: '深みのある彼岸クリムゾン＆ダークワイン基調。専用「iフローヴァTV」BE/HE 分岐演出、誓いの核ドロップ＆カスタム吹き出しを解放します。',
        discovery: '外観テーマ内の「iフローヴァTV」を展開し、BE / HE 分岐演出や台詞吹き出しを楽しめます。',
        bubblePrefix: '♦ 彼岸'
      }
    },
    dl: {
      kicker: 'GET WUWATAPPO HELPER',
      title: 'ダウンロード＆コミュニティ',
      lead: 'ダウンロード URL は GitHub 最新 Release と自動同期されます。起動前にタスクバー通知領域から旧版を終了してください。',
      mirrorProxy: 'GH-Proxy ミラー（中国本土向け高速）',
      mirrorGithub: 'GitHub 公式ダイレクト',
      syncStatic: '最新リリース情報を読み込み済み',
      syncLive: 'GitHub 最新リリースと同期完了',
      recommended: 'おすすめ',
      badgeSetup: 'インストーラー',
      badgePortable: 'ポータブル',
      badgeLite: '軽量版',
      fullTitle: 'フル版 単体 EXE',
      fullDesc: 'インストール不要で即起動。CN/Global 両対応、3言語、全機能、3段階アプリ内更新・オンラインテーマ取得対応。',
      btnDownload: 'フル版 EXE を入手',
      setupTitle: 'Windows Setup インストーラー',
      setupDesc: 'ショートカット作成・インストール先と runtime パス統一・クリーンアンインストール対応。',
      btnSetup: 'Setup を入手',
      portableTitle: 'ポータブル ZIP パッケージ',
      portableDesc: 'フル版 EXE に多言語 README とライセンス表記を同梱した持ち運び用アーカイブです。',
      btnPortable: 'ZIP を入手',
      liteTitle: '軽量版 Lite EXE',
      liteDesc: '+10000・自動補充・自動宝箱開封・合成通知のみを搭載（ローカル HTTP／コントローラー無効）。',
      btnLite: 'Lite 版を入手',
      themeStripTitle: '任意テーマパック（v1.0.5.2 以降共通・アプリ内からも直接オンライン取得可能）',
      themeStripSub: '選択中のダウンロード回線からオフライン .wttheme を取得：'
    },
    comm: {
      qqKicker: 'ユーザーコミュニティ',
      qqTitle: 'QQ 交流グループに参加',
      qqDesc: '最新アップデート速報、テーマパックの共有、トラブルシューティングや機能アイデアの交流を行っています。',
      qqLabel: 'QQ グループ番号',
      qqCopy: '番号をコピー',
      qqHint: 'コピー後、QQ アプリで 1130030892 を検索して参加申請できます',
      ghKicker: 'オープンソース＆開発',
      ghTitle: 'GitHub リポジトリへ',
      ghDesc: 'ソースコード、アーキテクチャ設計、SHA-256 チェックサムや全リリース履歴を公開中。Star・Issue・PR も大歓迎です。',
      ghRepo: 'GitHub を開く ↗',
      ghReleases: '全 Releases',
      ghIssue: '不具合報告・要望',
      ghDocs: 'ドキュメント'
    },
    footer: {
      warning: '完全無料・オープンソース。娯楽目的専用であり、制作者は一切の責任を負いません。',
      detail: '本プロジェクトは WuwaTappo 1.0.6 の非公式拡張ツールであり、KURO GAMES とは一切関係ありません。オリジナル資産の権利は各権利者に帰属します。有料で購入した場合は直ちに返金を申請してください。',
      arch: '設計構成',
      changelog: '更新履歴',
      disclaimer: '免責事項'
    },
    toast: {
      qqCopied: 'QQ グループ番号 1130030892 をコピーしました！',
      qqFallback: 'QQ グループ番号を手動コピーしてください：1130030892',
      themeSwitched: '「{name}」テーマに切り替えました',
      mirrorProxy: 'GH-Proxy ミラー回線に切り替えました',
      mirrorGithub: 'GitHub 公式ダイレクト回線に切り替えました',
      boosted: 'デモ残量を +10,000 加算しました ✨'
    }
  },

  en: {
    meta: {
      htmlLang: 'en',
      title: 'Wuwatappo_Helper — Open-Source Windows Companion for WuwaTappo'
    },
    nav: {
      optimizations: 'Optimizations',
      architecture: 'Architecture',
      features: 'Features',
      themes: 'Theme Studio',
      download: 'Download'
    },
    hero: {
      eyebrow: 'Free & Open Source · For Official WuwaTappo v1.0.6 · Windows x64',
      title: 'Lighter, steadier, and smarter desktop pet companion for WuwaTappo',
      desc: 'Wuwatappo_Helper combines a lightweight native .NET 4.x host with precision WebView2 patches. Keep the authentic desktop pet charm while unlocking zero-wakeup idle efficiency, isolated CN/Global sessions, trilingual UI, keyboard/gamepad recording, four live themes, and 3-tier delta updates.',
      ctaDownload: 'Download Now',
      ctaGithub: 'GitHub Repo',
      ctaQQ: 'QQ Group: 1130030892',
      trust1: '100% Free & Open Source',
      trust2: 'Zero Token / Cookie Upload',
      trust3: 'Strict SHA-256 Verification',
      trust4: 'Isolated CN / Global Profiles',
      mockupIdle: '0 Hz When Idle',
      tabAssist: 'Assist',
      tabInput: 'Input',
      tabRoom: 'Rooms',
      tabTheme: 'Themes',
      counterLabel: 'Local Click Balance',
      keyHint: 'Click keys below or press your keyboard to test live theme reactions ✨',
      discoveryBadge: 'Theme Perk',
      teleDelta: 'Delta Patch',
      teleWake: 'Idle Hooks',
      teleDisk: 'Disk Saved'
    },
    metrics: {
      m1Title: 'Idle Timer Wakeups',
      m1Sub: 'Hooks and SDL3 sleep completely when unused, waking in milliseconds on demand',
      m2Title: 'Delta Bandwidth Saved',
      m2Sub: '1.0.6.3 → 1.0.6.4 is just 3.45 MB; pure UI hot-updates run live in ~130 KB',
      m3Title: '4 Themes × 3 Languages',
      m3Sub: 'Default / Aemeath / Denia / Phrolova + Simplified Chinese / Japanese / English',
      m4Title: 'Dual-Region Single EXE',
      m4Sub: 'Streaming Deflate embed + WTDP0001 shared CN/Global binary delta'
    },
    opt: {
      kicker: 'OPTIMIZATIONS VS UPSTREAM',
      title: 'Six Deep Engineering Upgrades Over Upstream WuwaTappo',
      lead: 'More than feature add-ons—engineered from the ground up to cure idle RAM bloat, background wakeups, cache pileup, drift, and messy uninstalls.',
      before: 'Upstream Pain Point',
      after: 'Helper Optimization',
      c1Title: 'Lower Memory & LOH Compaction',
      c1Before: 'Every WebView eagerly pre-decoded the entire shared UI atlas, and large buffers lingered on the .NET Large Object Heap.',
      c1After: 'Disables redundant cross-window preloads, streams Deflate extraction, compacts LOH & trims working set after launch, and lazy-parses locale tables.',
      c2Title: 'On-Demand Input · Zero Idle Wakeups',
      c2Before: 'Always-on global input hooks, high-frequency polling timers, and idle DOM observers burn CPU even while minimized.',
      c2After: 'MouseCapture stops its timer completely (0 Hz) when idle and wakes on demand at 30 Hz (preserving admin game UIPI support); SDL3 exits immediately when idle.',
      c3Title: 'Dual-Region Single File & Auto Cache Purge',
      c3Before: 'Upgrades left stacked runtime copies across versions, while CN and Global regions required separate full binaries.',
      c3After: 'One CN payload plus a tiny WTDP0001 delta serves both regions; startup immediately purges stale runtimes (saving 80–160 MB), legacy leftovers, and old ledgers.',
      c4Title: 'Unified Install Path & Clean Uninstaller',
      c4Before: 'Installer folder and extracted runtime lived in different paths, and uninstalling could leave tray processes running.',
      c4After: 'Setup runs runtime/ directly inside your chosen install folder (with autostart retargeting); uninstaller stops exact WMI PIDs and cleans caches & tasks.',
      c5Title: 'Long-Run Clock Sync & Session Safety',
      c5Before: 'Sleep/resume and transient network drops could desync chest cooldowns or let stale requests clear active tokens.',
      c5After: 'Synchronizes with server clock, delays auto-chest by 5s against races, validates Authorization header before clearing sessions, and fixes probe dedupe stalls.',
      c6Title: '3-Tier Smart Updater & Zero-Restart Hot-UI',
      c6Before: 'Every tiny fix meant manually downloading ~70 MB, restarting the pet, and risking cloud-hang takeover loops.',
      c6After: 'UI fixes hot-swap live in ~130 KB without restarting; binary updates pull tiny WTDP0002 patches (95%+ smaller) and skip exit webhooks during restart.'
    },
    arch: {
      kicker: 'HOW IT WORKS',
      title: 'Clean 4-Layer Architecture Without Touching Native Machine Code',
      lead: 'Select any layer below to inspect the exact modules, security boundaries, and source files powering Wuwatappo_Helper.',
      l1Name: 'Native .NET 4.x Lightweight Host',
      l2Name: 'Loopback HTTP Security Bridge',
      l3Name: 'AST In-Place Brotli Frontend Patches',
      l4Name: '3-Tier Updater & Dynamic Theme Engine',
      readFull: 'Read Full Architecture Specification (ARCHITECTURE.md) ↗',
      layers: {
        host: {
          badge: 'LAYER 01 · NATIVE HOST',
          title: 'Single-File .NET 4.x Shell — Zero %TEMP%\\.net Bloat',
          desc: 'Compiled directly with Windows built-in .NET Framework 4.x as a pure native PE. Launches as asInvoker and invokes ShellExecute for clean UAC consent—never dumping hundreds of MB into %TEMP%\\.net.',
          bullets: [
            'Streams Raw Deflate payloads verified against .meta byte length & SHA-256 without huge LOH arrays.',
            'Setup installs extract runtime/ side-by-side in {app}\\runtime\\; portable builds use %LOCALAPPDATA%\\Wuwatappo_Helper\\runtime.',
            'Runs LOH compaction + SetProcessWorkingSetSize(-1, -1) 1.8s after launching the pet.'
          ],
          files: ['native/ControllerHost.cs', 'native/PayloadDelta.cs', 'native/CacheCleanup.cs', 'native/HelperAutostart.cs']
        },
        bridge: {
          badge: 'LAYER 02 · LOOPBACK BRIDGE',
          title: 'Strictly Gated Loopback HTTP (127.0.0.1:48642)',
          desc: 'Binds exclusively to IPAddress.Loopback with zero external exposure. Every mutating endpoint enforces Tauri Origin checks plus custom headers (X-Wuwa-Action / X-Wuwa-Update).',
          bullets: [
            'Serves pre-encoded /ui.js bytes cached by uiRevision for instant in-memory UI hot-swaps.',
            'Feeds /state (SDL3 gamepads) and /mouse on demand, auto-unhooking to 0 Hz after 750ms idle.',
            'Hosts Range-streamed theme pack assets, local music playback, leaderboard proxy, and DPAPI-encrypted webhooks.'
          ],
          files: ['native/ControllerHost.cs', 'native/MouseCapture.cs', 'native/ThemePackages.cs', 'native/HangBridge.cs']
        },
        inject: {
          badge: 'LAYER 03 · AST BROTLI PATCH',
          title: 'Babel AST Anchored In-Place Brotli Patching',
          desc: 'Leaves upstream native binaries untouched. At build time, Babel AST locates exact frontend anchors, injects domain-organized patches/, and recompresses strictly within upstream Brotli budgets.',
          bullets: [
            'Cleanly modularized into core, i18n, input, room, social, themes, and versions directories.',
            'Heavy interactive panels live on host /ui.js, preserving tight Brotli headroom and enabling hot-reloads.',
            'Lazy-parses English/Japanese dictionaries and disconnects MutationObserver in default Chinese mode.'
          ],
          files: ['patches/versions/v103/build-preview.cjs', 'patches/i18n/helper-locale.js', 'patches/core/counter-guard-runtime.js', 'patches/core/auto-chest-runtime.js']
        },
        update: {
          badge: 'LAYER 04 · UPDATER & THEME ENGINE',
          title: 'Verified 3-Tier Updater + Runtime HSL Theme Remapper',
          desc: 'Anchored on GitHub Releases API official sha256 digests across Hot-UI, WTDP0002 rolling-hash binary deltas, and full-EXE fallback; theming dynamically remaps only warm UI hues.',
          bullets: [
            'Tier 1 Hot-UI: downloads ~130 KB controller-ui.js, verifies SHA-256, and reloads UI live with zero disconnect.',
            'Tier 2 WTDP0002: reconstructs the exact new EXE locally in milliseconds, skipping exit webhook during restart.',
            'Dynamic Theming (theme.js): remaps 12°–58° warm hues to character palettes while preserving item rarity colors.'
          ],
          files: ['native/HelperUpdate.cs', 'scripts/build-helper-patch.cjs', 'scripts/build-helper-hotui.cjs', 'patches/themes/theme.js']
        }
      }
    },
    feat: {
      kicker: 'SIGNATURE FEATURES',
      title: 'Built for Every Desktop Pet Workflow',
      lead: 'From auto-chest claiming and gamepad recording to multiplayer room layout, community leaderboards, and webhooks—toggle only what you want.',
      fAll: 'All Features',
      fAssist: 'Idle & Assist',
      fInput: 'Input & Recording',
      fSocial: 'Multiplayer & Social',
      fSystem: 'Multi-Region & Ecosystem',
      pillLite: 'Full & Lite',
      pillRoom: '100-Room History',
      pillLocal: '100% Local Render',
      c1Title: 'Core Assistants, Auto-Chest & Synthesis Alerts',
      c1Desc: 'Debounced local +10000, auto-refill below 10000, 5s delayed auto-chest claiming, and floating Same-tier (5 dupes) / Upgrade (10 dupes) synthesis badges.',
      c2Title: 'Keyboard / SDL3 Gamepad Overlay & TXT Recorder',
      c2Desc: '26-key, custom 9-key WuWa layout, Xbox / PS / Nintendo / DualSense native rendering with axis calibration, input bubbles, and Ctrl+Alt+F10 recording with APM & TXT export.',
      c3Title: 'Multiplayer Control, Position Memory & Room History',
      c3Desc: 'One-key "Show only myself", per-peer visibility toggles, persistent horizontal / vertical / custom positions, and per-account 100-room history with search, notes & pinning.',
      c4Title: 'Community Leaderboard — Luck Index v2',
      c4Desc: 'Co-developed by Helper × Native with X-Wuwa-Schema: 2 (0–100 Luck Index) and gold/purple/blue/green rarity bars. Strictly opt-in; exposes only nickname and masked UID.',
      c5Title: 'HD Inventory Share PNG & Local Wardrobe Preview',
      c5Desc: 'Generate grouped HD inventory sheets with a rarity pie chart in one click; preview any unowned character, accessory, or 6-slot emote locally without modifying cloud gear.',
      c6Title: 'Isolated CN / Global Sessions & Trilingual UI',
      c6Desc: 'Switch between China (CN) and Global servers in Settings with isolated WebView2 profiles, plus complete Simplified Chinese, Japanese, and English localization.',
      c7Title: 'Open Lifecycle Webhooks, Settings Backup & Token Copy',
      c7Desc: 'ServerChan-compatible webhooks for start, exit, chest (rare drop alerts), and ping—encrypted locally via Windows DPAPI and excluded from JSON backups, plus local Token copy.'
    },
    themes: {
      kicker: 'INTERACTIVE THEME STUDIO',
      title: 'Interactive 4-Theme Live Studio',
      lead: 'Click any theme card below to transform this entire website using Helper’s authentic color system! All .wttheme packs work across v1.0.5.2+ and can also be downloaded directly inside Helper.',
      active: 'Active',
      hslTitle: 'Runtime HSL Hue Remapping Engine',
      hslDesc: 'Instead of duplicating four stylesheets, theme.js remaps only warm cream/brown hues (12°–58°) at runtime—keeping neutrals and Gold/Purple/Blue/Green item rarity colors 100% accurate!',
      rGold: 'Gold · Preserved',
      rPurple: 'Purple · Preserved',
      rBlue: 'Blue · Preserved',
      rGreen: 'Green · Preserved',
      oathName: 'Oathbound Core (BE)',
      oathSub: 'Collect 5 to trigger auto animation',
      echoName: 'Wilted Echo (HE)',
      echoSub: 'Exclusive Hecate guardian drop',
      default: {
        name: 'Default Warm',
        tagline: 'Cream & Warm Brown · Built-In',
        desc: 'Preserves WuwaTappo’s cozy cream-and-amber palette out of the box—clean, timeless, and requires no external theme pack.',
        discovery: 'Original warm cream aesthetic. Switch between all 4 themes anytime from the top bar or studio.',
        bubblePrefix: 'Key'
      },
      aemeath: {
        name: 'Aemeath',
        tagline: 'Sakura Pink & Cyan Sparkle · aemeath.wttheme',
        desc: 'Soft pink paired with glowing cyan highlights, Exostrider mech companion (orbit, hold-to-laser, random greatsword), and Snowfluff local music player.',
        discovery: 'Click the counter star to launch Snowfluff Player; hold input to fire the Exostrider laser.',
        bubblePrefix: '✦ Star'
      },
      denia: {
        name: 'Denia',
        tagline: 'Pearl Lavender & Bubbles · denia.wttheme',
        desc: 'Dreamy pearl lavender & periwinkle tones with birthday cake, Phantom Hand, mimic bubbles, papercut chest alerts, and standalone "Lahai-Roi Blocks" mini-game.',
        discovery: 'Click the counter star to play "Lahai-Roi Blocks" in a dedicated window alongside cake & bubble animations.',
        bubblePrefix: '🫧 Pop'
      },
      phrolova: {
        name: 'Phrolova',
        tagline: 'Beyond Crimson & iPhrolova TV · phrolova.wttheme',
        desc: 'Velvety dark burgundy and crimson atmosphere unlocking "iPhrolova TV" BE/HE story branches, Oathbound Core / Wilted Echo drops, and custom key speech bubbles.',
        discovery: 'Expand "iPhrolova TV" inside Appearance to customize BE/HE branches, drops, and speech bubbles.',
        bubblePrefix: '♦ Echo'
      }
    },
    dl: {
      kicker: 'GET WUWATAPPO HELPER',
      title: 'Download & Join the Community',
      lead: 'Links automatically stay synced with the latest GitHub Release. Exit any running WuwaTappo or older Helper from the system tray before upgrading.',
      mirrorProxy: 'GH-Proxy Mirror (Faster in CN)',
      mirrorGithub: 'GitHub Direct',
      syncStatic: 'Loaded bundled latest release manifest',
      syncLive: 'Synced live with GitHub Latest Release',
      recommended: 'Recommended',
      badgeSetup: 'Installer',
      badgePortable: 'Portable',
      badgeLite: 'Lightweight',
      fullTitle: 'Full Single-File EXE',
      fullDesc: 'Zero-install portable EXE with CN/Global regions, trilingual UI, every feature, 3-tier updater, and in-app theme downloads.',
      btnDownload: 'Download Full EXE',
      setupTitle: 'Windows Setup Installer',
      setupDesc: 'Creates shortcuts, unifies install & runtime folders, stops running processes and cleans caches on uninstall.',
      btnSetup: 'Download Setup',
      portableTitle: 'Portable ZIP Archive',
      portableDesc: 'Full single-file EXE packaged with multilingual READMEs and open-source license notices.',
      btnPortable: 'Download ZIP',
      liteTitle: 'Lite Single-File EXE',
      liteDesc: 'Keeps only +10000, auto-refill, auto-chest, and synthesis alerts—no local HTTP or gamepad service.',
      btnLite: 'Download Lite EXE',
      themeStripTitle: 'Optional Character Theme Packs (compatible across v1.0.5.2+; also downloadable inside Helper)',
      themeStripSub: 'Download offline .wttheme packs via your selected route:'
    },
    comm: {
      qqKicker: 'Player Community',
      qqTitle: 'Join Our QQ Group',
      qqDesc: 'Get instant release announcements, share custom themes & cloud-hang setups, troubleshoot issues, and pitch new feature ideas.',
      qqLabel: 'QQ Group ID',
      qqCopy: 'Copy Group ID',
      qqHint: 'Copy and search 1130030892 in QQ (mobile or desktop) to join',
      ghKicker: 'Open Source & Transparent',
      ghTitle: 'Explore on GitHub',
      ghDesc: 'Browse the full source code, architecture docs, SHA-256 checksums, and release history. Stars, bug reports, translations, and PRs are welcome.',
      ghRepo: 'Visit GitHub ↗',
      ghReleases: 'All Releases',
      ghIssue: 'Report Issue',
      ghDocs: 'Documentation'
    },
    footer: {
      warning: 'Free and open source. For entertainment only. The creators accept no liability for its use.',
      detail: 'Unofficial companion project for WuwaTappo 1.0.6, not affiliated with KURO GAMES. Original executables, characters, accessories, emotes, and assets belong to their respective rights holders. Request a refund immediately if you paid for a copy.',
      arch: 'Architecture',
      changelog: 'Changelog',
      disclaimer: 'Disclaimer'
    },
    toast: {
      qqCopied: 'Copied QQ Group ID 1130030892 — search it in QQ to join!',
      qqFallback: 'Please copy QQ Group ID manually: 1130030892',
      themeSwitched: 'Switched live to "{name}" theme',
      mirrorProxy: 'Switched download route to GH-Proxy mirror',
      mirrorGithub: 'Switched download route to GitHub Direct',
      boosted: 'Simulated +10,000 local balance ✨'
    }
  }
};
