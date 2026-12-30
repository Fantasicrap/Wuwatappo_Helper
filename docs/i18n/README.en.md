<div align="center">

# Wuwatappo_Helper

**Free & Open-Source Windows Companion for WuwaTappo v1.0.7**

<p>
  <a href="../../README.md"><img src="https://img.shields.io/badge/🇨🇳_简体中文-切换-555555?style=for-the-badge" alt="简体中文"></a>
  <a href="README.zh-TW.md"><img src="https://img.shields.io/badge/繁體中文-切換-555555?style=for-the-badge" alt="繁體中文"></a>
  <a href="README.ja.md"><img src="https://img.shields.io/badge/🇯🇵_日本語-切り替え-555555?style=for-the-badge" alt="日本語"></a>
  <a href="README.ko.md"><img src="https://img.shields.io/badge/한국어-전환-555555?style=for-the-badge" alt="한국어"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/🇺🇸_English-Active-2ea44f?style=for-the-badge" alt="English"></a>
</p>

<p>
  <a href="https://fantasicrap.github.io/Wuwatappo_Helper/"><img src="https://img.shields.io/badge/Website-Official%20Site-df639c?style=flat-square" alt="Website"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.7.2"><img src="https://img.shields.io/badge/Release-v1.0.7.2-orange?style=flat-square" alt="Release v1.0.7.2"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases"><img src="https://img.shields.io/badge/WuwaTappo-v1.0.7%20(CN%20%2F%20Global)-blue?style=flat-square" alt="WuwaTappo v1.0.7"></a>
  <a href="../../DISCLAIMER.txt"><img src="https://img.shields.io/badge/Platform-Windows%20x64-0078D6?style=flat-square" alt="Windows x64"></a>
  <a href="../README.md"><img src="https://img.shields.io/badge/Docs-Hub-0969da?style=flat-square" alt="Docs"></a>
  <a href="../../ARCHITECTURE.md"><img src="https://img.shields.io/badge/Architecture-Overview-1f883d?style=flat-square" alt="Architecture"></a>
  <a href="https://fantasicrap.github.io/Wuwatappo_Helper/#download"><img src="https://img.shields.io/badge/QQ%20Group-1130030892-12B7F5?style=flat-square" alt="QQ Group 1130030892"></a>
  <a href="../../CHANGELOG.md"><img src="https://img.shields.io/badge/Changelog-History-6f42c1?style=flat-square" alt="Changelog"></a>
</p>

</div>

> [!IMPORTANT]
> **Free and open source. For entertainment only. The creators accept no liability for its use.**  
> To upgrade from 1.0.7.1, quit the previous version from the system tray and download the full file for your edition. This release has no delta patch.
>
> This is an unofficial Windows companion modification for WuwaTappo 1.0.7 and is not affiliated with KURO GAMES. Original executables, characters, accessories, emotes, and assets belong to their respective rights holders. If you paid for a copy, request a refund from the seller immediately.

## 🌐 Helper display languages

| Build | Available languages |
| :--- | :--- |
| [v1.0.7.2 release](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.7.2) | 简体中文, **繁體中文**, 日本語, **한국어**, English |

Choose a language on first launch or change it under **Settings → Application and updates → Language**. Version 1.0.6.6 adds Traditional Chinese and Korean for CN, Global and Lite. Changing the language of the website or README leaves the app setting untouched.

**Choosing a Lite server.** Use `Wuwatappo_Helper-1.0.7.2-Lite.exe` for China or `Wuwatappo_Helper-1.0.7.2-Lite-Global.exe` for Global with embedded WebView2 sign-in. Both Lite builds provide the same basic helpers and use a fixed server. Changing the display language leaves the server unchanged.

## What’s new in v1.0.7.2

The v1.0.7.2 Full Edition lists all signed-in devices on the China server. Automatic handoff requires a compatible TappoHang server and a paired Windows VM.

## What’s new in v1.0.7.1

- Supports WuwaTappo 1.0.7 device management. Automatic chest opening, click refills and crafting pause when the device goes to sleep.
- Drag a window corner or use Ctrl + mouse wheel to scale the entire panel. Ctrl + 0 resets the size. The panel remembers its size and position.
- The bag shows two full rows of items. Missing thumbnails trigger a catalog refresh. New skins can appear as long as the official format remains compatible. Ownership is determined by the official service.
- All editions extract their runtime files into `runtime` beside the launcher. Choose a writable folder. Settings and WebView caches may still use your Windows profile.

## ✨ New in v1.0.6.7 (Full Edition)

- **One-Click Batch Crafting**: Craft accumulated excess duplicates sequentially using official rules (always keeping 1 copy of each item), with a Stop button mid-run and an interactive first-time preview card (cascade upgrades, top-rarity same-tier filter, and "Don't ask again" synced with Settings).
- **Adaptive Result Display & Craft History**: Single outputs preserve the centered official pop animation, 2–3 outputs fan out across three large orbs, and 4+ switch to a compact result wall with summary counts. Click **Craft History** on the left side of the Synthesis tab to review consumed materials and obtained items (with `NEW` badges) across batch, background auto, and manual crafts.
- **Background Auto-Craft Daemon**: Opt-in toggles in **Settings → Basic & AFK** automatically upgrade at 10 pooled duplicates and same-tier craft max-rarity duplicates (Gold characters / Purple accessories & emotes) at 5, with an option to skip categories whose max rarity is fully collected.

## New options in v1.0.6.6

Both settings are exclusive to the Full edition and off by default.

- **Settings → Desktop and game mode → Resource saver** pauses some idle animations for Aemeath and Denia while the pet is hidden. Counting, multiplayer and automatic chest opening continue as usual.
- **Inventory → Inventory sharing → Low-memory export** saves a long image in shorter sections at the original width and quality. The setting applies only to the current inventory page.

---

## ✨ Previous release highlights · v1.0.6.5

- 🏆 **Leaderboard Rejoin Fix & Smooth Cross-Client Switching (v1.0.6.5)**: Fixed a bug where clicking **Leave Leaderboard** deleted the local device token and caused re-enabling to hit recovery cooldown—local tokens are now preserved while hidden, and clicking **Agree & Join / Re-enable** sends `rejoin: true` on the very first sync to restore visibility immediately. Refined `401` error messages to distinguish recovery cooldown (1 day / admin allow-once), IP rate limiting, and disabled server recovery, and paired with the updated server for seamless Helper ↔ WuwaTappoNative data inheritance.
- 🪶 **Resource Optimization & Clean Installer Overhaul (v1.0.6.4+)**: Unified Setup installation directory with runtime extraction path, added clean process termination and cache removal on uninstall, stripped internal dev docs from packages, eliminated idle input timer wakeups, enabled lazy locale memory loading, compacted host working set RAM after launch, and purged stale runtime caches automatically.
- 🌐 **Full Trilingual UI (`简体中文` / `日本語` / `English`)**: Complete **Japanese** support alongside Simplified Chinese and English across the first-launch picker, Settings → Language, official 1.0.6 menus, all Helper panels, Community Leaderboard, Webhook UI, theme interactions, Lahai-Roi Blocks mini-game, Global sign-in window, recording TXT exports, and Disclaimer.
- ⚡ **Three-Tier In-App Update Engine (Zero-Restart Hot-UI + Binary Delta + Full Fallback)**:
  - **Zero-Restart UI Hot-Update (`*-hotui-*.js`)**: Pure UI/JS updates download ~130 KB, verify GitHub's official SHA-256 digest, and reload the panel live **without closing the desktop pet or dropping your session**.
  - **Incremental Binary Patch (`.wtdelta` / `WTDP0002`)**: Code/binary updates download a compact block-copy + Deflate patch (`1.0.6.4 → 1.0.6.5` is just **1.94 MB** — **97.1% bandwidth saved**; `1.0.6.3 → 1.0.6.5` is **3.24 MB**), reconstruct the new EXE locally in milliseconds with strict SHA-256 verification, and skip the `exit` webhook during update restarts.
  - **Seamless Full-EXE Fallback**: Automatically falls back to downloading the full executable whenever no matching patch exists or verification fails, supporting both GitHub and GH-Proxy mirrors.
- 🏆 **Community Leaderboard — Luck Index v2 (Helper × Native)**: Co-developed by 核武柒 & Daniel_兔兔. Upgraded to `X-Wuwa-Schema: 2` (0–100 Luck Index) with a gold/purple/blue/green rarity count ratio bar. Only game nicknames and masked UIDs are shown publicly; official login tokens, Cuid, and cookies are never uploaded.
- 🔔 **Open Lifecycle & Chest Webhook (ServerChan-Compatible)**: Enter a ServerChan (`sctapi.ftqq.com/...send`) or compatible third-party webhook URL to emit `start`, `exit`, `chest`, and `ping` events. URLs are encrypted locally via Windows DPAPI and excluded from config exports.

---

## 📦 Download & Installation (v1.0.7.2)

> [!NOTE]
> Exit WuwaTappo or any older Helper from the Windows system tray before launching or upgrading. Keep **Microsoft Edge WebView2 Runtime** installed.

| Artifact | Description | GitHub | GH-Proxy Mirror |
| :--- | :--- | :---: | :---: |
| **Full Single-File EXE** | Recommended: portable single EXE with all features, CN/Global, and in-app updates | [Download EXE](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2.exe) |
| **Lite EXE (CN)** | Lightweight build with only quick actions (`+10000`, auto-refill, auto-chest, synthesis alerts) | [Download Lite](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite.exe) |
| **Lite EXE (Global)** | Same basic helpers with embedded WebView2 sign-in for Global | [Download Lite Global](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite-Global.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite-Global.exe) |
| **Windows Setup Installer** | Unified install/runtime directory, shortcuts, and clean process-terminating uninstaller | [Download Setup](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Setup.exe) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Setup.exe) |
| **Portable ZIP** | Full EXE bundled with multilingual READMEs and license notices | [Download ZIP](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Portable.zip) | [Mirror](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Portable.zip) |
| **SHA-256 Checksums** | Verify integrity of every release file | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/SHA256SUMS.txt) | — |

**Optional Theme Packs (compatible across all v1.0.5.2+ releases; also downloadable directly inside Appearance themes):**  
[Aemeath `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/aemeath.wttheme) · [Denia `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/denia.wttheme) · [Phrolova `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/phrolova.wttheme)

---

## 🧩 Full vs Lite Edition (v1.0.7.2)

| Edition | Features |
| :--- | :--- |
| **Full** | Isolated China (CN) & Global sessions, Five UI languages, Keyboard/Mouse/Gamepad overlay & TXT recorder, Multiplayer management / room history / position memory, Wardrobe preview, Inventory share PNG, 3 optional Theme Packs, Community Leaderboard, Webhook notifications, Settings backup, 3-tier in-app updater |
| **Lite** | Keeps all official desktop pet features plus local `+10000`, auto-refill below `10000`, 5s delayed auto-chest, and same/upgrade synthesis reminders (no local HTTP or gamepad service) |

---

## 🚀 Key Features

- **Core Assistants & Synthesis Alerts**: Debounced local `+10000`, auto-refill below `10000`, auto-claim chests 5 seconds after cooldown, and independent Same-tier (5 dupes) / Upgrade (10 dupes) synthesis badges.
- **Input Overlay & Recorder**: 26-key keyboard, customizable 9-key WuWa layout, Gamepad overlay (Xbox / PlayStation / Nintendo / generic via native SDL3 with calibration), and Input Bubble mode. Press `Ctrl+Alt+F10` to record, copy APM summary, or export TXT.
- **Multiplayer & Room History**: "Show only myself" hotkey, per-member visibility toggle, horizontal / vertical / custom position memory, and per-account history of up to 100 rooms with search, notes, and pinning.
- **Inventory Share PNG & Local Wardrobe**: One-click HD inventory image grouped by character / accessory / emote with a rarity pie chart; preview any unowned item or 6-slot emote locally without modifying cloud equipment.
- **Theme Packs & Character Interactions**: Download, import, or remove `.wttheme` packs directly from Settings.
  - **Aemeath**: Pink palette, Exostrider mech companion (orbit, laser, greatsword), and Snowfluff Player (local music folder playback from the counter star button).
  - **Denia**: Pearl lavender palette, birthday cake, Phantom Hand, bubbles, papercut chest alerts, and standalone "Lahai-Roi Blocks" mini-game window.
  - **Phrolova**: Crimson palette and "iPhrolova TV" (BE/HE animation branches, Oathbound Core drops & auto-collect, custom speech bubbles).
- **Backup, Token Tool & On-Demand Efficiency**: Local JSON settings export/import (strictly excluding credentials), local clipboard Token copy button, zero idle polling wakeups, and automatic cache cleanup.

> **Default Export Location**: Recorded TXT files and Inventory Share PNGs download via WebView2 to your Windows Downloads folder (`%USERPROFILE%\Downloads`).

---

## 📚 Documentation & Project Structure

- [📖 Documentation Hub (`docs/README.md`)](../README.md) · [🏗️ Architecture (`ARCHITECTURE.md`)](../../ARCHITECTURE.md) · [🤝 Contributing & Build Guide (`CONTRIBUTING.md`)](../../CONTRIBUTING.md) · [📝 Changelog (`CHANGELOG.md`)](../../CHANGELOG.md)

<details>
<summary><b>🛠️ Expand: Build from Your Verified Official Executable</b></summary>

This repository ships patches and build scripts only—no official unpacked binaries, artwork, or account credentials are committed. Prepare your verified official executable first:

```text
WuwaTappo.exe 1.0.7
SHA-256: b0e619ffc017937e1c34e61e5c7f33b0d5b5c0b6a0417e14de5803b5ed2b9841
```

```powershell
# 1. Extract official 1.0.7 assets and build CN / Global / Lite CN / Lite Global payloads
$env:WUWA_SOURCE_EXE="<path to WuwaTappo.exe>"
node scripts/inspect-upstream.cjs $env:WUWA_SOURCE_EXE dist\upstream-1.0.7
pnpm run build:v107
pnpm run build:v107:global
pnpm run build:v107:lite
pnpm run build:v107:lite:global

# 2. Compile Full and Lite single-file EXEs (requires Windows .NET 4.x csc.exe & SDL3 3.4.18 x64)
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<path to SDL3.dll>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite -GlobalLite

# 3. Package Setup installer, Portable ZIP, and SHA256SUMS.txt (requires Inno Setup 6)
pwsh -File scripts/package.ps1 -IsccPath "<path to ISCC.exe>" -OutputDirectory dist\out
```

</details>

---

See [Disclaimer](../../DISCLAIMER.txt) and [Third-Party Notices](../../THIRD_PARTY_NOTICES.md).
