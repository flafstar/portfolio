# Rebuilds the website and both PDF portfolios (EN + JA).
# Run from PowerShell:  powershell -ExecutionPolicy Bypass -File "D:\ZenGuk\Works\Zen Portfolio\make-pdf.ps1"
# Output: v2\Zen_Portfolio_EN.pdf and v2\Zen_Portfolio_JA.pdf (linked from the site).

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $root
node build.mjs
Pop-Location

$chrome = @(
  "C:\Program Files\Google\Chrome\Application\chrome.exe",
  "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $chrome) { Write-Error "Chrome or Edge not found."; exit 1 }

$profileDir = Join-Path $env:TEMP "zen-portfolio-pdf"
foreach ($lang in 'en', 'ja') {
  $src = ([System.Uri](Join-Path $root "deck\$lang.html")).AbsoluteUri
  $pdf = Join-Path $root ("v2\Zen_Portfolio_" + $lang.ToUpper() + ".pdf")
  & $chrome --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf-no-header --virtual-time-budget=20000 --user-data-dir="$profileDir" --print-to-pdf="$pdf" $src 2>$null | Out-Null
  if (Test-Path $pdf) { "{0}  {1:N1} MB" -f $pdf, ((Get-Item $pdf).Length / 1MB) } else { "FAILED: $pdf" }
}
