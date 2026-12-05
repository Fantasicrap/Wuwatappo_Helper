<div align="center">

# Wuwatappo_Helper

**鳴潮デスクトップマスコット「WuwaTappo v1.0.6」非公式オープンソース拡張ツール**

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/🇨🇳_简体中文-切换-555555?style=for-the-badge" alt="简体中文"></a>
  <a href="README.ja.md"><img src="https://img.shields.io/badge/🇯🇵_日本語-表示中-2ea44f?style=for-the-badge" alt="日本語"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/🇺🇸_English-Switch-555555?style=for-the-badge" alt="English"></a>
</p>

<p>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.6.4"><img src="https://img.shields.io/badge/Release-v1.0.6.4-orange?style=flat-square" alt="Release v1.0.6.4"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases"><img src="https://img.shields.io/badge/WuwaTappo-v1.0.6%20(CN%20%2F%20Global)-blue?style=flat-square" alt="WuwaTappo v1.0.6"></a>
  <a href="DISCLAIMER.txt"><img src="https://img.shields.io/badge/Platform-Windows%20x64-0078D6?style=flat-square" alt="Windows x64"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/Changelog-更新履歴-6f42c1?style=flat-square" alt="Changelog"></a>
</p>

</div>

> [!IMPORTANT]
> **完全無料・オープンソース。娯楽目的専用であり、制作者は一切の責任を負いません。**  
> 本プロジェクトは『鳴潮』デスクトップマスコット「WuwaTappo 1.0.6」の非公式補助改変版であり、KURO GAMES とは一切の公式関係がありません。オリジナルプログラム・キャラクター・アクセサリー・スタンプ・その他素材の権利は各権利者に帰属します。有料で購入された場合は直ちに販売元へ返金を申請してください。

---

## ✨ v1.0.6.4 の主な新機能

- 🪶 **省メモリ・省CPU最適化＆インストーラー刷新（v1.0.6.4 新着）**：Setup 版のインストール先と `runtime/` 実行パスを統一し、アンインストール時の残存プロセス終了・展開キャッシュ自動削除に対応。内部検証ドキュメントを除外してパッケージをスリム化し、待機中の入力ポーリング完全停止・メモリワーキングセット自動圧縮・旧キャッシュ即時削除で常駐負荷を大幅削減しました。
- 🌐 **3言語フル対応（簡体字中国語 / 日本語 / 英語）**：初回起動時の言語選択および「設定 → アプリと更新 → 言語」で **日本語** を選択可能に。公式 1.0.6 の原生日語 UI に加え、Helper の全メニュー・ランキング・Webhook・テーマ演出・ミニゲーム「ラハイロイ・ブロック」・グローバル版ログイン画面・操作記録 TXT・免責事項まで完全日本語化しました。
- ⚡ **3段階スマートアップデートエンジン（再起動不要ホット更新 + 差分パッチ + フル版フォールバック）**：
  - **UI ホットアップデート（`*-hotui-*.js`）**：UI・スクリプトのみの変更時は約 130 KB をダウンロード・SHA-256 検証し、**アプリを再起動せず・公式接続を切らずに即時反映**。
  - **バイナリ差分パッチ（`.wtdelta` / `WTDP0002`）**：ネイティブコード変更時は数十 KB ～ 2 MB の差分のみ取得（フル約 66 MB 比 **97%～99.9% 削減**）し、ローカルでミリ秒合成＆SHA-256 検証。更新再起動時は終了 Webhook を自動スキップしクラウド放置との競合を防止。
  - **自動フォールバック**：対応パッチが無い場合や検証失敗時は自動でフル版 EXE ダウンロードに切り替え（GitHub / GH-Proxy 対応）。
- 🏆 **コミュニティランキング Luck Index v2（Helper × Native 共同開発）**：`X-Wuwa-Schema: 2`（0–100 の幸運指数）に対応し、金・紫・青・緑のレア度内訳バーを表示。公開されるのはゲームニックネームと伏せ字 UID のみで、公式ログイン Token・Cuid・Cookie は一切送信しません。
- 🔔 **汎用ライフサイクル Webhook / 通知（ServerChan 互換）**：ServerChan や互換 Bot・外部連携サービスへ `start` / `exit` / `chest`（宝箱開封通知） / `ping` を送信可能。URL は Windows DPAPI でローカル暗号化され、設定エクスポートには含まれません。
- 🎯 **公式 WuwaTappo v1.0.6 完全対応**：中国版（CN）・グローバル版（Global）の独立セッション切替、公式ランダム着せ替え／入力連動ランダムスタンプ、DualSense ネイティブ入力に完全対応。

---

## 📦 ダウンロードと導入（v1.0.6.4）

> [!NOTE]
> 起動または更新前に、タスクバー通知領域（システムトレイ）から既存の WuwaTappo / 旧版 Helper を完全に終了してください。**Microsoft Edge WebView2 Runtime** が必要です。

| 配布ファイル | 説明 | GitHub | GH-Proxy ミラー |
| :--- | :--- | :---: | :---: |
| **フル版 単体 EXE** | おすすめ：インストール不要、全機能・CN/Global・アプリ内更新対応 | [EXE を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4.exe) |
| **軽量版 Lite EXE** | 基本補助（`+10000`・自動補充・自動宝箱開封・合成通知）のみ | [Lite を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Lite.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Lite.exe) |
| **インストーラー Setup** | スタートメニュー／デスクトップショートカットを自動作成 | [Setup を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Setup.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Setup.exe) |
| **ポータブル ZIP** | フル版 EXE・多言語 README・ドキュメント同梱 | [ZIP を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Portable.zip) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Portable.zip) |
| **SHA-256 チェックサム** | 全配布ファイルの整合性検証用 | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/SHA256SUMS.txt) | — |

**任意テーマパック（v1.0.5.2 以降すべて共通・アプリ内「外観テーマ」から直接オンライン取得も可能）：**  
[エイメス `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/aemeath.wttheme) · [ダーニャ `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/denia.wttheme) · [フローヴァ `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/phrolova.wttheme)

> [過去の全リリース](https://github.com/Fantasicrap/Wuwatappo_Helper/releases) · [更新履歴 (CHANGELOG)](CHANGELOG.md)

---

## 🧩 フル版 vs Lite 版

| エディション | 機能内容 |
| :--- | :--- |
| **フル版（Full）** | CN / Global 独立セッション、3言語対応、キーボード・コントローラー入力表示＆TXT 記録、マルチ管理・ルーム履歴・配置記憶、図鑑ローカル試着、所持品ロング画像シェア、3種テーマパック（エクソストライダー兵装／スノーフラッフ音楽プレーヤー／ラハイロイ・ブロック／フローヴァTV）、コミュニティランキング、Webhook 通知、設定バックアップ＆復元、3段階アプリ内更新 |
| **軽量版（Lite）** | 公式機能に加え、ローカル `+10000`・自動補充・5秒遅延自動宝箱開封・同レア度／上位合成通知のみを搭載（コントローラーサービスやローカル HTTP サーバーを起動しない省リソース構成） |

---

## 🚀 主な機能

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

## 🛠️ ソースからのビルド

Windows 上で検証済みの公式 `WuwaTappo.exe` 1.0.6（SHA-256: `6bd0f9411dcbe44a54911a708cb2f792a5afa22c1a6f0f86d9ee10555074bd96`）、Node.js 22+、PowerShell、.NET Framework 4.x `csc.exe`、SDL3 3.4.18 x64、Inno Setup 6 を用いてビルドできます。

```powershell
node patches/v103/build-preview.cjs --v106
node patches/v103/build-preview.cjs --v106 --global
node patches/v103/build-preview.cjs --v106 --lite
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<SDL3.dll>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite
pwsh -File scripts/package.ps1 -IsccPath "<ISCC.exe>" -OutputDirectory dist\out
```

詳細は [免責事項](DISCLAIMER.txt) および [サードパーティ表記](THIRD_PARTY_NOTICES.md) をご覧ください。
