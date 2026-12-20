#!/usr/bin/env pwsh
# =============================================================================
# Run Cypress feature files sequentially in headless Chrome
# Cypress closes after each feature file and starts fresh for the next
# =============================================================================

$ErrorActionPreference = "Stop"

$workspaceRoot = "c:\Workspace\Blog Website with Cypress Web Automation\Blog_Website"
$specs = @(
    "cypress\e2e\guest user\home\home.feature",
    "cypress\e2e\standard user\standardUser.feature",
    "cypress\e2e\admin user\adminUser.feature"
)

Set-Location $workspaceRoot

# Bypass execution policy for this process only
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force

$overallSuccess = $true

foreach ($spec in $specs) {
    Write-Host "`n==============================================" -ForegroundColor Cyan
    Write-Host "Running: $spec" -ForegroundColor Cyan
    Write-Host "==============================================" -ForegroundColor Cyan

    npx cypress run --spec "$spec" --browser chrome --headless
    $exitCode = $LASTEXITCODE

    if ($exitCode -eq 0) {
        Write-Host "PASSED: $spec" -ForegroundColor Green
    } else {
        Write-Host "FAILED: $spec (exit code: $exitCode)" -ForegroundColor Red
        $overallSuccess = $false
    }

    # Cypress run process exits automatically after each spec,
    # so the next iteration starts a fresh Cypress instance.
}

Write-Host "`n==============================================" -ForegroundColor Cyan
if ($overallSuccess) {
    Write-Host "ALL TESTS PASSED" -ForegroundColor Green
    exit 0
} else {
    Write-Host "SOME TESTS FAILED" -ForegroundColor Red
    exit 1
}