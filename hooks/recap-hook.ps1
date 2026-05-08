$ErrorActionPreference = "SilentlyContinue"

param(
    [Parameter(Position=0)]
    [string]$Action = "show"
)

$RecapHost = "http://127.0.0.1:17321"

switch ($Action) {
    "show"   { Invoke-RestMethod -Uri "$RecapHost/show" -Method Post -ErrorAction SilentlyContinue | Out-Null }
    "hide"   { Invoke-RestMethod -Uri "$RecapHost/hide" -Method Post -ErrorAction SilentlyContinue | Out-Null }
    "next"   { Invoke-RestMethod -Uri "$RecapHost/next" -Method Post -ErrorAction SilentlyContinue | Out-Null }
    "status" { Invoke-RestMethod -Uri "$RecapHost/status" -Method Get -ErrorAction SilentlyContinue }
    default  { Write-Host "Usage: recap-hook.ps1 [show|hide|next|status]" }
}
