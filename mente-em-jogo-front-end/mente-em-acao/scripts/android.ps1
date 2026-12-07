param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]] $ExpoArgs
)

$ErrorActionPreference = 'Stop'

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$workspaceRoot = (Resolve-Path (Join-Path $projectRoot '..\..')).Path
$gradleHome = Join-Path $workspaceRoot '.g'

New-Item -ItemType Directory -Path $gradleHome -Force | Out-Null
$env:GRADLE_USER_HOME = $gradleHome

Write-Host "Usando cache Gradle do workspace: $gradleHome"
& npx.cmd expo run:android @ExpoArgs
exit $LASTEXITCODE
