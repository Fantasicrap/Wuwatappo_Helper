param([Parameter(Mandatory=$true)][string]$IsccPath,[string]$OutputDirectory)
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$distDir = if ($OutputDirectory) { [IO.Path]::GetFullPath($OutputDirectory) } else { Join-Path $repoRoot 'dist' }
$taskPackage = Get-Content -LiteralPath (Join-Path $repoRoot 'package.json') -Raw | ConvertFrom-Json
$helperVersion = if ($taskPackage.releaseVersion) { $taskPackage.releaseVersion } else { $taskPackage.version }
$compilerFile = (Resolve-Path -LiteralPath $IsccPath).Path
& $compilerFile ('/DSourceDir=' + $distDir) ('/DOutputDir=' + $distDir) ('/DAppVersion=' + $helperVersion) (Join-Path $repoRoot 'installer/Wuwatappo_Helper.iss')
if ($LASTEXITCODE -ne 0) { throw 'Installer compilation failed' }
& (Join-Path $repoRoot 'tests/test-icon.ps1') -DistributionDirectory $distDir -IncludeInstaller
$portableDir = Join-Path $distDir 'portable/Wuwatappo_Helper'
if (Test-Path -LiteralPath $portableDir) { Remove-Item -LiteralPath $portableDir -Recurse -Force }
New-Item -ItemType Directory -Path $portableDir -Force | Out-Null
$exeName = "Wuwatappo_Helper-$helperVersion.exe"
Copy-Item -LiteralPath (Join-Path $distDir $exeName) -Destination $portableDir -Force
foreach ($name in @('README.md','DISCLAIMER.txt','THIRD_PARTY_NOTICES.md','CONTRIBUTING.md','ARCHITECTURE.md','CHANGELOG.md')) {
    Copy-Item -LiteralPath (Join-Path $repoRoot $name) -Destination $portableDir -Force
}
Copy-Item -LiteralPath (Join-Path $repoRoot 'docs') -Destination $portableDir -Recurse
New-Item -ItemType Directory -Path (Join-Path $portableDir 'licenses') -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $repoRoot 'licenses/SDL3-LICENSE.txt') -Destination (Join-Path $portableDir 'licenses') -Force
$zipPath = Join-Path $distDir "Wuwatappo_Helper-$helperVersion-Portable.zip"
if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
Compress-Archive -LiteralPath $portableDir -DestinationPath $zipPath -Force
$releaseNames = @($exeName,"Wuwatappo_Helper-$helperVersion-Lite.exe","Wuwatappo_Helper-$helperVersion-Setup.exe","Wuwatappo_Helper-$helperVersion-Portable.zip")
$globalLiteName = "Wuwatappo_Helper-$helperVersion-Lite-Global.exe"
if ([version]$helperVersion -ge [version]'1.0.6.6' -or (Test-Path -LiteralPath (Join-Path $distDir $globalLiteName))) {
    $releaseNames += $globalLiteName
}
foreach ($extra in @(Get-ChildItem -LiteralPath $distDir -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "Wuwatappo_Helper-$helperVersion-from-*.wtdelta" -or $_.Name -like "Wuwatappo_Helper-$helperVersion-hotui-for-*.js" } | Sort-Object Name)) {
    $releaseNames += $extra.Name
}
if ([version]$helperVersion -ge [version]'1.0.5.2') {
    $releaseNames += @('aemeath.wttheme','denia.wttheme','phrolova.wttheme')
}
$checksums = foreach ($name in $releaseNames) { $digest = (Get-FileHash -LiteralPath (Join-Path $distDir $name) -Algorithm SHA256).Hash.ToLower(); "$digest  $name" }
[IO.File]::WriteAllLines((Join-Path $distDir 'SHA256SUMS.txt'), [string[]]$checksums, [Text.UTF8Encoding]::new($false))
Write-Output "Release artifacts: $distDir"
