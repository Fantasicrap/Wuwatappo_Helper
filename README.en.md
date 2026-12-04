# Wuwatappo_Helper (English)

> **Free and open source. For entertainment only. The creators accept no liability for its use.**  
> An unofficial Windows companion patch for WuwaTappo 1.0.6, independent of KURO GAMES.

For the inline trilingual landing page (`简体中文` / `日本語` / `English`), see [README.md](README.md).

## What's New in v1.0.6.3

- **Full trilingual UI (`简体中文` / `日本語` / `English`).** Added complete Japanese support alongside Simplified Chinese and English across first-launch setup, Settings → Language, official 1.0.6 menus, all Helper UI panels, Community Leaderboard, Webhook panel, theme effects, Lahai-Roi Blocks, Global sign-in window, recording TXT exports, and Disclaimer.
- **Three-tier in-app update engine (zero-restart hot-UI + binary delta + full fallback).**
  - **UI Hot-Update (`*-hotui-*.js`)**: Pure frontend updates download ~130 KB, verify GitHub's SHA-256 digest, and reload live without closing the pet or dropping your session.
  - **Incremental Binary Patch (`.wtdelta` / `WTDP0002`)**: Binary updates download a tiny block-copy + Deflate patch (tens of KB to ~2 MB vs ~66 MB full EXE), reconstruct and verify locally in milliseconds, and skip the `exit` webhook during update restarts.
  - **Full-EXE Fallback**: Seamlessly falls back to the full executable whenever no matching patch exists or verification fails (supports both GitHub and GH-Proxy).
- **Community Leaderboard — Luck Index v2 (Helper × Native).** Upgraded to `X-Wuwa-Schema: 2` (0–100 Luck Index) with a visual gold/purple/blue/green rarity breakdown bar. Official tokens, Cuid, and cookies are never uploaded.
- **Open Lifecycle & Chest Webhook (ServerChan-compatible).** Supports `start`, `exit`, `chest`, and `ping` notifications with Windows DPAPI local encryption (excluded from backups).

## Download & Installation (v1.0.6.3)

[Download v1.0.6.3 on GitHub](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.6.3)

Exit WuwaTappo from the Windows system tray before running the Helper. Keep **Microsoft Edge WebView2 Runtime** installed.

| Edition | Features |
| :--- | :--- |
| **Full** | Isolated CN/Global sessions, trilingual UI, keyboard/controller overlays & TXT recording, multiplayer room history & saved positions, local Collection previews, inventory sharing PNGs, 3 optional theme packs, Community Leaderboard, Webhook, settings backup/restore, and three-tier in-app updates |
| **Lite** | Original pet plus local `+10000` top-up, optional automatic refill, 5-second delayed auto-chest claiming, and synthesis alerts |

## Optional Theme Packs (Compatible with v1.0.5.2+)

Download directly inside **Settings → Interactions and emotes → Appearance themes**, or import `.wttheme` files manually:

| Theme | Highlights |
| :--- | :--- |
| **Aemeath (`aemeath.wttheme`)** | Soft pink palette, Exostrider Armament effects, Snowfluff music player (with local folder persistence) |
| **Denia (`denia.wttheme`)** | Pearl-violet palette, birthday cake, void hand, mimic bubbles, paper-figure chest alerts, Lahai-Roi Blocks |
| **Phrolova (`phrolova.wttheme`)** | Crimson palette, Phrolova TV (BE/HE branches, Oathbound Core drops, custom key-bound dialogue) |

Recorded TXT files and inventory PNGs save to WebView2's download folder (Windows **Downloads**, `%USERPROFILE%\Downloads`, by default).

See [Disclaimer](DISCLAIMER.txt) and [Third-Party Notices](THIRD_PARTY_NOTICES.md).
