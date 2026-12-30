param([Parameter(Mandatory=$true)][string]$SourceExe,[Parameter(Mandatory=$true)][string]$IsccPath,[string]$OutputDirectory,[string]$SongsDirectory,[string]$SdlPath,[switch]$WithoutFanBackgrounds)
$ErrorActionPreference='Stop'
$repoRoot=Split-Path -Parent $PSScriptRoot
$version=(Get-Content -LiteralPath (Join-Path $repoRoot 'package.json') -Raw|ConvertFrom-Json).releaseVersion
$upstream=([version]$version).ToString(3)
$migrationFlag=switch($upstream){'1.0.4'{'--v104'} '1.0.5'{'--v105'} '1.0.6'{'--v106'} '1.0.7'{'--v107'} default{throw "Unsupported upstream $upstream"}}
$env:WUWA_SOURCE_EXE=(Resolve-Path -LiteralPath $SourceExe).Path
$out=if($OutputDirectory){[IO.Path]::GetFullPath($OutputDirectory)}else{Join-Path $repoRoot "dist/local-$version"}
$migration=Join-Path $repoRoot "dist/migration-$version"
$payload=Join-Path $migration 'payload.exe'
$testsDir=Join-Path $repoRoot 'tests'
& node (Join-Path $PSScriptRoot 'inspect-upstream.cjs') $env:WUWA_SOURCE_EXE (Join-Path $repoRoot "dist/upstream-$upstream")
if($LASTEXITCODE -ne 0){throw 'Extraction failed'}
# Optional theme pictures. The script reports what it skipped and never blocks the build.
& node (Join-Path $PSScriptRoot 'build-theme-assets.cjs')
& (Join-Path $PSScriptRoot 'build-theme-packs.ps1') -OutputDirectory $out -SongsDirectory $SongsDirectory -WithoutFanBackgrounds:$WithoutFanBackgrounds
& node (Join-Path $repoRoot 'patches/versions/v103/build-preview.cjs') $migrationFlag
if($LASTEXITCODE -ne 0){throw "$upstream resource migration failed"}
if(($upstream -eq '1.0.5' -or $upstream -in @('1.0.6','1.0.7')) -and ([version]$version -ge [version]'1.0.5.3')){
 & node (Join-Path $repoRoot 'patches/versions/v103/build-preview.cjs') $migrationFlag --global
 if($LASTEXITCODE -ne 0){throw 'Global resource migration failed'}
}
& node (Join-Path $testsDir 'test-v103-suite.cjs')
if($LASTEXITCODE -ne 0){throw "$upstream migration verification failed"}
$hostArgs=@{OutputDirectory=$out;PayloadPath=$payload}
if($SdlPath){$hostArgs.SdlPath=$SdlPath}
& (Join-Path $PSScriptRoot 'build-controller-host.ps1') @hostArgs
& node (Join-Path $repoRoot 'patches/versions/v103/build-preview.cjs') $migrationFlag --lite
if($LASTEXITCODE -ne 0){throw 'Lite resource migration failed'}
& node (Join-Path $testsDir 'test-v103-preview.cjs') --lite
if($LASTEXITCODE -ne 0){throw 'Lite migration verification failed'}
$liteOut=Join-Path $out 'lite'
& (Join-Path $PSScriptRoot 'build-controller-host.ps1') -OutputDirectory $liteOut -Lite
Copy-Item -LiteralPath (Join-Path $liteOut "Wuwatappo_Helper-$version-Lite.exe") -Destination $out -Force
if($upstream -in @('1.0.6','1.0.7') -and [version]$version -ge [version]'1.0.6.6'){
 & node (Join-Path $repoRoot 'patches/versions/v103/build-preview.cjs') $migrationFlag --lite --global
 if($LASTEXITCODE -ne 0){throw 'Global Lite resource migration failed'}
 & node (Join-Path $testsDir 'test-v103-preview.cjs') --lite --global
 if($LASTEXITCODE -ne 0){throw 'Global Lite migration verification failed'}
 $globalLiteOut=Join-Path $out 'lite-global'
 & (Join-Path $PSScriptRoot 'build-controller-host.ps1') -OutputDirectory $globalLiteOut -Lite -GlobalLite
 Copy-Item -LiteralPath (Join-Path $globalLiteOut "Wuwatappo_Helper-$version-Lite-Global.exe") -Destination $out -Force
}
if($upstream -eq '1.0.7'){
 & node (Join-Path $testsDir 'test-v107-catalog.cjs')
 if($LASTEXITCODE -ne 0){throw 'Catalog refresh verification failed'}
}
& (Join-Path $testsDir 'test-launcher.ps1') -DistributionDirectory $out -PayloadPath $payload
& (Join-Path $testsDir 'test-helper-update.ps1') -DistributionDirectory $out
$extractArgs=@{DistributionDirectory=$out;PayloadPath=$payload}
$globalPayload=Join-Path $repoRoot "dist/migration-$version-global/payload.exe"
if(Test-Path -LiteralPath $globalPayload){$extractArgs.GlobalPayloadPath=$globalPayload}
& (Join-Path $testsDir 'test-stream-extract.ps1') @extractArgs
& (Join-Path $testsDir 'test-controller-events.ps1') -DistributionDirectory $out
& (Join-Path $testsDir 'test-raw-input.ps1') -DistributionDirectory $out
& (Join-Path $testsDir 'test-helper-http.ps1') -DistributionDirectory $out
& (Join-Path $PSScriptRoot 'package.ps1') -IsccPath $IsccPath -OutputDirectory $out
if($upstream -eq '1.0.7'){
 & (Join-Path $testsDir 'test-release-files.ps1') -ReleaseDirectory (Join-Path $out 'release')
 & (Join-Path $testsDir 'test-package.ps1') -DistributionDirectory $out
}
Copy-Item -LiteralPath (Join-Path $migration 'checkpoint.json') -Destination (Join-Path $out 'migration-checkpoint.json') -Force
