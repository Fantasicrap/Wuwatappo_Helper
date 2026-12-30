# 参与贡献与本地构建指南（Contributing）

感谢你对 **Wuwatappo_Helper** 的关注！无论是修复 Bug、优化性能、完善繁中、韩语、日语和英语翻译，还是补充文档，都非常欢迎提交 Issue 或 Pull Request。

在动手修改之前，建议先花 2 分钟阅读 [技术架构总览](ARCHITECTURE.md) 与 [界面与工程设计约定](docs/dev/设计约定.md)。

---

## 1. 开发红线（提交前必读）

- **不提交官方资产**：严禁将官方 `WuwaTappo.exe`、官方解包源码/图片、或受版权保护的同人插画/音乐提交到 Git 仓库（它们均位于 `.gitignore` 的 `dist/` 或外部目录中）。
- **严守账号隐私**：任何日志、测试夹具或网络请求均不得上传或记录官方登录 Token、Cuid 或 Cookie。
- **开源免费声明**：不要移除或绕过 `DISCLAIMER.txt` 首次启动免责说明与设置页「免责说明」入口。

---

## 2. 本地开发环境准备

| 依赖项 | 版本 / 说明 |
| :--- | :--- |
| **操作系统** | Windows 10 / 11 x64 |
| **Node.js & pnpm** | Node.js 20+（执行 `pnpm install` 安装测试与 AST 转换依赖） |
| **.NET Framework 4.x** | Windows 内置 `C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe` |
| **SDL3 运行库** | 官方 `SDL3 3.4.18 x64`（`SDL3.dll`，详见 [手柄使用说明](docs/guides/手柄使用说明.md)） |
| **Inno Setup 6** | 仅打包 `Setup.exe` 时需要（`ISCC.exe`） |
| **官方原件** | `WuwaTappo.exe 1.0.7`（SHA-256：`b0e619ffc017937e1c34e61e5c7f33b0d5b5c0b6a0417e14de5803b5ed2b9841`） |

---

## 3. 从官方原件完整构建

**Lite 区服选择**。国服使用 `Wuwatappo_Helper-1.0.7.1-Lite.exe`，国际服使用 `Wuwatappo_Helper-1.0.7.1-Lite-Global.exe`，通过内置 WebView2 登录。两款 Lite 都只保留基础辅助，不能在应用内切服。切换显示语言不会切换区服。

```powershell
# 0. 解包官方 1.0.7 前端资源到 dist/upstream-1.0.7（首次执行一次即可）
$env:WUWA_SOURCE_EXE="<WuwaTappo.exe 路径>"
node scripts/inspect-upstream.cjs $env:WUWA_SOURCE_EXE dist\upstream-1.0.7

# 1. 分别生成完整版和 Lite 的国服、国际服前端载荷（会校验语法与 Brotli 体积预算）
pnpm run build:v107
pnpm run build:v107:global
pnpm run build:v107:lite
pnpm run build:v107:lite:global

# 2. 依次编译完整版、国服 Lite、国际服 Lite 三个单文件宿主
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<SDL3.dll 路径>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite -GlobalLite

# 3. （可选）生成二进制增量补丁 (.wtdelta) 与免重启前端热更新包 (-hotui-)
node scripts/build-helper-patch.cjs "<旧版.exe>" "dist\out\Wuwatappo_Helper-<新版>.exe" "dist\out\Wuwatappo_Helper-<新版>-from-<旧版>.wtdelta"
# 仅限同一官方基线的界面更新。1.0.6.7 到 1.0.7.1 使用完整程序。
# node scripts/build-helper-hotui.cjs "<新版>" "<旧EXE版>" dist\out

# 4. 打包 Setup 安装程序、Portable ZIP 与 SHA256SUMS.txt
pwsh -File scripts/package.ps1 -IsccPath "<ISCC.exe 路径>" -OutputDirectory dist\out
```

---

仅上传输出目录下的 `release` 子目录中的发行文件。用 `tests/test-release-files.ps1 -ReleaseDirectory dist\out\release` 复查清单和摘要。工作目录中的测试报告和中间文件不随 Release 分发。

## 4. 运行自动化测试

全部测试脚本统一放在 `tests/` 目录下：

```powershell
# 核心单元与补丁逻辑测试
node tests/test-controller-core.cjs
node tests/test-payload-delta.cjs
node tests/test-v1056-features.cjs
node tests/test-input-recorder.cjs
node tests/test-room-history.cjs
node tests/test-room-visibility.cjs

# 原生宿主、更新器、图标与安装卸载校验（传入构建输出目录）
pwsh -File tests/test-package.ps1 -DistributionDirectory dist\out
pwsh -File tests/test-launcher.ps1 -DistributionDirectory dist\out -PayloadPath dist\migration-1.0.7.1\payload.exe
pwsh -File tests/test-helper-update.ps1 -DistributionDirectory dist\out
pwsh -File tests/test-icon.ps1 -DistributionDirectory dist\out -IncludeInstaller
```

---

## 5. 开发与 PR 建议

1. **优先把新面板 UI 放在宿主 `/ui.js`**：官方 `panel` 和 `settings` 资源块的 Brotli 压缩余量非常紧俏；新增设置卡片或独立功能面板建议接入 `scripts/build-controller-host.ps1` 与 `scripts/build-helper-hotui.cjs` 托管的模块清单。
2. **同步维护五种语言**。新增简中界面文案时，请同步更新[繁中](patches/i18n/helper-tw.txt)、[韩语](patches/i18n/helper-kr.txt)、[日语](patches/i18n/helper-jp.txt)和[英语](patches/i18n/helper-en.txt)词表，保持原文键与占位符一致。涉及首启或设置时，请检查五种语言都能选中、保存和再次切换。
3. **小步提交、清晰说明**：PR 请按模板说明改动动机、涉及模块以及你实际跑过的测试项。
