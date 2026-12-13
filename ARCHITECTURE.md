# 技术架构总览（Architecture）

**Wuwatappo_Helper** 采用「**原生 .NET 4.x 轻量宿主 + 本地回环 HTTP 服务 + 官方 WebView2 前端差量注入**」的三层混合架构，在不修改官方原生二进制逻辑指令的前提下，为 Windows 桌面宠 `WuwaTappo` 提供可扩展的增强能力，并保持单文件免依赖运行。

---

## 1. 系统整体拓扑

下图展示完整版。Lite 按区服单独构建，详见[构建指南](CONTRIBUTING.md)。

```mermaid
flowchart LR
    subgraph Host["Wuwatappo_Helper.exe (.NET Framework 4.x / C#)"]
        CH["ControllerHost<br/>生命周期 / 资源流式解压 / 内存回收"]
        HTTP["Loopback HTTP Bridge<br/>127.0.0.1:48642 (Origin & Header 校验)"]
        SDL["SDL3 & MouseCapture<br/>按需唤醒输入采集 (闲置 0 唤醒)"]
        UPD["HelperUpdate & PayloadDelta<br/>三层更新 (Hot-UI / WTDP0002 / 整包)"]
        EXT["扩展服务<br/>ThemePackages / MusicLibrary / Leaderboard / HangBridge"]
    end

    subgraph Pet["WuwaTappo.exe (Tauri + WebView2)"]
        MAIN["主桌宠窗口<br/>patches/core · input · room · social · themes"]
        SET["设置面板窗口<br/>动态挂载 /ui.js + patches/i18n"]
        MINI["独立子窗口<br/>DeniaGameWindow / GlobalSignInWindow"]
    end

    subgraph Remote["外部服务 (按需触发)"]
        GH["GitHub Releases / GH-Proxy<br/>版本校验 · 热更新 · 主题包"]
        LB["社区排行榜 API<br/>(仅授权后上传脱敏统计)"]
        WH["自定义 Webhook / ServerChan<br/>(DPAPI 加密 URL)"]
    end

    CH -- "流式解压并拉起子进程" --> Pet
    MAIN & SET <-- "Loopback HTTP / CORS" --> HTTP
    HTTP --- SDL
    HTTP --- UPD
    HTTP --- EXT
    UPD -. "SHA-256 校验" .-> GH
    EXT -. "可选" .-> LB
    EXT -. "可选" .-> WH
```

---

## 2. 目录与模块职责

| 目录 | 定位 | 核心内容 |
| :--- | :--- | :--- |
| `native/` | Windows 原生宿主（C#） | 单文件外壳、资源流式解压与缓存清理、本地 HTTP 服务、SDL3 手柄与键鼠按需采集、三层更新器、开机自启重定向、主题包与本地音乐托管、社区排行榜客户端与 Webhook 桥接 |
| `patches/` | WebView2 前端补丁（JS/HTML） | 按功能域拆分为 `core/`（核心守护/自动开箱/设置/更新 UI）、`i18n/`（五种界面语言及按需加载的词表）、`input/`（键鼠手柄映射与录制）、`room/`（联机房间/历史/排布）、`social/`（排行榜/分享长图/图鉴试装/互动）、`themes/`（三套角色主题与小游戏）、`versions/`（各官方版本符号表与打包脚本） |
| `scripts/` | 构建与发布工具链 | 前端资源差量注入、C# 宿主编译、资源 Deflate 压缩、国服→国际服差量生成（`WTDP0001`）、版本升级补丁生成（`WTDP0002`）、前端热更新包生成（`hotui`）与 Inno Setup 打包 |
| `installer/` | 安装与卸载脚本 | `Wuwatappo_Helper.iss`：标准安装、精确 PID 关停旧进程、统一安装/运行目录及干净卸载清理 |
| `tests/` | 自动化回归测试套件 | 覆盖纯逻辑单测、Playwright 无头界面测试、本地 HTTP 鉴权测试、增量更新与安装包静默安装校验 |
| `docs/` | 分层文档体系 | `guides/`（用户手册）、`dev/`（工程与优化文档）、`i18n/`（繁中、韩语、日语、英语 README）、`archive/`（历史迁移归档） |

---

## 3. 关键架构设计

### 3.1 资源压缩与差量封装
- **流式 Deflate 内嵌（`PayloadDelta.cs`）**：将 `WuwaTappo.exe`、`SDL3.dll` 与 `WebView2` 依赖按 Raw Deflate 压缩并附带 `.meta`（原始长度 + SHA-256），启动时直接流式校验/解压，避免大字节数组滞留 LOH；桌面拉起后通过 `TrimWorkingSetAsync` 压缩 LOH 并回收物理工作集。
- **国服 / 国际服单文件共享（`WTDP0001`）**：完整版内仅存一份国服载荷 + 一份极小的国服→国际服二进制差量（`global/WuwaTappo.delta`），切换国际服时本机实时还原。
- **Lite 单区服构建**。`-Lite` 生成国服 `Wuwatappo_Helper-<版本>-Lite.exe`。当前源码还可使用 `-Lite -GlobalLite` 生成独立的国际服 `Wuwatappo_Helper-<版本>-Lite-Global.exe`，登录使用内置 WebView2。两种 Lite 均不提供应用内切服或完整版扩展功能。显示语言与区服选择相互独立。
- **统一运行路径（Setup 安装版）**：Setup 安装的 `Wuwatappo_Helper.exe` 直接在 `{安装目录}\runtime\` 下释放运行库，实现安装路径与运行进程路径一致；单文件便携版保持使用 `%LOCALAPPDATA%\Wuwatappo_Helper\runtime\`。

### 3.2 原位 Brotli 注入与体积预算
- `patches/versions/v103/build-preview.cjs` 基于 AST 定位官方前端资源中的精确锚点，注入 `patches/` 各模块后重新以 Brotli 压缩并原位回写到载荷镜像内。
- 每个官方资源块都有严格的压缩体积上限（`budget`），因此：
  - 高频更新、纯 UI 或重交互模块（如手柄 UI、历史房间弹窗、排行榜面板、更新面板、达妮娅/弗洛洛主题）优先编译到宿主托管的 `/ui.js`（`controller-ui.js`），既释放官方资源 Brotli 预算，又支持**免重启热更新**。

### 3.3 三层应用内更新引擎（`HelperUpdate.cs`）
1. **前端免重启热更新（`*-hotui-for-*.js`）**：纯 `/ui.js` 改动时仅下载约百 KB 脚本，核验 GitHub 官方 `digest` 后热替换内存字节缓存并自增 `uiRevision`，面板原地刷新生效、不断开官方连接。
2. **二进制增量补丁（`*-from-*.wtdelta` / `WTDP0002`）**：含 C# 或官方载荷改动时，通过滚动哈希块匹配 + Deflate 生成差分包，客户端本机毫秒级逐字节还原目标 EXE 并验证 SHA-256 与内嵌版本号；更新重启时自动跳过退出 Webhook 防止云挂机误判掉线。
3. **整包自动兜底**：无匹配补丁或任意网络/校验异常时无缝回退完整 EXE 下载，支持 GitHub 直连与 GH-Proxy 镜像自动降级。

### 3.4 按需唤醒与零闲置开销
- **键鼠采集（`MouseCapture.cs`）**：无前端 `/mouse` 或 `/player-scroll` 请求时完全停止定时器和低级钩子（0 次/秒唤醒）；仅在需求活跃的 750ms 窗口内挂载钩子并以 30 Hz 轮询 `GetAsyncKeyState`（兼顾管理员权限游戏窗口的 UIPI 穿透）。
- **手柄采集（`ControllerHost.cs`）**：仅在前端轮询 `/state` 时初始化 SDL3，无需求时立即 `SDL_Quit()` 释放句柄。
- **多语言按需加载（`patches/i18n/helper-locale.js`）**。简中（`zh`）模式下不解析翻译词表，`MutationObserver` 保持断开。切换到繁中（`tw`）、韩语（`kr`）、日语（`jp`）或英语（`en`）时，按需解析所选语言的词表并开启监听。
