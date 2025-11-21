# run-smoke-tests.ps1 — wrapper to run Node smoke tests
param(
  [string]$BaseUrl = 'http://localhost:3000'
)

$cwd = Split-Path -Parent $MyInvocation.MyCommand.Definition
Push-Location $cwd
$env:BASE_URL = $BaseUrl
Write-Host "Running smoke tests against $BaseUrl"
node smoke_tests.js
$exit = $LASTEXITCODE
Pop-Location
exit $exit
