param([Parameter(Mandatory=$true)][string]$ReleaseDirectory)
$ErrorActionPreference='Stop'
$repo=Split-Path -Parent $PSScriptRoot
$version=(Get-Content -LiteralPath (Join-Path $repo 'package.json') -Raw | ConvertFrom-Json).releaseVersion
$localReleaseRoot=(Resolve-Path -LiteralPath $ReleaseDirectory).Path
$commit='0'*40
$assets=@()
foreach($entry in Get-ChildItem -LiteralPath $localReleaseRoot -Force){
    if($entry.PSIsContainer -or ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw "Not a regular release file: $entry"}
    $assets+=[pscustomobject]@{name=$entry.Name;state='uploaded';size=$entry.Length;id=($assets.Count+1);digest=('sha256:'+(Get-FileHash -LiteralPath $entry.FullName).Hash.ToLowerInvariant())}
}
$payload=@{tag_name="v$version";target_commitish=$commit;draft=$true;html_url='local-only';assets=$assets}
# Test the actual GitHub checks against files on disk. No credentials and no HTTP.
function Get-LocalHelperMockResponse {
    if($args[0] -ne 'api' -or $args -contains '--method'){throw 'Unexpected request'}
    $global:LASTEXITCODE=0
    if($args[1] -eq 'repos/local/check/releases/1'){return ($payload|ConvertTo-Json -Depth 5 -Compress)}
    if($args[1] -like 'repos/local/check/releases/assets/*'){return Get-Content -LiteralPath (Join-Path $localReleaseRoot 'SHA256SUMS.txt')}
    throw 'Unknown mock request'
}
$check=Join-Path $repo 'scripts/publish-release.ps1'
$verify=@{Repository='local/check';ReleaseId='1';Commit=$commit;GitHubCli='Get-LocalHelperMockResponse';VerifyOnly=$true}
& $check @verify
$payload.assets+=@{name='launcher-verification.json';state='uploaded';size=20;digest='sha256:'+('a'*64)}
try{
    & $check @verify
    throw 'A test artifact escaped the release allowlist'
}catch{
    if($_.Exception.Message -notlike 'Unexpected or incomplete release asset: launcher-verification.json*'){throw}
}
Write-Output 'PASS: local release checksums and rejection of extra test files.'
