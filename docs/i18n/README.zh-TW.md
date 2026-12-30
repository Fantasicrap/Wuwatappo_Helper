<div align="center">

# Wuwatappo_Helper

**《鳴潮》桌寵 WuwaTappo v1.0.7 的免費開放原始碼 Windows 增強工具**

<p>
  <a href="../../README.md"><img src="https://img.shields.io/badge/🇨🇳_简体中文-切换-555555?style=for-the-badge" alt="简体中文"></a>
  <a href="README.zh-TW.md"><img src="https://img.shields.io/badge/繁體中文-閱讀中-2ea44f?style=for-the-badge" alt="繁體中文"></a>
  <a href="README.ja.md"><img src="https://img.shields.io/badge/🇯🇵_日本語-切り替え-555555?style=for-the-badge" alt="日本語"></a>
  <a href="README.ko.md"><img src="https://img.shields.io/badge/한국어-전환-555555?style=for-the-badge" alt="한국어"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/🇺🇸_English-Switch-555555?style=for-the-badge" alt="English"></a>
</p>

<p>
  <a href="https://fantasicrap.github.io/Wuwatappo_Helper/"><img src="https://img.shields.io/badge/Website-專案官網-df639c?style=flat-square" alt="Website"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.7.2"><img src="https://img.shields.io/badge/Release-v1.0.7.2-orange?style=flat-square" alt="Release v1.0.7.2"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases"><img src="https://img.shields.io/badge/WuwaTappo-v1.0.7%20(CN%20%2F%20Global)-blue?style=flat-square" alt="WuwaTappo v1.0.7"></a>
  <a href="../../DISCLAIMER.txt"><img src="https://img.shields.io/badge/Platform-Windows%20x64-0078D6?style=flat-square" alt="Windows x64"></a>
  <a href="../README.md"><img src="https://img.shields.io/badge/Docs-文件中心-0969da?style=flat-square" alt="Docs"></a>
  <a href="../../ARCHITECTURE.md"><img src="https://img.shields.io/badge/Architecture-技術架構-1f883d?style=flat-square" alt="Architecture"></a>
  <a href="https://fantasicrap.github.io/Wuwatappo_Helper/#download"><img src="https://img.shields.io/badge/QQ%20群組-1130030892-12B7F5?style=flat-square" alt="QQ Group 1130030892"></a>
  <a href="../../CHANGELOG.md"><img src="https://img.shields.io/badge/Changelog-更新紀錄-6f42c1?style=flat-square" alt="Changelog"></a>
</p>

</div>

> [!IMPORTANT]
> **免費開放原始碼，僅供娛樂。創作者概不負責。**
> 從 1.0.7.1 升級時，請先從系統匣退出舊版，再下載完整程式或安裝包。本次不提供差分更新。
>
> 本專案為 WuwaTappo 1.0.7 的非官方增強工具，與庫洛遊戲無官方關係。原始程式、角色、配件、表情與素材的權利歸各權利人所有。若你曾付費購買本工具，請立即向賣方申請退款。

## 🌐 Helper 顯示語言

| 版本 | 可選語言 |
| :--- | :--- |
| [v1.0.7.2 正式版](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.7.2) | 简体中文、**繁體中文**、日本語、**한국어**、English |

首次啟動時選擇語言，之後可在「設定 → 程式與更新 → 顯示語言」變更。v1.0.6.6 的中國服、國際服及 Lite 版均可選擇繁體中文與韓文。切換官網或 README 的語言不會變更桌寵設定。

**Lite 伺服器選擇**。中國服請使用 `Wuwatappo_Helper-1.0.7.2-Lite.exe`，國際服請使用 `Wuwatappo_Helper-1.0.7.2-Lite-Global.exe`，透過內建 WebView2 登入。兩款 Lite 均只提供基礎輔助，無法在程式內切換伺服器。變更顯示語言不會切換伺服器。

## v1.0.7.2 更新內容

v1.0.7.2 中國大陸服完整版可檢視所有登入裝置。虛擬機自動接手需先部署並配對相容的 TappoHang 伺服器。

## v1.0.7.1 更新內容

- 支援 WuwaTappo 1.0.7 的裝置管理。裝置休眠後會暫停自動開箱、補點與合成。
- 拖曳視窗邊角或使用 Ctrl 加滾輪等比例縮放面板。按 Ctrl + 0 還原大小。面板會記住位置和尺寸。
- 背包可完整顯示兩排圖示。背包或圖鑑缺圖時會重新檢查官方外觀目錄。新外觀的取得資格由官方決定。
- 完整版與 Lite 的執行檔案都會解壓縮到啟動程式旁的 `runtime` 資料夾。請選擇可寫入的目錄。

## ✨ v1.0.6.7 新增功能（完整版專屬）

- **合成頁一鍵批次合成**：長時間掛機累積大量重複素材後，可直接一鍵批次合成（沿用原版規則，每種收集物保留 1 個），串行節流並可隨時停止；預設首次彈出輕量預覽確認（可勾選低→高級聯、僅平階頂階與「以後不再提示」，並可於設定中恢復）。
- **多產物自適應展開與合成紀錄**：1 件保留原版置中特效，2–3 件橫向三圓依序彈出，4 件以上切換為緊湊展開牆；左側新增「合成紀錄」，依帳號本機記錄消耗素材與獲得物品（區分一鍵批次 / 背景自動 / 手動單次，含 `NEW` 標記）。
- **背景自動合成守護**：在「設定 → 基礎與掛機」可開啟滿 10 重複自動升階、滿 5 頂階重複（金色角色 / 紫色配件 / 紫色表情）自動平階，以及「頂階全圖鑑集齊後自動略過平階」；預設關閉並與手動操作互斥。

## v1.0.6.6 正式版新增設定

以下兩項僅在完整版提供，預設皆關閉。

- **設定 → 桌面與遊戲模式 → 省資源模式**。隱藏桌寵時暫停愛彌斯和達妮婭的部分待機動畫，計數、連線及自動開箱照常運作。
- **庫存 → 庫存分享 → 低記憶體匯出**。將長圖分成較短的圖片儲存，保留原本的寬度與畫質。僅在目前的庫存頁面生效。

---

## ✨ 歷史更新 · v1.0.6.5

- 🏆 **退出社群排行榜後可重新加入（v1.0.6.5）**。退出時會保留本機憑證，避免再次加入時誤觸無憑證復原的冷卻限制。點選「同意並參與／重新啟用」後，首次同步會帶上 `rejoin: true` 並立即恢復排名。`401` 訊息會區分冷卻期間（等候一天或聯絡管理員允許重新領取）、網路復原次數限制與伺服器停用自動復原。搭配新版排行榜伺服器，可在 Helper 與 WuwaTappoNative 之間切換並沿用歷史資料。
- 🪶 **降低資源用量並改善安裝、移除流程（v1.0.6.4 起）**。Setup 將主程式與 `runtime/` 放在同一安裝目錄，移除時結束殘留程序並清理快取及受管理的自動啟動工作。安裝套件已精簡。閒置時鍵鼠計時器不喚醒系統，簡中模式不配置翻譯詞表記憶體並暫停 DOM 監聽。主程式會縮減工作集並清理過期的執行階段檔案。
- 🌐 **正式版提供簡體中文、日文、英文**。日文介面沿用官方 1.0.6 的原生選單，並涵蓋首次啟動、設定、Helper 控制項、排行榜、Webhook、主題互動台詞、拉海洛方塊、國際服登入視窗、錄製的 TXT 及免責聲明。
- ⚡ **三種更新方式**
  - **介面熱更新（`*-hotui-*.js`）**。只有介面或前端指令碼變更時，下載量約數百 KB。驗證後直接重新載入，無須關閉桌寵、離線或重新啟動。
  - **二進位差異更新（`.wtdelta` / `WTDP0002`）**。核心程式有變更時優先下載差異檔。`1.0.6.4 → 1.0.6.5` 約 **1.94 MB**，節省 **97.1%** 流量。`1.0.6.3 → 1.0.6.5` 約 **3.24 MB**。本機重建程式後驗證 SHA-256，因更新而重新啟動時會略過退出 Webhook，防止雲端掛機服務重複登入。
  - **完整套件**。找不到適用的差異檔或驗證失敗時，自動改為下載完整套件。可用 GitHub 或 GH-Proxy。
- 🏆 **社群排行榜「歐氣榜」 v2（Helper × Native）**。由核武柒與 Daniel_兔兔 共同開發。採用 `X-Wuwa-Schema: 2`，顯示 0–100 的歐氣指數，以及金、紫、藍、綠品質的取得數量與比例。僅公開遊戲暱稱與部分遮蔽的 UID，不上傳官方登入 Token、Cuid 或 Cookie。
- 🔔 **Webhook 通知**。可接入 ServerChan（`sctapi.ftqq.com/...send`）及相容的第三方機器人或雲端掛機服務。支援 `start`、`exit`、`chest`（開箱獲得金色或紫色物品）及 `ping` 連線測試。網址透過 Windows DPAPI 在本機加密儲存，匯出設定時不會包含網址。

---

## 📦 下載與安裝（v1.0.7.2）

> [!NOTE]
> 啟動或升級前，請從 Windows 系統匣完全結束 WuwaTappo 或舊版 Helper，並確認已安裝 **Microsoft Edge WebView2 Runtime**。

| 發行檔案 | 說明 | GitHub 下載 | GH-Proxy 備用 |
| :--- | :--- | :---: | :---: |
| **完整版單一 EXE** | 推薦。免安裝，含中國服、國際服、完整功能及線上更新 | [下載 EXE](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2.exe) | [備用下載](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2.exe) |
| **中國服 Lite EXE** | 保留 `+10000`、自動補點、自動開箱及合成提醒 | [下載 Lite](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite.exe) | [備用下載](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite.exe) |
| **國際服 Lite EXE** | 相同的基礎輔助，內建 WebView2 國際服登入 | [下載 Lite Global](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite-Global.exe) | [備用下載](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite-Global.exe) |
| **標準安裝程式 Setup** | 統一安裝及執行目錄、自動建立捷徑、支援完整移除 | [下載 Setup](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Setup.exe) | [備用下載](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Setup.exe) |
| **免安裝壓縮檔** | 含完整版 EXE、多語 README 與開放原始碼授權聲明 | [下載 ZIP](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Portable.zip) | [備用下載](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Portable.zip) |
| **SHA-256 驗證清單** | 檢查所有發行檔案的完整性 | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/SHA256SUMS.txt) | — |

**選用主題包**適用於 v1.0.5.2 及後續版本，也可以在完整版的「外觀主題」中下載。
[愛彌斯 `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/aemeath.wttheme) · [達妮婭 `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/denia.wttheme) · [弗洛洛 `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/phrolova.wttheme)

---

## 🧩 完整版與輕量版（v1.0.7.2）

| 版本 | 提供功能 |
| :--- | :--- |
| **完整版（Full）** | 中國服與國際服分開登入、五種顯示語言、鍵鼠與控制器對應及 TXT 錄製、連線管理、歷史房間、位置記憶、圖鑑試裝、庫存分享長圖、三套選用主題包（隧者兵裝、飛行雪絨播放器、拉海洛方塊、i弗TV）、社群排行榜、Webhook 通知、設定備份與還原、三種程式內更新方式 |
| **輕量版（Lite）** | 保留官方桌寵的完整功能，另提供本機 `+10000`、低於門檻自動補點、延遲 5 秒自動開箱、平階與升階合成提醒。不啟動控制器服務或本機 HTTP 服務 |

---

## 🚀 主要功能

- **基礎輔助與合成提醒**。本機 `+10000` 有防連點機制，餘額低於 `10000` 時自動補點。寶箱倒數結束 5 秒後自動領取。平階（5 件重複）與升階（10 件重複）合成提醒可分開設定。
- **鍵鼠與控制器對應及錄製**。可切換 26 鍵、自訂 9 鍵的「鳴潮專屬」、控制器和輸入泡泡四種模式。支援 Xbox、PS、Nintendo 及通用控制器，透過 SDL3 原生擷取輸入與校正。可按 `Ctrl+Alt+F10` 錄製、複製 APM 摘要及匯出 TXT。詳見[控制器使用說明](../guides/手柄使用说明.md)。
- **連線管理與歷史房間**。可用快捷鍵「僅顯示自己」，也能逐一顯示或隱藏玩家。記住橫排、直排及自訂位置。每個帳號保留最近 100 個房間，可搜尋、新增備註與置頂。詳見[連線位置記憶](../guides/联机位置记忆.md)。
- **庫存分享長圖與圖鑑試裝**。依角色、配件與表情產生高解析度長圖，包含稀有度比例圓餅圖及官方參考機率。圖鑑可在本機預覽任意裝扮與六個表情欄位。詳見[庫存稀有度](../guides/库存稀有度.md)與[圖鑑試裝](../guides/图鉴试装.md)。
- **外觀主題與專屬互動**。在設定內下載、匯入或移除主題包。各主題皆可自訂面板背景與署名。詳見[主題說明](../guides/主题.md)及 [i弗TV 說明](../guides/i弗TV.md)。
  - **愛彌斯**。粉色主題。裝備愛彌斯可觸發「隧者兵裝」伴飛、雷射及大劍動畫。點選計數列的星星即可開啟「飛行雪絨播放器」，可指定本機音樂資料夾、調整音量與播放模式。
  - **達妮婭**。珍珠霧紫配色，搭配生日蛋糕、虛質之手、擬態泡泡、剪紙小人寶箱提醒與獨立視窗小遊戲「拉海洛方塊」。
  - **弗洛洛**。彼岸緋紅配色與專屬「i弗TV」，包含 BE／HE 動畫分支、縛誓之核掉落與拾取、自訂按鍵台詞泡泡。
- **設定備份、Token 工具與資源管理**。可匯出或匯入本機設定 JSON，不含登入憑證。可將 Token 複製到本機剪貼簿。閒置時停止輪詢並自動清理過期快取。詳見[按需執行最佳化說明](../dev/按需运行优化说明.md)。

> **匯出檔案位置**。錄製的 TXT 與庫存分享 PNG 會透過 WebView2 下載，預設存放在 Windows「下載」資料夾（`%USERPROFILE%\Downloads`）。

---

## 📚 文件與專案結構

| 入口 | 適用對象 | 內容 |
| :--- | :--- | :--- |
| [📖 文件中心 (`docs/README.md`)](../README.md) | 所有使用者 | 使用手冊、疑難排解與歷史彙整 |
| [🏗️ 技術架構 (`ARCHITECTURE.md`)](../../ARCHITECTURE.md) | 開發者 | 系統拓撲圖、C# 主程式、WebView2 注入與更新機制 |
| [🤝 貢獻與建置指南 (`CONTRIBUTING.md`)](../../CONTRIBUTING.md) | 開發者 | 環境設定、編譯、打包、測試及 PR 規範 |
| [📝 完整更新紀錄 (`CHANGELOG.md`)](../../CHANGELOG.md) | 所有使用者 | 各版本變更詳情 |

<details>
<summary><b>📁 檢視儲存庫目錄結構</b></summary>

```text
Wuwatappo_Helper/
├── native/              # Windows .NET 4.x 主程式、生命週期、本機 HTTP、SDL3、差異更新、主題、排行榜與 Webhook
├── patches/             # 依功能劃分的 WebView2 前端增強模組
│   ├── core/            # 基礎輔助、自動開箱、設定分組、更新介面、按需執行與備份
│   ├── i18n/            # 五種語言的執行模組與按需載入的詞表
│   ├── input/           # 鍵鼠與控制器對應面板、自訂快捷鍵與輸入錄製
│   ├── room/            # 歷史房間、位置記憶與玩家顯示控制
│   ├── social/          # 社群排行榜、庫存長圖、圖鑑試裝與互動動畫
│   ├── themes/          # 愛彌斯、達妮婭、弗洛洛主題及拉海洛方塊
│   ├── assets/          # 開放原始碼的自繪圖示與提示詞素材
│   └── versions/        # 官方 v103 至 v106 符號對應與 AST 注入器
├── scripts/             # 建置、打包、產生差異更新檔與熱更新檔、發行驗證
├── installer/           # Inno Setup 6 安裝與移除
├── tests/               # 單元測試、Playwright 介面測試、主程式、更新與安裝套件驗證及測試資料
├── docs/                # 使用指南、開發文件、多語 README、歷史彙整
├── site/                # GitHub Pages 官網、四套即時主題、五種語言與發行版同步
└── .github/             # Issue 與 PR 範本、發行驗證及 Pages 工作流程
```

</details>

<details>
<summary><b>🛠️ 使用官方原始檔在本機建置</b></summary>

儲存庫只含修補程式與建置指令碼，未收錄官方解壓縮的二進位檔、同人素材或帳號資料。請先核對官方原始檔。

```text
WuwaTappo.exe 1.0.7
SHA-256: b0e619ffc017937e1c34e61e5c7f33b0d5b5c0b6a0417e14de5803b5ed2b9841
```

```powershell
# 1. 解開官方 1.0.7 資源，產生完整版與 Lite 版各自的中國服、國際服前端程式碼
$env:WUWA_SOURCE_EXE="<WuwaTappo.exe 路徑>"
node scripts/inspect-upstream.cjs $env:WUWA_SOURCE_EXE dist\upstream-1.0.7
pnpm run build:v107
pnpm run build:v107:global
pnpm run build:v107:lite
pnpm run build:v107:lite:global

# 2. 編譯完整版與 Lite 版單一 EXE，需 Windows .NET 4.x csc.exe 及 SDL3 3.4.18 x64
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<SDL3.dll 路徑>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite -GlobalLite

# 3. 打包安裝程式、免安裝 ZIP 及 SHA256SUMS.txt，需 Inno Setup 6
pwsh -File scripts/package.ps1 -IsccPath "<ISCC.exe 路徑>" -OutputDirectory dist\out
```

測試與產生差異更新檔的命令請見[貢獻與建置指南](../../CONTRIBUTING.md)。

</details>

<details>
<summary><b>❓ 常見問題</b></summary>

- **舊版主題包需要重新下載嗎？**
  無須重新下載。`.wttheme` 主題包採用 `schemaVersion: 1`，可在 `v1.0.5.2` 至 `v1.0.7.2` 間共用，升級後保留已匯入的主題。
- **從 `v1.0.6.4` 或 `v1.0.6.3` 升級到 `v1.0.6.5` 要下載完整套件嗎？**
  無須下載完整套件。在「設定 → 程式與更新」點選「檢查更新」，會自動下載 **1.94 MB**（`1.0.6.4`）或 **3.24 MB**（`1.0.6.3`）的 `.wtdelta` 差異檔，並在本機重建及驗證程式。啟動 `1.0.6.5` 後會清理舊的 `runtime/` 及更新暫存檔。
- **安裝版與免安裝單一 EXE 有何不同？**
  功能相同。Setup 將主程式與 `runtime/` 放在選定的安裝目錄，移除時會結束程序並清理快取。免安裝版直接執行即可，執行階段會解壓縮至 `%LOCALAPPDATA%\Wuwatappo_Helper\runtime\`。

</details>

---

詳見[免責聲明](../../DISCLAIMER.txt)與[第三方授權說明](../../THIRD_PARTY_NOTICES.md)。
