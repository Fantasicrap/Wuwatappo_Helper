<div align="center">

# Wuwatappo_Helper

**鳴潮デスクトップマスコット「WuwaTappo v1.0.7」非公式オープンソース拡張ツール**

<p>
  <a href="../../README.md"><img src="https://img.shields.io/badge/🇨🇳_简体中文-切换-555555?style=for-the-badge" alt="简体中文"></a>
  <a href="README.zh-TW.md"><img src="https://img.shields.io/badge/繁體中文-切換-555555?style=for-the-badge" alt="繁體中文"></a>
  <a href="README.ja.md"><img src="https://img.shields.io/badge/🇯🇵_日本語-表示中-2ea44f?style=for-the-badge" alt="日本語"></a>
  <a href="README.ko.md"><img src="https://img.shields.io/badge/한국어-전환-555555?style=for-the-badge" alt="한국어"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/🇺🇸_English-Switch-555555?style=for-the-badge" alt="English"></a>
</p>

<p>
  <a href="https://fantasicrap.github.io/Wuwatappo_Helper/"><img src="https://img.shields.io/badge/Website-公式サイト-df639c?style=flat-square" alt="Website"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.7.2"><img src="https://img.shields.io/badge/Release-v1.0.7.2-orange?style=flat-square" alt="Release v1.0.7.2"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases"><img src="https://img.shields.io/badge/WuwaTappo-v1.0.7%20(CN%20%2F%20Global)-blue?style=flat-square" alt="WuwaTappo v1.0.7"></a>
  <a href="../../DISCLAIMER.txt"><img src="https://img.shields.io/badge/Platform-Windows%20x64-0078D6?style=flat-square" alt="Windows x64"></a>
  <a href="../README.md"><img src="https://img.shields.io/badge/Docs-ドキュメント-0969da?style=flat-square" alt="Docs"></a>
  <a href="../../ARCHITECTURE.md"><img src="https://img.shields.io/badge/Architecture-設計構成-1f883d?style=flat-square" alt="Architecture"></a>
  <a href="https://fantasicrap.github.io/Wuwatappo_Helper/#download"><img src="https://img.shields.io/badge/QQ-1130030892-12B7F5?style=flat-square" alt="QQ Group 1130030892"></a>
  <a href="../../CHANGELOG.md"><img src="https://img.shields.io/badge/Changelog-更新履歴-6f42c1?style=flat-square" alt="Changelog"></a>
</p>

</div>

> [!IMPORTANT]
> **完全無料・オープンソース。娯楽目的専用であり、制作者は一切の責任を負いません。**  
> 1.0.7.1 から更新する場合は、タスクトレイから旧版を終了し、利用中のエディションの本体をダウンロードしてください。今回は差分パッチがありません。
>
> 本プロジェクトは『鳴潮』デスクトップマスコット「WuwaTappo 1.0.7」の非公式補助改変版であり、KURO GAMES とは一切の公式関係がありません。オリジナルプログラム・キャラクター・アクセサリー・スタンプ・その他素材の権利は各権利者に帰属します。有料で購入された場合は直ちに販売元へ返金を申請してください。

## 🌐 Helper の表示言語

| バージョン | 選択できる言語 |
| :--- | :--- |
| [正式版 v1.0.7.2](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.7.2) | 简体中文、**繁體中文**、日本語、**한국어**、English |

初回起動時に選ぶか、「設定 → アプリと更新 → 言語」で変更できます。v1.0.6.6 では中国版、グローバル版、Lite 版で繁体字中国語と韓国語も選べます。サイトや README の表示言語を変えても、アプリの設定は変わりません。

**Lite 版のサーバー選択**。中国版は `Wuwatappo_Helper-1.0.7.2-Lite.exe`、グローバル版は `Wuwatappo_Helper-1.0.7.2-Lite-Global.exe` を使用してください。グローバル版は内蔵の WebView2 でログインします。いずれも基本補助のみで、アプリ内でサーバーを切り替えることはできません。表示言語を変更しても接続先は変わりません。

## v1.0.7.2 の更新内容

v1.0.7.2 の中国サーバー向けフル版でログイン中の全端末を確認できます。仮想マシンへの自動切り替えには、対応する TappoHang サーバーの導入とペアリングが必要です。

## v1.0.7.1 の更新内容

- WuwaTappo 1.0.7 のデバイス管理に対応。デバイスの休止中は自動開封、クリック補充、自動合成を一時停止します。
- ウィンドウの角をドラッグするか、Ctrl キーを押しながらホイールを回すとパネル全体を拡大・縮小できます。Ctrl + 0 で標準サイズに戻ります。位置と大きさは次回も保持されます。
- バッグにアイコンが 2 行分表示されます。バッグや図鑑で画像が欠けている場合は公式カタログを再確認します。スキンの入手条件は公式サービスに従います。
- 全エディションでランチャーと同じ場所の `runtime` フォルダーに実行ファイルを展開します。書き込み可能な場所を選んでください。

## ✨ v1.0.6.7 の新機能（フル版専用）

- **ワンクリック一括合成**：公式ルール（各種 1 個を必ず保持）に従い余剰素材を順次一括合成でき、途中でいつでも停止可能。初回は軽量プレビュー確認を表示し（「次回から確認しない」や連続昇格・最高レア限定同格も選択可、設定からいつでも戻せます）。
- **結果のアダプティブ展開＆合成履歴**：1 件は公式中央演出を維持、2〜3 件は上部 3 連オーブで順次表示、4 件以上はコンパクトな結果ウォールに自動切替。合成画面左側の「合成履歴」から消費素材と獲得アイテム（`NEW` 付き）をいつでも確認できます。
- **バックグラウンド自動合成**：設定から重複 10 個で自動昇格、最高レア（金キャラ／紫アクセ・スタンプ）重複 5 個で自動同格合成を有効化可能（最高レア図鑑コンプリート時のスキップにも対応、初期設定オフ）。

## 正式版 v1.0.6.6 の追加設定

次の 2 項目はフル版専用で、初期設定ではオフです。

- **設定 → デスクトップとゲームモード → リソース節約モード**。マスコットを非表示にすると、エイメスとダーニャの一部の待機アニメーションが一時停止します。カウント、マルチプレイ、宝箱の自動開封は継続します。
- **所持品 → 所持品シェア → 省メモリ出力**。縦長の画像を、幅と画質を保ったまま高さを抑えて分割保存します。現在の所持品ページでのみ有効です。

---

## ✨ 以前の更新内容 · v1.0.6.5

- 🏆 **ランキング再参加不具合の修正＆クライアント間シームレス移行（v1.0.6.5）**：「ランキング退出」時にローカル認証トークンが削除され再参加時に回復クールダウンへ引っかかる不具合を修正しました（退出時もローカル認証を保持し、「同意して参加／再有効化」初回同期で自動的に `rejoin: true` を付与して即座にランキング復帰）。また `401` エラー文言を細分化し、新版サーバーとの連携により Helper ↔ WuwaTappoNative 間のデータ引き継ぎに対応しました。
- 🪶 **省メモリ・省CPU最適化＆インストーラー刷新（v1.0.6.4+）**：Setup 版のインストール先と `runtime/` 実行パスを統一し、アンインストール時の残存プロセス終了・展開キャッシュ自動削除に対応。内部検証ドキュメントを除外してパッケージをスリム化し、待機中の入力ポーリング完全停止・メモリワーキングセット自動圧縮・旧キャッシュ即時削除で常駐負荷を大幅削減しました。
- 🌐 **3言語フル対応（簡体字中国語 / 日本語 / 英語）**：初回起動時の言語選択および「設定 → アプリと更新 → 言語」で **日本語** を選択可能に。公式 1.0.6 の日本語 UI に加え、Helper の全メニュー・ランキング・Webhook・テーマ演出・ミニゲーム「ラハイロイ・ブロック」・グローバル版ログイン画面・操作記録 TXT・免責事項まで完全日本語化しました。
- ⚡ **3段階スマートアップデートエンジン（再起動不要ホット更新 + 差分パッチ + フル版フォールバック）**：
  - **UI ホットアップデート（`*-hotui-*.js`）**：UI・スクリプトのみの変更時は約百 KB をダウンロード・SHA-256 検証し、**アプリを再起動せず・公式接続を切らずに即時反映**。
  - **バイナリ差分パッチ（`.wtdelta` / `WTDP0002`）**：ネイティブコード変更時は小容量の差分のみ取得（`1.0.6.4 → 1.0.6.5` はわずか **1.94 MB**、約 **97.1% 削減**；`1.0.6.3 → 1.0.6.5` は **3.24 MB**）し、ローカルでミリ秒合成＆SHA-256 検証。更新再起動時は終了 Webhook を自動スキップしクラウド放置との競合を防止。
  - **自動フォールバック**：対応パッチが無い場合や検証失敗時は自動でフル版 EXE ダウンロードに切り替え（GitHub / GH-Proxy 対応）。
- 🏆 **コミュニティランキング Luck Index v2（Helper × Native 共同開発）**：`X-Wuwa-Schema: 2`（0–100 の幸運指数）に対応し、金・紫・青・緑のレア度内訳バーを表示。公開されるのはゲームニックネームと伏せ字 UID のみで、公式ログイン Token・Cuid・Cookie は一切送信しません。
- 🔔 **汎用ライフサイクル Webhook / 通知（ServerChan 互換）**：ServerChan や互換 Bot・外部連携サービスへ `start` / `exit` / `chest`（宝箱開封通知） / `ping` を送信可能。URL は Windows DPAPI でローカル暗号化され、設定エクスポートには含まれません。

---

## 📦 ダウンロードと導入（v1.0.7.2）

> [!NOTE]
> 起動または更新前に、タスクバー通知領域（システムトレイ）から既存の WuwaTappo / 旧版 Helper を完全に終了してください。**Microsoft Edge WebView2 Runtime** が必要です。

| 配布ファイル | 説明 | GitHub | GH-Proxy ミラー |
| :--- | :--- | :---: | :---: |
| **フル版 単体 EXE** | おすすめ：インストール不要、全機能・CN/Global・アプリ内更新対応 | [EXE を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2.exe) |
| **中国版 Lite EXE** | 基本補助（`+10000`・自動補充・自動宝箱開封・合成通知）のみ | [Lite を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite.exe) |
| **グローバル版 Lite EXE** | 同じ基本補助と内蔵 WebView2 によるグローバル版ログイン | [Lite Global を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite-Global.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite-Global.exe) |
| **インストーラー Setup** | 実行パス統一・ショートカット作成・クリーンアンインストール対応 | [Setup を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Setup.exe) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Setup.exe) |
| **ポータブル ZIP** | フル版 EXE・多言語 README・ライセンス表記同梱 | [ZIP を入手](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Portable.zip) | [ミラー](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Portable.zip) |
| **SHA-256 チェックサム** | 全配布ファイルの整合性検証用 | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/SHA256SUMS.txt) | — |

**任意テーマパック（v1.0.5.2 以降すべて共通・アプリ内「外観テーマ」から直接オンライン取得も可能）：**  
[エイメス `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/aemeath.wttheme) · [ダーニャ `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/denia.wttheme) · [フローヴァ `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/phrolova.wttheme)

---

## 🧩 フル版 vs 軽量版（v1.0.7.2）

| エディション | 主な機能 |
| :--- | :--- |
| **フル版（Full）** | 中国版／グローバル版独立セッション、5言語切替、キーボード・マウス・コントローラー表示＆TXT 記録、マルチプレイ管理／履歴ルーム／配置記憶、図鑑試着、所持品シェア画像、3種類のテーマパック、コミュニティランキング、Webhook 通知、設定バックアップ、3段階アプリ内更新 |
| **軽量版（Lite）** | 公式マスコット全機能を維持しつつ、ローカル `+10000`・自動補充・5秒後自動宝箱開封・同階／昇階合成リマインダーのみを搭載（ローカル HTTP／コントローラーサービスを起動しません） |

---

## 🚀 主な機能

- **基本補助と合成リマインダー**：連打防止付き `+10000`、残高 `10000` 未満時の自動補充、クールダウン終了後 5 秒遅延での自動宝箱開封、同階（重複 5 個）／昇階（重複 10 個）合成通知。
- **入力マッピング＆記録**：26 キー・カスタム 9 キー「鳴潮専用」・コントローラー（Xbox / PS / Nintendo / 汎用 + SDL3 ネイティブ入力＆キャリブレーション）・入力バブル表示の 4 モード。`Ctrl+Alt+F10` 記録・APM コピー・TXT 出力対応。
- **マルチプレイ管理と履歴ルーム**：ホットキー「自分のみ表示」、メンバー個別表示切替、横並び／縦並び／自由配置の自動記憶、アカウント別に直近 100 件の履歴ルームを保存（検索・メモ・ピン留め対応）。
- **所持品シェア画像＆図鑑試着**：キャラクター／アクセサリー／スタンプ別＆レア度円グラフ付きの縦長画像をワンクリック生成。未所持アイテムや 6 スロットスタンプもローカルで自由に試着可能。
- **テーマパックと専用演出**：設定画面からオンライン取得・インポート・削除が可能。
  - **エイメス**：ピンク配色、エクソストライダー兵装（伴飛・レーザー・大剣）、カウント欄の星から開く「フワフロ音楽プレーヤー」（ローカル楽曲フォルダ再生対応）。
  - **ダーニャ**：パールラベンダー配色、バースデーケーキ、虚質の手、バブル、切り絵の宝箱通知、別ウィンドウミニゲーム「ラハイロイ・ブロック」。
  - **フローヴァ**：彼岸クリムゾン配色、専用「iフローヴァTV」（BE/HE 分岐演出、誓いの核ドロップ＆回収、カスタム吹き出し）。
- **ローカル設定バックアップ＆省電力設計**：設定 JSON の書き出し／読み込み（認証情報は一切含まず）、ローカル完結 Token コピーボタン、待機時ゼロポーリング＆旧キャッシュ自動整理。

> **書き出しファイルの保存先**：記録 TXT および所持品シェア PNG は WebView2 ダウンロード経由で Windows の「ダウンロード」フォルダ（`%USERPROFILE%\Downloads`）へ保存されます。

---

## 📚 ドキュメントとリポジトリ構成

- [📖 ドキュメント一覧 (`docs/README.md`)](../README.md) · [🏗️ アーキテクチャ (`ARCHITECTURE.md`)](../../ARCHITECTURE.md) · [🤝 コントリビューション・ビルド手順 (`CONTRIBUTING.md`)](../../CONTRIBUTING.md) · [📝 更新履歴 (`CHANGELOG.md`)](../../CHANGELOG.md)

<details>
<summary><b>🛠️ 公式バイナリからのローカルビルド手順を展開</b></summary>

本リポジトリはパッチとビルドスクリプトのみを公開しており、公式展開データ・素材・アカウント情報は一切含みません。ビルド前に検証済みの公式バイナリを用意してください：

```text
WuwaTappo.exe 1.0.7
SHA-256: b0e619ffc017937e1c34e61e5c7f33b0d5b5c0b6a0417e14de5803b5ed2b9841
```

```powershell
# 1. 公式 1.0.7 リソースを展開し、CN / Global / Lite CN / Lite Global ペイロードを生成
$env:WUWA_SOURCE_EXE="<WuwaTappo.exe パス>"
node scripts/inspect-upstream.cjs $env:WUWA_SOURCE_EXE dist\upstream-1.0.7
pnpm run build:v107
pnpm run build:v107:global
pnpm run build:v107:lite
pnpm run build:v107:lite:global

# 2. フル版・Lite 版の単体 EXE をビルド（Windows .NET 4.x csc.exe と SDL3 3.4.18 x64 が必要）
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<SDL3.dll パス>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite -GlobalLite

# 3. インストーラー・ポータブル ZIP・SHA256SUMS.txt を生成（Inno Setup 6 が必要）
pwsh -File scripts/package.ps1 -IsccPath "<ISCC.exe パス>" -OutputDirectory dist\out
```

</details>

---

詳細は [免責事項](../../DISCLAIMER.txt) および [サードパーティ表記](../../THIRD_PARTY_NOTICES.md) をご覧ください。
