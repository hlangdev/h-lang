# Download, verify SHA-256, and install the prebuilt Windows x86_64 H toolchain.
[CmdletBinding()]
param(
  [string]$Version = $env:H_VERSION,
  [string]$Prefix = $env:H_PREFIX,
  [switch]$NoPath
)

$ErrorActionPreference = 'Stop'
$Repo = 'buntatoes/h-lang'
$Target = 'windows-x86_64'

if (-not [Environment]::Is64BitOperatingSystem) {
  throw "Unsupported Windows architecture: prebuilt releases target 64-bit Windows (x86_64)."
}

if ([string]::IsNullOrWhiteSpace($Prefix)) {
  $baseDir = if (-not [string]::IsNullOrWhiteSpace($env:LOCALAPPDATA)) { $env:LOCALAPPDATA } else { Join-Path $HOME '.local' }
  $Prefix = Join-Path $baseDir 'h'
}

function Resolve-LatestTag([string]$Repository) {
  $latestUrl = "https://github.com/$Repository/releases/latest"
  try {
    $req = [System.Net.HttpWebRequest]::Create($latestUrl)
    $req.Method = 'HEAD'
    $req.AllowAutoRedirect = $true
    $req.UserAgent = 'h-install-ps1'
    $resp = $req.GetResponse()
    try {
      $finalUri = $resp.ResponseUri.AbsoluteUri
    } finally {
      $resp.Close()
    }
    $tag = ($finalUri.TrimEnd('/') -split '/')[-1]
    if ($tag -match '^v[0-9]') { return $tag }
  } catch {
  }

  $apiUrl = "https://api.github.com/repos/$Repository/releases/latest"
  $rel = Invoke-RestMethod -Uri $apiUrl -Headers @{ 'User-Agent' = 'h-install-ps1' }
  if ($rel -and $rel.tag_name -match '^v[0-9]') {
    return [string]$rel.tag_name
  }
  throw "Failed to resolve latest H release tag from GitHub."
}

$Tag = if ([string]::IsNullOrWhiteSpace($Version)) {
  Resolve-LatestTag $Repo
} elseif ($Version.StartsWith('v')) {
  $Version
} else {
  "v$Version"
}

$VerNum = $Tag.TrimStart('v')
$Asset = "h-$VerNum-$Target.zip"
$BaseUrl = "https://github.com/$Repo/releases/download/$Tag"

$TmpRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("h-install-" + [System.Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $TmpRoot | Out-Null

try {
  $ZipPath = Join-Path $TmpRoot $Asset
  $SumsPath = Join-Path $TmpRoot 'SHA256SUMS.txt'
  $ExtractDir = Join-Path $TmpRoot 'extract'

  Write-Host "Downloading H $Tag ($Target)..."
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.ServicePointManager]::SecurityProtocol
  Invoke-WebRequest -UseBasicParsing -Uri "$BaseUrl/$Asset" -OutFile $ZipPath
  Invoke-WebRequest -UseBasicParsing -Uri "$BaseUrl/SHA256SUMS.txt" -OutFile $SumsPath

  $ExpectedSha = $null
  foreach ($line in (Get-Content -Path $SumsPath)) {
    if ($line -match '^\s*([0-9A-Fa-f]{64})\s+\*?(\./)?(.+?)\s*$') {
      if ($Matches[3] -eq $Asset) {
        $ExpectedSha = $Matches[1].ToLowerInvariant()
        break
      }
    }
  }
  if (-not $ExpectedSha) {
    throw "Checksum entry for '$Asset' not found in SHA256SUMS.txt."
  }

  $ActualSha = (Get-FileHash -Algorithm SHA256 -Path $ZipPath).Hash.ToLowerInvariant()
  if ($ActualSha -ne $ExpectedSha) {
    throw "SHA-256 mismatch for ${Asset}: expected $ExpectedSha, got $ActualSha"
  }

  Expand-Archive -Path $ZipPath -DestinationPath $ExtractDir -Force
  $InnerDir = Join-Path $ExtractDir "h-$VerNum-$Target"
  if (-not (Test-Path (Join-Path $InnerDir 'bin\hlc.exe'))) {
    throw "Unexpected archive layout in $Asset (missing bin\hlc.exe)."
  }

  $BinDir = Join-Path $Prefix 'bin'
  $ShareH = Join-Path $Prefix 'share\h'
  if (Test-Path $ShareH) { Remove-Item -Recurse -Force $ShareH }
  New-Item -ItemType Directory -Force -Path $Prefix | Out-Null

  Copy-Item -Recurse -Force (Join-Path $InnerDir '*') $Prefix

  if (-not $NoPath) {
    $UserPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $Entries = @()
    if (-not [string]::IsNullOrWhiteSpace($UserPath)) {
      $Entries = $UserPath -split ';' | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }
    }
    $NormalizedBin = $BinDir.TrimEnd('\').ToLowerInvariant()
    $HasBin = $false
    foreach ($e in $Entries) {
      if ($e.Trim().TrimEnd('\').ToLowerInvariant() -eq $NormalizedBin) {
        $HasBin = $true
        break
      }
    }
    if (-not $HasBin) {
      $NewUserPath = if ($Entries.Count -gt 0) { ($Entries -join ';') + ';' + $BinDir } else { $BinDir }
      [Environment]::SetEnvironmentVariable('Path', $NewUserPath, 'User')
    }
    if (($env:Path -split ';') -notcontains $BinDir) {
      $env:Path = "$BinDir;$env:Path"
    }
  }

  Write-Host "Installed H $Tag to $Prefix"
  $HlcExe = Join-Path $BinDir 'hlc.exe'
  if (Test-Path $HlcExe) {
    & $HlcExe --version
  }
  Write-Host ""
  Write-Host "Note: Linking Windows executables requires Visual Studio Build Tools ('Desktop development with C++') or MinGW-w64 (--linker gnu)."
  if (-not $NoPath) {
    Write-Host "If 'hlc' is not recognized in another window, restart your terminal so the updated User PATH takes effect."
  }
} finally {
  if (Test-Path $TmpRoot) {
    Remove-Item -Recurse -Force $TmpRoot -ErrorAction SilentlyContinue
  }
}
