# 参与贡献与本地构建指南（Contributing）

感谢你对 **Wuwatappo_Helper** 的关注！无论是修复 Bug、优化性能、完善日语/英语翻译还是补充文档，都非常欢迎提交 Issue 或 Pull Request。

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
| **官方原件** | `WuwaTappo.exe 1.0.6`（SHA-256：`6bd0f9411dcbe44a54911a708cb2f792a5afa22c1a6f0f86d9ee10555074bd96`） |

---

## 3. 从官方原件完整构建

```powershell
# 0. 解包官方 1.0.6 前端资源到 dist/upstream-1.0.6（首次执行一次即可）
node scripts/inspect-upstream.cjs "<WuwaTappo.exe 路径>" dist\upstream-1.0.6

# 1. 生成国服 / 国际服 / Lite 前端注入载荷（会校验语法与 Brotli 体积预算）
pnpm run build:v106
pnpm run build:v106:global
pnpm run build:v106:lite

# 2. 编译完整版与轻量版 C# 单文件宿主 EXE
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -SdlPath "<SDL3.dll 路径>"
pwsh -File scripts/build-controller-host.ps1 -OutputDirectory dist\out -Lite

# 3. （可选）生成二进制增量补丁 (.wtdelta) 与免重启前端热更新包 (-hotui-)
node scripts/build-helper-patch.cjs "<旧版.exe>" "dist\out\Wuwatappo_Helper-<新版>.exe" "dist\out\Wuwatappo_Helper-<新版>-from-<旧版>.wtdelta"
node scripts/build-helper-hotui.cjs "<新版>" "<旧EXE版>" dist\out

# 4. 打包 Setup 安装程序、Portable ZIP 与 SHA256SUMS.txt
pwsh -File scripts/package.ps1 -IsccPath "<ISCC.exe 路径>" -OutputDirectory dist\out
```

---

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
pwsh -File tests/test-launcher.ps1 -DistributionDirectory dist\out -PayloadPath dist\migration-1.0.6.4\payload.exe
pwsh -File tests/test-helper-update.ps1 -DistributionDirectory dist\out
pwsh -File tests/test-icon.ps1 -DistributionDirectory dist\out -IncludeInstaller
```

---

## 5. 开发与 PR 建议

1. **优先把新面板 UI 放在宿主 `/ui.js`**：官方 `panel` 和 `settings` 资源块的 Brotli 压缩余量非常紧俏；新增设置卡片或独立功能面板建议接入 `scripts/build-controller-host.ps1` 与 `scripts/build-helper-hotui.cjs` 托管的模块清单。
2. **同步维护三语词表**：若新增中文界面文案，请同步补充 [helper-en.txt](patches/i18n/helper-en.txt) 与 [helper-jp.txt](patches/i18n/helper-jp.txt)，保持三语条目一一对应。
3. **小步提交、清晰说明**：PR 请按模板说明改动动机、涉及模块以及你实际跑过的测试项。
