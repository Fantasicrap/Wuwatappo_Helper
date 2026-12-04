<div align="center">

# Wuwatappo_Helper

**鸣潮桌宠 WuwaTappo v1.0.6 的开源免费 Windows 增强工具**  
**Free & Open-Source Windows Companion for WuwaTappo v1.0.6**  
**鳴潮デスクトップマスコット「WuwaTappo v1.0.6」非公式オープンソース拡張ツール**

<p>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.6.3"><img src="https://img.shields.io/badge/Release-v1.0.6.3-orange?style=flat-square" alt="Release v1.0.6.3"></a>
  <img src="https://img.shields.io/badge/WuwaTappo-v1.0.6%20(CN%20%2F%20Global)-blue?style=flat-square" alt="WuwaTappo v1.0.6">
  <img src="https://img.shields.io/badge/Platform-Windows%20x64-0078D6?style=flat-square" alt="Windows x64">
  <img src="https://img.shields.io/badge/Language-简体中文%20%7C%20日本語%20%7C%20English-2ea44f?style=flat-square" alt="Languages">
</p>

> 💡 **点击下方语言栏即可在当前页面直接切换阅读（无需跳转页面）**  
> Click a language bar below to switch inline · 下の言語バーをクリックするとこのページ内で直接切り替えられます

</div>

---

<details open>
<summary><h2>🇨🇳 简体中文（点击展开 / 收起）</h2></summary>

> [!IMPORTANT]
> **完全免费开源，仅供娱乐使用，创作者概不负责。**  
> 本项目为 WuwaTappo 1.0.6 的非官方辅助增强版本，与库洛游戏不存在官方关联；原程序、角色、配件、表情及素材权利归各自权利人所有。若你通过任何渠道付费购得本工具，请立即申请退款。

### ✨ v1.0.6.3 重点更新

- 🌐 **三语完整支持（简体中文 / 日本語 / English）**：首次启动与「设置 → 程序与更新 → 显示语言」现已支持 **日本語**，覆盖官方 1.0.6 原生界面、全部 Helper 控件、排行榜、Webhook、主题交互、拉海洛方块小游戏、国际服登录窗口、录制 TXT 与免责说明。
- ⚡ **三层智能更新引擎（免重启热更 + 增量补丁 + 整包兜底）**：
  - **前端免重启热更新（`*-hotui-*.js`）**：纯界面/前端脚本更新仅约百 KB，下载校验后原地重载，**不关桌宠、不断线、零重启生效**。
  - **二进制增量补丁（`.wtdelta` / `WTDP0002`）**：含底层/内核改动时优先拉取几十 KB ～ 2 MB 差分补丁（较 66 MB 完整包节省 **97%～99.9%** 流量），本机毫秒级合成并核验 SHA-256，更新重启自动跳过退出通知防顶号。
  - **整包自动兜底**：无对应补丁或任意校验异常时自动无缝回退整包下载，支持 GitHub 与 GH-Proxy 下载源。
- 🏆 **社区排行榜欧气榜 v2（Helper × Native 联合开发）**：由核武柒 & Daniel_兔兔联合开发，升级至 `X-Wuwa-Schema: 2`（0–100 欧气指数）并新增金/紫/蓝/绿各品质出货数量与占比条；仅公开游戏昵称与遮罩 UID，绝不上传官方登录 Token、Cuid 或 Cookie。
- 🔔 **开放式生命周期 Webhook / 推送（兼容 ServerChan）**：支持 ServerChan（`sctapi.ftqq.com/...send`）或兼容该格式的第三方 Bot / 云挂机服务，支持 `start`、`exit`、`chest`（开箱出金/紫播报）与 `ping` 连通测试；链接使用 Windows DPAPI 本机加密保存，不随配置导出。
- 🎯 **完整适配官方 WuwaTappo v1.0.6**：兼容国服（CN）与国际服（Global）独立会话、官方原生随机换装/输入随机表情、DualSense 原生输入与过期会话保护。

---

### 📦 下载与安装（v1.0.6.3）

> [!NOTE]
> 启动或升级前，请先从 Windows 系统托盘完全退出正在运行的 WuwaTappo 或旧版 Helper，并确保系统保留 **Microsoft Edge WebView2 Runtime**。

| 发行文件 | 说明 | GitHub 下载 | GH-Proxy 备用 |
| :--- | :--- | :---: | :---: |
| **完整版单文件 EXE** | 推荐：免安装单文件，含国服/国际服、全部功能与在线更新 | [下载 EXE](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3.exe) |
| **轻量版 Lite EXE** | 仅保留基础辅助（`+10000`、低保、自动开箱、合成提醒） | [下载 Lite](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Lite.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Lite.exe) |
| **标准安装程序 Setup** | 自动创建开始菜单/桌面快捷方式与文档目录 | [下载 Setup](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Setup.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Setup.exe) |
| **绿色便携压缩包** | 含完整版单文件、多语言 README 与全套使用文档 | [下载 ZIP](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Portable.zip) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Portable.zip) |
| **SHA-256 校验清单** | 核验全部发布文件完整性 | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/SHA256SUMS.txt) | — |

**可选主题包（所有 v1.0.5.2+ 版本通用，也可在完整版「外观主题」内直接在线下载）：**
- [爱弥斯 `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/aemeath.wttheme) · [达妮娅 `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/denia.wttheme) · [弗洛洛 `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/phrolova.wttheme)

> 查看 [全部历史版本](https://github.com/Fantasicrap/Wuwatappo_Helper/releases) · [完整更新记录](CHANGELOG.md) · [详细使用说明](docs/使用说明.md)

---

### 🧩 完整版 vs 轻量版

| 版本 | 包含功能 |
| :--- | :--- |
| **完整版（Full）** | 国服/国际服双区服独立会话、三语切换、键鼠与手柄映射及 TXT 录制、联机管理/历史房间/位置记忆、图鉴试装、库存分享长图、三套可选主题包（隧者兵装 / 飞行雪绒播放器 / 拉海洛方块 / i弗TV）、社区排行榜、Webhook 推送、配置备份恢复、三层应用内更新 |
| **轻量版（Lite）** | 保留官方桌宠完整功能，仅加入本地 `+10000`、低保自动补点、延迟 5 秒自动开箱、平阶/升阶合成提醒；不启动手柄服务与本地 HTTP 服务 |

---

### 🚀 核心功能一览

- **基础辅助与合成提醒**：本地 `+10000`（带防连点）、余额低于 `10000` 自动低保补点、宝箱到期延迟 5 秒自动领取、平阶（5 重复）/ 升阶（10 重复）独立合成提醒。
- **键鼠与手柄映射及录制**：支持 26 键、可自定义 9 键的「鸣潮专属」、手柄（Xbox / PS / Nintendo / 通用 + SDL3 原生采集与校准）与输入气泡四种模式，支持 `Ctrl+Alt+F10` 录制、APM 摘要复制与 TXT 导出。详见 [手柄使用说明](docs/手柄使用说明.md)。
- **联机管理与历史房间**：快捷键「仅显示自己」、逐人显隐、横排/纵排/自定义位置记忆、按账号保存最近 100 个历史房间（支持搜索、备注与置顶）。详见 [联机位置记忆](docs/联机位置记忆.md)。
- **库存分享长图与图鉴试装**：一键生成按角色/配件/表情分组的高清库存长图（含稀有度占比饼图与官方参考概率）；本地图鉴试装支持随时预览任意装扮与六槽表情。详见 [库存稀有度](docs/库存稀有度.md) · [图鉴试装](docs/图鉴试装.md)。
- **外观主题与专属互动**：支持在设置内直接在线下载、导入或卸载主题包，均支持自定义面板背景与署名展示。详见 [主题说明](docs/主题.md) · [i弗TV 说明](docs/i弗TV.md)：
  - **爱弥斯**：小爱粉配色、装备爱弥斯触发「隧者兵装」伴飞/激光/大剑动效、点击计数栏星星打开「飞行雪绒播放器」（支持本地音乐文件夹、音量与播放模式）。
  - **达妮娅**：珍珠雾紫配色、生日蛋糕、虚质之手、拟态泡泡、剪纸小人宝箱提醒，以及独立窗口小游戏「拉海洛方块」。
  - **弗洛洛**：彼岸绯红配色、专属「i弗TV」（BE/HE 动画分支、缚誓之核掉落与拾取、自定义按键台词气泡）。
- **配置备份、Token 工具与按需运行**：支持一键导出/导入本地设置 JSON（严格不含登录凭据）；提供纯本地剪贴板 Token 复制按钮；收起映射与隐藏桌宠时自动按需降耗并定期清理旧版缓存。详见 [按需运行优化说明](docs/按需运行优化说明.md)。

> **导出文件默认位置**：录制的 TXT 与库存分享 PNG 均走 WebView2 下载通道，默认保存在 Windows「下载」文件夹（`%USERPROFILE%\Downloads`）。

---

### 🛠️ 从本地原件自行构建

仓库仅包含补丁与打包脚本，不提交官方解包代码、素材或任何账号数据。构建前请准备已核验的官方原件：

```text
WuwaTappo.exe 1.0.6
SHA-256: 6bd0f9411dcbe44a54911a708cb2f792a5afa22c1a6f0f86d9ee10555074bd96
```

```powershell
# 1. 生成国服 / 国际服 / Lite 载荷
node patches/v103/build-preview.cjs --v106
node patches/v103/build-preview.cjs --v106 --global
node patches/v103/build-preview.cjs --v106 --lite

# 2. 编译完整版与 Lite 版单文件 EXE（需 Windows .NET Framework 4.x csc.exe 与 SDL3 3.4.18 x64）
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<SDL3.dll 路径>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite

# 3. 打包安装程序、便携 ZIP 与 SHA256SUMS.txt（需 Inno Setup 6）
pwsh -File scripts/package.ps1 -IsccPath "<ISCC.exe 路径>" -OutputDirectory dist\out

# 4. 可选：为新版本生成二进制增量补丁 (.wtdelta) 或前端免重启热更新包 (-hotui-)
node scripts/build-helper-patch.cjs "<旧版.exe>" "<新版.exe>" "dist\out\Wuwatappo_Helper-<新版>-from-<旧版>.wtdelta"
node scripts/build-helper-hotui.cjs "<新版>" "<旧EXE版>" dist\out
```

详见 [免责声明](DISCLAIMER.txt) 与 [第三方说明](THIRD_PARTY_NOTICES.md)。

</details>

---

<details>
<summary><h2>🇯🇵 日本語（クリックで展開 / 折りたたみ）</h2></summary>

> [!IMPORTANT]
> **完全無料・オープンソース。娯楽目的専用であり、制作者は一切の責任を負いません。**  
> 本プロジェクトは『鳴潮』デスクトップマスコット「WuwaTappo 1.0.6」の非公式補助改変版であり、KURO GAMES とは一切の公式関係がありません。オリジナルプログラム・キャラクター・アクセサリー・スタンプ・その他素材の権利は各権利者に帰属します。有料で購入された場合は直ちに販売元へ返金を申請してください。

### ✨ v1.0.6.3 の主な新機能

- 🌐 **3言語フル対応（簡体字中国語 / 日本語 / 英語）**：初回起動時の言語選択および「設定 → アプリと更新 → 言語」で **日本語** を選択可能に。公式 1.0.6 の日本語 UI に加え、Helper の全メニュー・ランキング・Webhook・テーマ演出・ミニゲーム「ラハイロイ・ブロック」・グローバル版ログイン画面・操作記録 TXT・免責事項まで完全日本語化しました。
- ⚡ **3段階スマートアップデートエンジン（再起動不要ホット更新 + 差分パッチ + フル版フォールバック）**：
  - **UI ホットアップデート（`*-hotui-*.js`）**：UI・スクリプトのみの変更時は約 130 KB をダウンロード・SHA-256 検証し、**アプリを再起動せず・公式接続を切らずに即時反映**。
  - **バイナリ差分パッチ（`.wtdelta` / `WTDP0002`）**：ネイティブコード変更時は数十 KB ～ 2 MB の差分のみ取得（フル約 66 MB 比 **97%～99.9% 削減**）し、ローカルでミリ秒合成＆SHA-256 検証。更新再起動時は終了 Webhook を自動スキップしクラウド放置との競合を防止。
  - **自動フォールバック**：対応パッチが無い場合や検証失敗時は自動でフル版 EXE ダウンロードに切り替え（GitHub / GH-Proxy 対応）。
- 🏆 **コミュニティランキング Luck Index v2（Helper × Native 共同開発）**：`X-Wuwa-Schema: 2`（0–100 の幸運指数）に対応し、金・紫・青・緑のレア度内訳バーを表示。公開されるのはゲームニックネームと伏せ字 UID のみで、公式ログイン Token・Cuid・Cookie は一切送信しません。
- 🔔 **汎用ライフサイクル Webhook / 通知（ServerChan 互換）**：ServerChan や互換 Bot・外部連携サービスへ `start` / `exit` / `chest`（宝箱開封通知） / `ping` を送信可能。URL は Windows DPAPI でローカル暗号化され、設定エクスポートには含まれません。
- 🎯 **公式 WuwaTappo v1.0.6 完全対応**：中国版（CN）・グローバル版（Global）の独立セッション切替、公式ランダム着せ替え／入力連動ランダムスタンプ、DualSense ネイティブ入力に完全対応。

---

### 📦 ダウンロードと導入（v1.0.6.3）

> [!NOTE]
> 起動または更新前に、タスクバー通知領域（システムトレイ）から既存の WuwaTappo / 旧版 Helper を完全に終了してください。**Microsoft Edge WebView2 Runtime** が必要です。

| 配布ファイル | 説明 | GitHub | GH-Proxy ミラー |
| :--- | :--- | :---: | :---: |
| **フル版 単体 EXE** | おすすめ：インストール不要、全機能・CN/Global・アプリ内更新対応 | [EXE を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3.exe) |
| **軽量版 Lite EXE** | 基本補助（`+10000`・自動補充・自動宝箱開封・合成通知）のみ | [Lite を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Lite.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Lite.exe) |
| **インストーラー Setup** | スタートメニュー／デスクトップショートカットを自動作成 | [Setup を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Setup.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Setup.exe) |
| **ポータブル ZIP** | フル版 EXE・多言語 README・ドキュメント同梱 | [ZIP を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Portable.zip) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Portable.zip) |
| **SHA-256 チェックサム** | 全配布ファイルの整合性検証用 | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/SHA256SUMS.txt) | — |

**任意テーマパック（v1.0.5.2 以降すべて共通・アプリ内「外観テーマ」から直接オンライン取得も可能）：**
- [エイメス `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/aemeath.wttheme) · [ダーニャ `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/denia.wttheme) · [フローヴァ `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/phrolova.wttheme)

> [過去の全リリース](https://github.com/Fantasicrap/Wuwatappo_Helper/releases) · [更新履歴 (CHANGELOG)](CHANGELOG.md) · [単独の日本語 README](README.ja.md)

---

### 🧩 フル版 vs Lite 版

| エディション | 機能内容 |
| :--- | :--- |
| **フル版（Full）** | CN / Global 独立セッション、3言語対応、キーボード・コントローラー入力表示＆TXT 記録、マルチ管理・ルーム履歴・配置記憶、図鑑ローカル試着、所持品ロング画像シェア、3種テーマパック（エクソストライダー兵装／スノーフラッフ音楽プレーヤー／ラハイロイ・ブロック／フローヴァTV）、コミュニティランキング、Webhook 通知、設定バックアップ＆復元、3段階アプリ内更新 |
| **軽量版（Lite）** | 公式機能に加え、ローカル `+10000`・自動補充・5秒遅延自動宝箱開封・同レア度／上位合成通知のみを搭載（コントローラーサービスやローカル HTTP サーバーを起動しない省リソース構成） |

---

### 🚀 主な機能

- **クイック補助＆合成通知**：ローカルクリック `+10000`（連打防止付き）、残数 10,000 未満時の自動補充、宝箱解放 5 秒後の自動受取、重複 5 個（同レア度）／10 個（上位）合成通知。
- **デスクトップ入力表示＆操作記録**：26キー・カスタマイズ可能な「鳴潮専用 9 キー」・コントローラー（Xbox / PS / Nintendo / 汎用 SDL3 ＆ キャリブレーション）・入力吹き出しの 4 モード。`Ctrl+Alt+F10` で記録開始／終了、APM サマリーコピーと TXT 出力に対応。
- **マルチ管理＆ルーム履歴**：「自分のみ表示」ショートカット、個別表示／非表示、横並び／縦並び／カスタム位置記憶、アカウント別直近 100 件のルーム履歴（検索・メモ・ピン留め対応）。
- **所持品シェア＆図鑑試着**：キャラクター・アクセサリー・スタンプ別にまとめたロング PNG 画像を出力（レア度円グラフ＆公式確率比較付き）。図鑑試着では未所持を含む外観と最大 6 枠のスタンプをローカルで自由に試着可能。
- **外観テーマ＆専用演出**（各テーマでカスタムパネル背景設定・オンライン取得／アンインストールに対応）：
  - **エイメス（Aemeath）**：ソフトピンク配色、装備時の「エクソストライダー兵装」随伴飛行／レーザー／大剣演出、カウンター星アイコンから開く「スノーフラッフ・プレーヤー」（ローカル音楽フォルダ・音量・リピート／シャッフル対応）。
  - **ダーニャ（Denia）**：パールバイオレット配色、バースデーケーキ、虚質の手、擬態シャボン玉、切り紙人形の宝箱通知、独立ウィンドウのミニゲーム「ラハイロイ・ブロック」。
  - **フローヴァ（Phrolova）**：彼岸クリムゾン配色、専用「フローヴァTV」（BE/HE 演出分岐・誓いの核ドロップ＆回収・キー別カスタムセリフ吹き出し）。
- **設定バックアップ＆省メモリ運用**：ログイン情報を一切含まない設定 JSON のエクスポート／インポート、ローカルクリップボード専用 Token コピー、非表示時のオンデマンド省メモリ＆旧キャッシュ自動清掃。

> **出力ファイルの保存先**：操作記録 TXT および所持品 PNG は WebView2 のダウンロード機能を利用するため、既定では Windows の「ダウンロード」フォルダ（`%USERPROFILE%\Downloads`）に保存されます。

---

### 🛠️ ソースからのビルド

Windows 上で検証済みの公式 `WuwaTappo.exe` 1.0.6（SHA-256: `6bd0f9411dcbe44a54911a708cb2f792a5afa22c1a6f0f86d9ee10555074bd96`）、Node.js 22+、PowerShell、.NET Framework 4.x `csc.exe`、SDL3 3.4.18 x64、Inno Setup 6 を用いてビルドできます。詳細は [免責事項](DISCLAIMER.txt) および [サードパーティ表記](THIRD_PARTY_NOTICES.md) をご覧ください。

</details>

---

<details>
<summary><h2>🇺🇸 English（Click to expand / collapse）</h2></summary>

> [!IMPORTANT]
> **Free and open source. For entertainment only. The creators accept no liability for its use.**  
> This is an unofficial Windows companion modification for WuwaTappo 1.0.6 and is not affiliated with KURO GAMES. Original executables, characters, accessories, emotes, and assets belong to their respective rights holders. If you paid for a copy, request a refund from the seller immediately.

### ✨ What's New in v1.0.6.3

- 🌐 **Full Trilingual UI (`简体中文` / `日本語` / `English`)**: Added complete **Japanese** support alongside Simplified Chinese and English across the first-launch picker, Settings → Language, official 1.0.6 menus, all Helper panels, Community Leaderboard, Webhook UI, theme interactions, Lahai-Roi Blocks mini-game, Global sign-in window, recording TXT exports, and Disclaimer.
- ⚡ **Three-Tier In-App Update Engine (Zero-Restart Hot-UI + Binary Delta + Full Fallback)**:
  - **Zero-Restart UI Hot-Update (`*-hotui-*.js`)**: Pure UI/JS updates download ~130 KB, verify GitHub's official SHA-256 digest, and reload the panel live **without closing the desktop pet or dropping your session**.
  - **Incremental Binary Patch (`.wtdelta` / `WTDP0002`)**: Code/binary updates download a tiny block-copy + Deflate patch (tens of KB to ~2 MB instead of ~66 MB — **97%–99.9% bandwidth saved**), reconstruct the new EXE locally in milliseconds with strict SHA-256 verification, and skip the `exit` webhook during update restarts.
  - **Seamless Full-EXE Fallback**: Automatically falls back to downloading the full executable whenever no matching patch exists or verification fails, supporting both GitHub and GH-Proxy mirrors.
- 🏆 **Community Leaderboard — Luck Index v2 (Helper × Native)**: Co-developed by 核武柒 & Daniel_兔兔. Upgraded to `X-Wuwa-Schema: 2` (0–100 Luck Index) with a gold/purple/blue/green rarity count ratio bar. Only game nicknames and masked UIDs are shown publicly; official login tokens, Cuid, and cookies are never uploaded.
- 🔔 **Open Lifecycle & Chest Webhook (ServerChan-Compatible)**: Enter a ServerChan (`sctapi.ftqq.com/...send`) or compatible third-party webhook URL to emit `start`, `exit`, `chest`, and `ping` events. URLs are encrypted locally via Windows DPAPI and excluded from config exports.
- 🎯 **Full Official WuwaTappo v1.0.6 Support**: Isolated China (CN) and Global sessions, official random outfit & input-triggered random emote support, native DualSense input, and stale-session protection.

---

### 📦 Download & Installation (v1.0.6.3)

> [!NOTE]
> Exit WuwaTappo or any older Helper from the Windows system tray before launching or upgrading. Keep **Microsoft Edge WebView2 Runtime** installed.

| Artifact | Description | GitHub | GH-Proxy Mirror |
| :--- | :--- | :---: | :---: |
| **Full Single-File EXE** | Recommended: portable single EXE with all features, CN/Global, and in-app updates | [Download EXE](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3.exe) |
| **Lite Single-File EXE** | Lightweight build with only quick actions (`+10000`, auto-refill, auto-chest, synthesis alerts) | [Download Lite](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Lite.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Lite.exe) |
| **Windows Setup Installer** | Standard installer with Start Menu / Desktop shortcuts and documentation | [Download Setup](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Setup.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Setup.exe) |
| **Portable ZIP** | Full EXE bundled with multilingual READMEs and full documentation | [Download ZIP](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Portable.zip) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/Wuwatappo_Helper-1.0.6.3-Portable.zip) |
| **SHA-256 Checksums** | Verify integrity of every release file | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/SHA256SUMS.txt) | — |

**Optional Theme Packs (compatible across all v1.0.5.2+ releases; also downloadable directly inside Appearance themes):**
- [Aemeath `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/aemeath.wttheme) · [Denia `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/denia.wttheme) · [Phrolova `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.3/phrolova.wttheme)

> [All Releases](https://github.com/Fantasicrap/Wuwatappo_Helper/releases) · [Changelog](CHANGELOG.md) · [Standalone English README](README.en.md)

---

### 🧩 Full vs Lite Edition

| Edition | Features |
| :--- | :--- |
| **Full** | Isolated CN / Global accounts, trilingual UI, keyboard & SDL3 controller displays + TXT recording, multiplayer room history & saved pet positions, local Collection previews, inventory sharing PNGs, 3 optional theme packs (Exostrider Armament, Snowfluff Player, Lahai-Roi Blocks, Phrolova TV), Community Leaderboard, ServerChan-compatible Webhook, settings backup/restore, and three-tier in-app updates |
| **Lite** | Original pet plus local `+10000` top-up, optional automatic refill, 5-second delayed auto-chest claiming, and same-rarity / upgrade synthesis alerts — without running the controller service or local HTTP host |

---

### 🚀 Core Features

- **Chests & Synthesis**: Auto-open chests 5 seconds after they unlock, plus independent switches for same-rarity (5 duplicates) and rarity-upgrade (10 duplicates) synthesis alerts.
- **Input Display & Recording**: Switch between 26-letter QWERTY, customizable 9-key Wuthering Waves layout, SDL3 controller overlay (Xbox / PS / Nintendo / Generic with full calibration), or compact input bubbles. Press `Ctrl+Alt+F10` to record, copy APM summaries, and export TXT logs.
- **Multiplayer & Room History**: Toggle self-only visibility, hide individual peers, arrange pets horizontally/vertically or keep custom positions, and search/note/pin up to 100 recent rooms per account.
- **Inventory Sharing & Collection Previews**: Export grouped inventory PNGs with rarity breakdown charts vs official rates; preview any character, accessory, and 6-slot emote bar locally without modifying cloud state.
- **Optional Themes**: Download, import, or uninstall `.wttheme` packs directly in Settings, each with custom panel backgrounds and asset credits:
  - **Aemeath**: Soft pink palette, Exostrider Armament companion effects, and the Snowfluff music player (with local music folder persistence, volume, and repeat/shuffle modes).
  - **Denia**: Pearl-violet palette, birthday cake, void hand, mimic bubbles, paper-figure chest alerts, and the standalone Lahai-Roi Blocks mini-game.
  - **Phrolova**: Crimson palette, Phrolova TV (BE/HE branches, Oathbound Core drops, and custom key-bound dialogue bubbles).
- **Backup, Local Token Copy & Low-Footprint Runtime**: Export/import local Helper preferences as JSON (strictly excluding sign-in credentials), copy the local login token directly to clipboard without uploading, and automatically unload hidden resources and prune outdated caches.

> **Export Location**: Recorded TXT files and inventory PNGs save to WebView2's download folder (by default Windows **Downloads**, `%USERPROFILE%\Downloads`).

---

### 🛠️ Build from Source

Requires Windows, Node.js 22+, PowerShell, .NET Framework 4.x `csc.exe`, verified official `WuwaTappo.exe` 1.0.6 (`SHA-256: 6bd0f9411dcbe44a54911a708cb2f792a5afa22c1a6f0f86d9ee10555074bd96`), SDL3 3.4.18 x64, and Inno Setup 6. See [Disclaimer](DISCLAIMER.txt) and [Third-Party Notices](THIRD_PARTY_NOTICES.md).

</details>
