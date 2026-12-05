<div align="center">

# Wuwatappo_Helper

**Free & Open-Source Windows Companion for WuwaTappo v1.0.6**

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/🇨🇳_简体中文-切换-555555?style=for-the-badge" alt="简体中文"></a>
  <a href="README.ja.md"><img src="https://img.shields.io/badge/🇯🇵_日本語-切り替え-555555?style=for-the-badge" alt="日本語"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/🇺🇸_English-Active-2ea44f?style=for-the-badge" alt="English"></a>
</p>

<p>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.6.4"><img src="https://img.shields.io/badge/Release-v1.0.6.4-orange?style=flat-square" alt="Release v1.0.6.4"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases"><img src="https://img.shields.io/badge/WuwaTappo-v1.0.6%20(CN%20%2F%20Global)-blue?style=flat-square" alt="WuwaTappo v1.0.6"></a>
  <a href="DISCLAIMER.txt"><img src="https://img.shields.io/badge/Platform-Windows%20x64-0078D6?style=flat-square" alt="Windows x64"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/Changelog-History-6f42c1?style=flat-square" alt="Changelog"></a>
</p>

</div>

> [!IMPORTANT]
> **Free and open source. For entertainment only. The creators accept no liability for its use.**  
> This is an unofficial Windows companion modification for WuwaTappo 1.0.6 and is not affiliated with KURO GAMES. Original executables, characters, accessories, emotes, and assets belong to their respective rights holders. If you paid for a copy, request a refund from the seller immediately.

---

## ✨ What's New in v1.0.6.4

- 🪶 **Resource Optimization & Clean Installer Overhaul (New in v1.0.6.4)**: Unified Setup installation directory with runtime extraction path, added clean process termination and cache removal on uninstall, stripped internal dev docs from packages, eliminated idle input timer wakeups, enabled lazy locale memory loading, compacted host working set RAM after launch, and purged stale runtime caches automatically.
- 🌐 **Full Trilingual UI (`简体中文` / `日本語` / `English`)**: Added complete **Japanese** support alongside Simplified Chinese and English across the first-launch picker, Settings → Language, official 1.0.6 menus, all Helper panels, Community Leaderboard, Webhook UI, theme interactions, Lahai-Roi Blocks mini-game, Global sign-in window, recording TXT exports, and Disclaimer.
- ⚡ **Three-Tier In-App Update Engine (Zero-Restart Hot-UI + Binary Delta + Full Fallback)**:
  - **Zero-Restart UI Hot-Update (`*-hotui-*.js`)**: Pure UI/JS updates download ~130 KB, verify GitHub's official SHA-256 digest, and reload the panel live **without closing the desktop pet or dropping your session**.
  - **Incremental Binary Patch (`.wtdelta` / `WTDP0002`)**: Code/binary updates download a tiny block-copy + Deflate patch (tens of KB to ~2 MB instead of ~66 MB — **97%–99.9% bandwidth saved**), reconstruct the new EXE locally in milliseconds with strict SHA-256 verification, and skip the `exit` webhook during update restarts.
  - **Seamless Full-EXE Fallback**: Automatically falls back to downloading the full executable whenever no matching patch exists or verification fails, supporting both GitHub and GH-Proxy mirrors.
- 🏆 **Community Leaderboard — Luck Index v2 (Helper × Native)**: Co-developed by 核武柒 & Daniel_兔兔. Upgraded to `X-Wuwa-Schema: 2` (0–100 Luck Index) with a gold/purple/blue/green rarity count ratio bar. Only game nicknames and masked UIDs are shown publicly; official login tokens, Cuid, and cookies are never uploaded.
- 🔔 **Open Lifecycle & Chest Webhook (ServerChan-Compatible)**: Enter a ServerChan (`sctapi.ftqq.com/...send`) or compatible third-party webhook URL to emit `start`, `exit`, `chest`, and `ping` events. URLs are encrypted locally via Windows DPAPI and excluded from config exports.
- 🎯 **Full Official WuwaTappo v1.0.6 Support**: Isolated China (CN) and Global sessions, official random outfit & input-triggered random emote support, native DualSense input, and stale-session protection.

---

## 📦 Download & Installation (v1.0.6.4)

> [!NOTE]
> Exit WuwaTappo or any older Helper from the Windows system tray before launching or upgrading. Keep **Microsoft Edge WebView2 Runtime** installed.

| Artifact | Description | GitHub | GH-Proxy Mirror |
| :--- | :--- | :---: | :---: |
| **Full Single-File EXE** | Recommended: portable single EXE with all features, CN/Global, and in-app updates | [Download EXE](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4.exe) |
| **Lite Single-File EXE** | Lightweight build with only quick actions (`+10000`, auto-refill, auto-chest, synthesis alerts) | [Download Lite](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Lite.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Lite.exe) |
| **Windows Setup Installer** | Standard installer with Start Menu / Desktop shortcuts and documentation | [Download Setup](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Setup.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Setup.exe) |
| **Portable ZIP** | Full EXE bundled with multilingual READMEs and full documentation | [Download ZIP](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Portable.zip) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Portable.zip) |
| **SHA-256 Checksums** | Verify integrity of every release file | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/SHA256SUMS.txt) | — |

**Optional Theme Packs (compatible across all v1.0.5.2+ releases; also downloadable directly inside Appearance themes):**  
[Aemeath `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/aemeath.wttheme) · [Denia `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/denia.wttheme) · [Phrolova `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/phrolova.wttheme)

> [All Releases](https://github.com/Fantasicrap/Wuwatappo_Helper/releases) · [Changelog](CHANGELOG.md)

---

## 🧩 Full vs Lite Edition

| Edition | Features |
| :--- | :--- |
| **Full** | Isolated CN / Global accounts, trilingual UI, keyboard & SDL3 controller displays + TXT recording, multiplayer room history & saved pet positions, local Collection previews, inventory sharing PNGs, 3 optional theme packs (Exostrider Armament, Snowfluff Player, Lahai-Roi Blocks, Phrolova TV), Community Leaderboard, ServerChan-compatible Webhook, settings backup/restore, and three-tier in-app updates |
| **Lite** | Original pet plus local `+10000` top-up, optional automatic refill, 5-second delayed auto-chest claiming, and same-rarity / upgrade synthesis alerts — without running the controller service or local HTTP host |

---

## 🚀 Core Features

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

## 🛠️ Build from Source

Requires Windows, Node.js 22+, PowerShell, .NET Framework 4.x `csc.exe`, verified official `WuwaTappo.exe` 1.0.6 (`SHA-256: 6bd0f9411dcbe44a54911a708cb2f792a5afa22c1a6f0f86d9ee10555074bd96`), SDL3 3.4.18 x64, and Inno Setup 6.

```powershell
node patches/v103/build-preview.cjs --v106
node patches/v103/build-preview.cjs --v106 --global
node patches/v103/build-preview.cjs --v106 --lite
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<SDL3.dll>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite
pwsh -File scripts/package.ps1 -IsccPath "<ISCC.exe>" -OutputDirectory dist\out
```

See [Disclaimer](DISCLAIMER.txt) and [Third-Party Notices](THIRD_PARTY_NOTICES.md).
