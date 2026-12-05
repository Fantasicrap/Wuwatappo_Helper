<div align="center">

# Wuwatappo_Helper

**鸣潮桌宠 WuwaTappo v1.0.6 的开源免费 Windows 增强工具**

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/🇨🇳_简体中文-当前阅读-2ea44f?style=for-the-badge" alt="简体中文"></a>
  <a href="README.ja.md"><img src="https://img.shields.io/badge/🇯🇵_日本語-切り替え-555555?style=for-the-badge" alt="日本語"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/🇺🇸_English-Switch-555555?style=for-the-badge" alt="English"></a>
</p>

<p>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.6.4"><img src="https://img.shields.io/badge/Release-v1.0.6.4-orange?style=flat-square" alt="Release v1.0.6.4"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases"><img src="https://img.shields.io/badge/WuwaTappo-v1.0.6%20(CN%20%2F%20Global)-blue?style=flat-square" alt="WuwaTappo v1.0.6"></a>
  <a href="DISCLAIMER.txt"><img src="https://img.shields.io/badge/Platform-Windows%20x64-0078D6?style=flat-square" alt="Windows x64"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/Changelog-更新记录-6f42c1?style=flat-square" alt="Changelog"></a>
</p>

</div>

> [!IMPORTANT]
> **完全免费开源，仅供娱乐使用，创作者概不负责。**  
> 本项目为 WuwaTappo 1.0.6 的非官方辅助增强版本，与库洛游戏不存在官方关联；原程序、角色、配件、表情及素材权利归各自权利人所有。若你通过任何渠道付费购得本工具，请立即申请退款。

---

## ✨ v1.0.6.4 重点更新

- 🪶 **极致轻量架构与安装/卸载重构（v1.0.6.4 新增）**：统一 Setup 安装目录与 `runtime/` 实际运行路径，修复卸载残留进程并自动清理释放缓存与自启任务；精简安装包冗余检验文档；闲置键鼠定时器零唤醒、中文模式零词表内存分配与 DOM 监听休眠、宿主物理工作集自动瘦身，并立即清理过期运行库节省磁盘空间。
- 🌐 **三语完整支持（简体中文 / 日本語 / English）**：首次启动与「设置 → 程序与更新 → 显示语言」现已完整支持 **日本語**，无缝衔接官方 1.0.6 原生日语界面，覆盖全部 Helper 控件、排行榜、Webhook、主题互动台词、拉海洛方块小游戏、国际服登录窗口、录制 TXT 与免责说明。
- ⚡ **三层智能更新引擎（免重启热更 + 增量补丁 + 整包兜底）**：
  - **前端免重启热更新（`*-hotui-*.js`）**：纯界面/前端脚本更新仅约百 KB，下载校验后原地重载，**不关桌宠、不断线、零重启生效**。
  - **二进制增量补丁（`.wtdelta` / `WTDP0002`）**：含底层/内核改动时优先拉取几十 KB ～ 2 MB 差分补丁（较 66 MB 完整包节省 **97%～99.9%** 流量），本机毫秒级合成并核验 SHA-256，更新重启时自动跳过退出 Webhook 防止云挂机顶号。
  - **整包自动兜底**：无对应补丁或任意校验异常时自动无缝回退整包下载，支持 GitHub 与 GH-Proxy 下载源。
- 🏆 **社区排行榜欧气榜 v2（Helper × Native 联合开发）**：由核武柒 & Daniel_兔兔联合开发，升级至 `X-Wuwa-Schema: 2`（0–100 欧气指数）并新增金/紫/蓝/绿各品质出货数量与占比条；仅公开游戏昵称与遮罩 UID，绝不上传官方登录 Token、Cuid 或 Cookie。
- 🔔 **开放式生命周期 Webhook / 推送（兼容 ServerChan）**：支持 ServerChan（`sctapi.ftqq.com/...send`）或兼容该格式的第三方 Bot / 云挂机服务，支持 `start`、`exit`、`chest`（开箱出金/紫播报）与 `ping` 连通测试；链接使用 Windows DPAPI 本机加密保存，不随配置导出。
- 🎯 **完整适配官方 WuwaTappo v1.0.6**：兼容国服（CN）与国际服（Global）独立会话、官方原生随机换装/输入随机表情、DualSense 原生输入与过期会话保护。

---

## 📦 下载与安装（v1.0.6.4）

> [!NOTE]
> 启动或升级前，请先从 Windows 系统托盘完全退出正在运行的 WuwaTappo 或旧版 Helper，并确保系统保留 **Microsoft Edge WebView2 Runtime**。

| 发行文件 | 说明 | GitHub 下载 | GH-Proxy 备用 |
| :--- | :--- | :---: | :---: |
| **完整版单文件 EXE** | 推荐：免安装单文件，含国服/国际服、全部功能与在线更新 | [下载 EXE](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4.exe) |
| **轻量版 Lite EXE** | 仅保留基础辅助（`+10000`、低保、自动开箱、合成提醒） | [下载 Lite](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Lite.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Lite.exe) |
| **标准安装程序 Setup** | 自动创建开始菜单/桌面快捷方式与文档目录 | [下载 Setup](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Setup.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Setup.exe) |
| **绿色便携压缩包** | 含完整版单文件、多语言 README 与全套使用文档 | [下载 ZIP](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Portable.zip) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/Wuwatappo_Helper-1.0.6.4-Portable.zip) |
| **SHA-256 校验清单** | 核验全部发布文件完整性 | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/SHA256SUMS.txt) | — |

**可选主题包（所有 v1.0.5.2+ 版本通用，也可在完整版「外观主题」内直接在线下载）：**  
[爱弥斯 `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/aemeath.wttheme) · [达妮娅 `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/denia.wttheme) · [弗洛洛 `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.6.4/phrolova.wttheme)

> 查看 [全部历史版本](https://github.com/Fantasicrap/Wuwatappo_Helper/releases) · [完整更新记录](CHANGELOG.md) · [详细使用说明](docs/使用说明.md)

---

## 🧩 完整版 vs 轻量版

| 版本 | 包含功能 |
| :--- | :--- |
| **完整版（Full）** | 国服/国际服双区服独立会话、三语切换、键鼠与手柄映射及 TXT 录制、联机管理/历史房间/位置记忆、图鉴试装、库存分享长图、三套可选主题包（隧者兵装 / 飞行雪绒播放器 / 拉海洛方块 / i弗TV）、社区排行榜、Webhook 推送、配置备份恢复、三层应用内更新 |
| **轻量版（Lite）** | 保留官方桌宠完整功能，仅加入本地 `+10000`、低保自动补点、延迟 5 秒自动开箱、平阶/升阶合成提醒；不启动手柄服务与本地 HTTP 服务 |

---

## 🚀 核心功能一览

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

## 🛠️ 从本地原件自行构建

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
