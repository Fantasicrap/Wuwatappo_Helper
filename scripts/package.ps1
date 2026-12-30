param([Parameter(Mandatory=$true)][string]$IsccPath,[string]$OutputDirectory,[string]$ReleaseDirectory)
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
foreach ($name in @('README.md','DISCLAIMER.txt','THIRD_PARTY_NOTICES.md','CHANGELOG.md')) {
    Copy-Item -LiteralPath (Join-Path $repoRoot $name) -Destination $portableDir -Force
}
# Only include the reviewed end-user documents, never dev, archive or test outputs.
foreach ($name in Get-Content -LiteralPath (Join-Path $PSScriptRoot 'release-docs.txt') -Encoding UTF8) {
    if ($name -notmatch '^docs/(guides|i18n)/[^/\\]+\.md$') { throw "Unexpected package path: $name" }
    $file = Join-Path $portableDir $name
    New-Item -ItemType Directory -Path (Split-Path -Parent $file) -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $repoRoot $name) -Destination $file
}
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
# Match the release workflow. Cross-upstream patches and hot UI scripts
# cannot be published with this release.
$patchPattern = '^Wuwatappo_Helper-' + [regex]::Escape($helperVersion) + '-from-(?<base>\d+\.\d+\.\d+\.\d+)\.wtdelta$'
foreach ($extra in (Get-ChildItem -LiteralPath $distDir -File -Filter '*.wtdelta' | Sort-Object Name)) {
    if ($extra.Name -cnotmatch $patchPattern) { continue }
    $base = [version]$Matches.base
    if ($base.ToString(3) -eq ([version]$helperVersion).ToString(3) -and $base -lt [version]$helperVersion) {
        $releaseNames += $extra.Name
    }
}
if ([version]$helperVersion -ge [version]'1.0.5.2') {
    $releaseNames += @('aemeath.wttheme','denia.wttheme','phrolova.wttheme')
}
$checksums = foreach ($name in $releaseNames) { $digest = (Get-FileHash -LiteralPath (Join-Path $distDir $name) -Algorithm SHA256).Hash.ToLower(); "$digest  $name" }
[IO.File]::WriteAllLines((Join-Path $distDir 'SHA256SUMS.txt'), [string[]]$checksums, [Text.UTF8Encoding]::new($false))
$releaseDir = if ($ReleaseDirectory) { [IO.Path]::GetFullPath($ReleaseDirectory) } else { Join-Path $distDir 'release' }
New-Item -ItemType Directory -Force -Path $releaseDir | Out-Null
$publish = $releaseNames + 'SHA256SUMS.txt'
foreach ($entry in Get-ChildItem -LiteralPath $releaseDir -Force) {
    if ($entry.PSIsContainer -or $entry.Name -cnotin $publish -or ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Unexpected release entry: $($entry.Name). Choose an empty ReleaseDirectory."
    }
}
foreach ($name in $publish) {
    $source = Join-Path $distDir $name
    $copy = Join-Path $releaseDir $name
    Copy-Item -LiteralPath $source -Destination $copy -Force
    if ((Get-FileHash -LiteralPath $copy).Hash -ne (Get-FileHash -LiteralPath $source).Hash) { throw "Release copy mismatch: $name" }
}
Write-Output "Release artifacts: $releaseDir"
