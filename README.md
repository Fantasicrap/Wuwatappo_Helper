<div align="center">

# Wuwatappo_Helper

**鸣潮桌宠 WuwaTappo v1.0.7 的开源免费 Windows 增强工具**

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/🇨🇳_简体中文-当前阅读-2ea44f?style=for-the-badge" alt="简体中文"></a>
  <a href="docs/i18n/README.zh-TW.md"><img src="https://img.shields.io/badge/繁體中文-切換-555555?style=for-the-badge" alt="繁體中文"></a>
  <a href="docs/i18n/README.ja.md"><img src="https://img.shields.io/badge/🇯🇵_日本語-切り替え-555555?style=for-the-badge" alt="日本語"></a>
  <a href="docs/i18n/README.ko.md"><img src="https://img.shields.io/badge/한국어-전환-555555?style=for-the-badge" alt="한국어"></a>
  <a href="docs/i18n/README.en.md"><img src="https://img.shields.io/badge/🇺🇸_English-Switch-555555?style=for-the-badge" alt="English"></a>
</p>

<p>
  <a href="https://fantasicrap.github.io/Wuwatappo_Helper/"><img src="https://img.shields.io/badge/Website-项目官网-df639c?style=flat-square" alt="Website"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.7.2"><img src="https://img.shields.io/badge/Release-v1.0.7.2-orange?style=flat-square" alt="Release v1.0.7.2"></a>
  <a href="https://github.com/Fantasicrap/Wuwatappo_Helper/releases"><img src="https://img.shields.io/badge/WuwaTappo-v1.0.7%20(CN%20%2F%20Global)-blue?style=flat-square" alt="WuwaTappo v1.0.7"></a>
  <a href="DISCLAIMER.txt"><img src="https://img.shields.io/badge/Platform-Windows%20x64-0078D6?style=flat-square" alt="Windows x64"></a>
  <a href="docs/README.md"><img src="https://img.shields.io/badge/Docs-文档中心-0969da?style=flat-square" alt="Docs"></a>
  <a href="ARCHITECTURE.md"><img src="https://img.shields.io/badge/Architecture-技术架构-1f883d?style=flat-square" alt="Architecture"></a>
  <a href="https://fantasicrap.github.io/Wuwatappo_Helper/#download"><img src="https://img.shields.io/badge/QQ群-1130030892-12B7F5?style=flat-square" alt="QQ Group 1130030892"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/Changelog-更新记录-6f42c1?style=flat-square" alt="Changelog"></a>
</p>

</div>

> [!IMPORTANT]
> **完全免费开源，仅供娱乐使用，创作者概不负责。**  
> 从旧版本升级时，请先从托盘退出旧版，再下载对应的完整程序或安装包。本次没有增量补丁。
>
> 本项目为 WuwaTappo 1.0.7 的非官方辅助增强版本，与库洛游戏不存在官方关联；原程序、角色、配件、表情及素材权利归各自权利人所有。若你通过任何渠道付费购得本工具，请立即申请退款。

## 🌐 Helper 显示语言

| 使用版本 | 可选语言 |
| :--- | :--- |
| [v1.0.7.2 正式版](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/tag/v1.0.7.2) | 简体中文、**繁體中文**、日本語、**한국어**、English |

首次启动时选择语言，之后可在「设置 → 程序与更新 → 显示语言」中更改。新增的繁中、韩语适用于国服、国际服和 Lite。官网和 README 的语言可单独切换，不影响桌宠设置。

**Lite 区服选择**。国服使用 `Wuwatappo_Helper-1.0.7.2-Lite.exe`，国际服使用 `Wuwatappo_Helper-1.0.7.2-Lite-Global.exe`，通过内置 WebView2 登录。两款 Lite 都只保留基础辅助，不能在应用内切服。切换显示语言不会切换区服。

## v1.0.7.2 更新内容

国服完整版打开「设置 → 账号与兑换 → TappoHang · 上线设备 → 全部设备」，可查看当前账号的官方设备列表。只有本机与已核对的配对虚拟机支持切换。其他设备仍可在官方「管理设备」窗口操作。

**虚拟机托管需要配套服务端部署和配对。** 请先向服务管理员确认是否已开通。开通后，在独立 Windows 虚拟机内用手机号或 UID 完成一次官方登录，并保持该 Windows 用户会话运行。本机保存个人 HTTPS Webhook 并启用启动、退出通知。正常退出后虚拟机默认等待 25 秒接管，重新打开本机 Helper 即让虚拟机待命。游戏 Token 无需复制给挂机服务。Lite 和国际服不启用这项功能。

断电、强制结束进程或网络故障可能使退出通知丢失。官方登录过期后需在虚拟机重新验证。传统复制 Token 的托管方式仍沿用原设备名。

## v1.0.7.1 更新内容

- **适配 WuwaTappo 1.0.7**。保留官方设备管理，设备休眠后暂停自动开箱、补点和合成。
- **面板缩放和位置记忆**。拖动窗口边角，或按住 Ctrl 滚动滚轮，文字、按钮和图标会一起缩放。按 Ctrl + 0 恢复默认大小。重开面板会恢复上次的位置和尺寸。
- **背包恢复两行完整图标**。完整版把分享和低内存导出移到顶部。背包或图鉴缺图时会补查官方目录。只要接口和资源格式兼容，新皮肤就能随目录刷新，获取资格仍由官方决定。
- **运行文件跟随启动器**。完整版和 Lite 均使用程序旁的 `runtime` 文件夹，请选择可写目录。偏好和 WebView 缓存仍可能保存在系统用户目录。

## ✨ v1.0.6.7 新增功能（完整版专属）

- **合成页一键批量合成**：长期挂机攒下大量重复素材后，可直接一键批量合成（沿用原版规则，每种收集物固定保留 1 个），串行节流并可随时点击停止；默认首次弹出轻量预览确认（支持勾选低→高级联、仅平阶顶阶与「以后不再提示」，可在设置中随时恢复）。
- **多产物自适应展开与合成记录**：1 件产出保持原版居中特效，2–3 件横向铺开三圆依次弹出，4 件及以上切换为紧凑展开墙；合成页左中侧新增「合成记录」，按账号本地记录消耗材料与获得物品（区分一键批量 / 后台自动 / 手动单次，含 `NEW` 标记）。
- **后台自动合成守护**：在「设置 → 基础与挂机」可选开启满 10 重复自动升阶、满 5 顶阶重复（金色角色 / 紫色配件 / 紫色表情）自动平阶，以及「顶阶全图鉴集齐后自动跳过平阶」；默认关闭，与手动操作互斥且记入合成记录。

## v1.0.6.6 新增选项

以下两项仅在完整版提供，默认关闭。

- **设置 → 桌面与游戏模式 → 省资源模式**。隐藏桌宠时暂停爱弥斯和达妮娅的部分待机动画，计数、联机和自动开箱照常运行。
- **库存 → 库存分享 → 低内存导出**。把长图分成高度较小的图片保存，保持原有宽度和画质。仅对当前库存页生效。

---

## ✨ 历史更新 · v1.0.6.5

- 🏆 **社区排行榜退榜重连修复与跨端平滑切换（v1.0.6.5）**：修复点击「退出排行榜」后本机误删凭据导致重新参与时误触无凭据恢复冷却的问题（现保留本机既有凭据，点击「同意并参与 / 重新启用」首次同步即自动携带 `rejoin: true` 立即恢复上榜）；细化 `401` 同步报错文案，明确区分冷却等待（1 天或联系管理员允许重领）、网络恢复频控与服务端关闭自动恢复；配合新版排行榜服务端实现 Helper ↔ WuwaTappoNative 无缝切换并继承历史数据。
- 🪶 **极致轻量架构与安装/卸载重构（v1.0.6.4+）**：统一 Setup 安装目录与 `runtime/` 实际运行路径，修复卸载残留进程并自动清理释放缓存与受管自启任务；精简安装包冗余检验文档；闲置键鼠定时器零唤醒、中文模式零词表内存分配与 DOM 监听休眠、宿主物理工作集自动瘦身，并立即清理过期运行库节省磁盘空间。
- 🌐 **三语完整支持（简体中文 / 日本語 / English）**：首次启动与「设置 → 程序与更新 → 显示语言」现已完整支持 **日本語**，无缝衔接官方 1.0.6 原生日语界面，覆盖全部 Helper 控件、排行榜、Webhook、主题互动台词、拉海洛方块小游戏、国际服登录窗口、录制 TXT 与免责说明。
- ⚡ **三层智能更新引擎（免重启热更 + 增量补丁 + 整包兜底）**：
  - **前端免重启热更新（`*-hotui-*.js`）**：纯界面/前端脚本更新仅约百 KB，下载校验后原地重载，**不关桌宠、不断线、零重启生效**。
  - **二进制增量补丁（`.wtdelta` / `WTDP0002`）**：含底层/内核改动时优先拉取小体积差分补丁（如 `1.0.6.4 → 1.0.6.5` 仅 **1.94 MB**，节省 **97.1%** 流量；`1.0.6.3 → 1.0.6.5` 仅 **3.24 MB**），本机毫秒级还原并核验 SHA-256，更新重启时自动跳过退出 Webhook 防止云挂机顶号。
  - **整包自动兜底**：无对应补丁或任意校验异常时自动无缝回退整包下载，支持 GitHub 与 GH-Proxy 下载源。
- 🏆 **社区排行榜欧气榜 v2（Helper × Native 联合开发）**：由核武柒 & Daniel_兔兔联合开发，升级至 `X-Wuwa-Schema: 2`（0–100 欧气指数）并新增金/紫/蓝/绿各品质出货数量与占比条；仅公开游戏昵称与遮罩 UID，绝不上传官方登录 Token、Cuid 或 Cookie。
- 🔔 **开放式生命周期 Webhook / 推送（兼容 ServerChan）**：支持 ServerChan（`sctapi.ftqq.com/...send`）或兼容该格式的第三方 Bot / 云挂机服务，支持 `start`、`exit`、`chest`（开箱出金/紫播报）与 `ping` 连通测试；链接使用 Windows DPAPI 本机加密保存，不随配置导出。

---

## 📦 下载与安装（v1.0.7.2）

> [!NOTE]
> 启动或升级前，请先从 Windows 系统托盘完全退出正在运行的 WuwaTappo 或旧版 Helper，并确保系统保留 **Microsoft Edge WebView2 Runtime**。

| 发行文件 | 说明 | GitHub 下载 | GH-Proxy 备用 |
| :--- | :--- | :---: | :---: |
| **完整版单文件 EXE** | 推荐：免安装单文件，含国服/国际服、全部功能与在线更新 | [下载 EXE](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2.exe) |
| **国服 Lite EXE** | 仅保留基础辅助（`+10000`、低保、自动开箱、合成提醒） | [下载 Lite](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite.exe) |
| **国际服 Lite EXE** | 同样的基础辅助，内置 WebView2 国际服登录 | [下载 Lite Global](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite-Global.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Lite-Global.exe) |
| **标准安装程序 Setup** | 统一安装/运行目录，自动创建快捷方式并支持干净卸载 | [下载 Setup](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Setup.exe) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Setup.exe) |
| **绿色便携压缩包** | 含完整版单文件、多语言 README 与开源许可声明 | [下载 ZIP](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Portable.zip) | [镜像下载](https://gh-proxy.com/https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/Wuwatappo_Helper-1.0.7.2-Portable.zip) |
| **SHA-256 校验清单** | 核验全部发布文件完整性 | [SHA256SUMS.txt](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/SHA256SUMS.txt) | — |

**可选主题包（所有 v1.0.5.2+ 版本通用，也可在完整版「外观主题」内直接在线下载）：**  
[爱弥斯 `aemeath.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/aemeath.wttheme) · [达妮娅 `denia.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/denia.wttheme) · [弗洛洛 `phrolova.wttheme`](https://github.com/Fantasicrap/Wuwatappo_Helper/releases/download/v1.0.7.2/phrolova.wttheme)

---

## 🧩 完整版 vs 轻量版（v1.0.7.2）

| 版本 | 包含功能 |
| :--- | :--- |
| **完整版（Full）** | 国服/国际服双区服独立会话、五语切换、键鼠与手柄映射及 TXT 录制、联机管理/历史房间/位置记忆、图鉴试装、库存分享长图、三套可选主题包（隧者兵装 / 飞行雪绒播放器 / 拉海洛方块 / i弗TV）、社区排行榜、Webhook 推送、配置备份恢复、三层应用内更新 |
| **轻量版（Lite）** | 保留官方桌宠完整功能，仅加入本地 `+10000`、低保自动补点、延迟 5 秒自动开箱、平阶/升阶合成提醒；不启动手柄服务与本地 HTTP 服务 |

---

## 🚀 核心功能一览

- **基础辅助与合成提醒**：本地 `+10000`（带防连点）、余额低于 `10000` 自动低保补点、宝箱到期延迟 5 秒自动领取、平阶（5 重复）/ 升阶（10 重复）独立合成提醒。
- **键鼠与手柄映射及录制**：支持 26 键、可自定义 9 键的「鸣潮专属」、手柄（Xbox / PS / Nintendo / 通用 + SDL3 原生采集与校准）与输入气泡四种模式，支持 `Ctrl+Alt+F10` 录制、APM 摘要复制与 TXT 导出。详见 [手柄使用说明](docs/guides/手柄使用说明.md)。
- **联机管理与历史房间**：快捷键「仅显示自己」、逐人显隐、横排/纵排/自定义位置记忆、按账号保存最近 100 个历史房间（支持搜索、备注与置顶）。详见 [联机位置记忆](docs/guides/联机位置记忆.md)。
- **库存分享长图与图鉴试装**：一键生成按角色/配件/表情分组的高清库存长图（含稀有度占比饼图与官方参考概率）；本地图鉴试装支持随时预览任意装扮与六槽表情。详见 [库存稀有度](docs/guides/库存稀有度.md) · [图鉴试装](docs/guides/图鉴试装.md)。
- **外观主题与专属互动**：支持在设置内直接在线下载、导入或卸载主题包，均支持自定义面板背景与署名展示。详见 [主题说明](docs/guides/主题.md) · [i弗TV 说明](docs/guides/i弗TV.md)：
  - **爱弥斯**：小爱粉配色、装备爱弥斯触发「隧者兵装」伴飞/激光/大剑动效、点击计数栏星星打开「飞行雪绒播放器」（支持本地音乐文件夹、音量与播放模式）。
  - **达妮娅**：珍珠雾紫配色、生日蛋糕、虚质之手、拟态泡泡、剪纸小人宝箱提醒，以及独立窗口小游戏「拉海洛方块」。
  - **弗洛洛**：彼岸绯红配色、专属「i弗TV」（BE/HE 动画分支、缚誓之核掉落与拾取、自定义按键台词气泡）。
- **配置备份、Token 工具与按需运行**：支持一键导出/导入本地设置 JSON（严格不含登录凭据）；提供纯本地剪贴板 Token 复制按钮；闲置零轮询降耗并自动清理过期缓存。详见 [按需运行优化说明](docs/dev/按需运行优化说明.md)。

> **导出文件默认位置**：录制的 TXT 与库存分享 PNG 均走 WebView2 下载通道，默认保存在 Windows「下载」文件夹（`%USERPROFILE%\Downloads`）。

---

## 📚 文档导航与项目结构

| 入口 | 面向读者 | 说明 |
| :--- | :--- | :--- |
| [📖 文档导航中心 (`docs/README.md`)](docs/README.md) | 全体用户 | 汇总全部使用手册、排查指南与历史归档 |
| [🏗️ 技术架构总览 (`ARCHITECTURE.md`)](ARCHITECTURE.md) | 开发者 | 系统拓扑图、C# 宿主与 WebView2 注入原理、三层更新引擎说明 |
| [🤝 贡献与构建指南 (`CONTRIBUTING.md`)](CONTRIBUTING.md) | 开发者 | 环境搭建、本地编译打包流程、测试运行方式与 PR 规范 |
| [📝 完整更新记录 (`CHANGELOG.md`)](CHANGELOG.md) | 全体用户 | 历代版本变更详情 |

<details>
<summary><b>📁 展开查看仓库目录结构</b></summary>

```text
Wuwatappo_Helper/
├── native/              # Windows .NET 4.x 原生宿主（生命周期、本地 HTTP、SDL3、增量更新、主题托管、排行榜与 Webhook）
├── patches/             # WebView2 前端增强模块（按功能域分包）
│   ├── core/            # 基础辅助、自动开箱、设置分组、更新 UI、按需运行与备份
│   ├── i18n/            # 简中 / 繁中 / 日语 / 韩语 / 英语运行库与按需加载词表
│   ├── input/           # 键鼠/手柄映射面板、自定义快捷键与输入录制
│   ├── room/            # 联机房间历史、排布位置记忆与逐人显隐
│   ├── social/          # 社区排行榜、库存分享长图、图鉴试装与互动动效
│   ├── themes/          # 爱弥斯 / 达妮娅 / 弗洛洛主题与拉海洛方块小游戏
│   ├── assets/          # 开源自绘图标与提示词素材
│   └── versions/        # 官方各版本（v103 / v104 / v105 / v106 / v107）符号映射与 AST 注入器
├── scripts/             # 构建、压包、差分补丁生成（WTDP0002 / hotui）与发布校验脚本
├── installer/           # Inno Setup 6 安装与干净卸载脚本
├── tests/               # 单元测试、Playwright 界面测试、宿主/更新/安装包自动化验证与夹具
├── docs/                # 分层文档（guides/ 用户指南、dev/ 开发文档、i18n/ 多语 README、archive/ 归档）
├── site/                # GitHub Pages 项目官网（支持 4 套真实主题实时换肤、五语切换与自动同步 Release）
└── .github/             # Issue / PR 模板与校验发布 / Pages 工作流
```

</details>

<details>
<summary><b>🛠️ 展开查看：从官方原件本地自行构建</b></summary>

仓库仅包含补丁与构建脚本，不提交官方解包二进制、同人素材或账号数据。构建前请准备已核验的官方原件：

```text
WuwaTappo.exe 1.0.7
SHA-256: b0e619ffc017937e1c34e61e5c7f33b0d5b5c0b6a0417e14de5803b5ed2b9841
```

```powershell
# 1. 解包官方 1.0.7 资源并生成完整版和 Lite 的国服、国际服载荷
$env:WUWA_SOURCE_EXE="<WuwaTappo.exe 路径>"
node scripts/inspect-upstream.cjs $env:WUWA_SOURCE_EXE dist\upstream-1.0.7
pnpm run build:v107
pnpm run build:v107:global
pnpm run build:v107:lite
pnpm run build:v107:lite:global

# 2. 编译完整版与 Lite 版单文件 EXE（需 Windows .NET 4.x csc.exe 与 SDL3 3.4.18 x64）
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<SDL3.dll 路径>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite -GlobalLite

# 3. 打包安装程序、便携 ZIP 与 SHA256SUMS.txt（需 Inno Setup 6）
pwsh -File scripts/package.ps1 -IsccPath "<ISCC.exe 路径>" -OutputDirectory dist\out
```

更多测试与增量补丁命令请参见 [贡献与构建指南](CONTRIBUTING.md)。

</details>

<details>
<summary><b>❓ 展开查看：常见问题（FAQ）</b></summary>

- **旧版主题包需要重新下载吗？**  
  不需要。所有 `.wttheme` 主题包均遵循统一的 `schemaVersion: 1` 协议，在 `v1.0.5.2` 至 `v1.0.7.2` 全系列之间完全通用，升级后已导入的主题会自动保留。
- **从 `v1.0.6.4` 或 `v1.0.6.3` 升级到 `v1.0.6.5` 需要下完整包吗？**  
  不需要。在「设置 → 程序与更新」里点击「检查更新」，会自动拉取约 **1.94 MB**（`1.0.6.4`）或 **3.24 MB**（`1.0.6.3`）的 `.wtdelta` 增量补丁并在本机合成校验，启动 `1.0.6.5` 后会自动清理旧版 `runtime/` 与更新暂存残余。
- **安装版和单文件便携版有什么区别？**  
  功能完全一致。Setup 安装版会将主程序与 `runtime/` 统一放在你选择的安装目录中，卸载时会自动结束进程并清理运行缓存；单文件便携版即点即用，运行库释放到 `%LOCALAPPDATA%\Wuwatappo_Helper\runtime\`。

</details>

---

详见 [免责声明](DISCLAIMER.txt) 与 [第三方许可说明](THIRD_PARTY_NOTICES.md)。
