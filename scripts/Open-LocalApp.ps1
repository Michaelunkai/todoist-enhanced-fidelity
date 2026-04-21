$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$repoRoot = Split-Path -Parent $PSScriptRoot
$dockerDesktop = "C:\Program Files\Docker\Docker\Docker Desktop.exe"
$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$appUrl = "http://127.0.0.1:3000/app/inbox"
$stdoutLog = Join-Path $env:TEMP "todoist-enhanced-dev.out.log"
$stderrLog = Join-Path $env:TEMP "todoist-enhanced-dev.err.log"

function Wait-Until {
  param(
    [scriptblock]$Condition,
    [int]$TimeoutSeconds = 120,
    [int]$DelaySeconds = 3,
    [string]$FailureMessage = "Timed out waiting for condition."
  )

  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    if (& $Condition) {
      return
    }

    Start-Sleep -Seconds $DelaySeconds
  }

  throw $FailureMessage
}

function Test-DockerReady {
  docker version | Out-Null
  return $LASTEXITCODE -eq 0
}

function Stop-PortListeners {
  param([int[]]$Ports)

  $processIds = @()
  foreach ($port in $Ports) {
    $matches = netstat -ano | Select-String (":" + $port + "\s")
    foreach ($match in $matches) {
      $parts = ($match.ToString() -split "\s+") | Where-Object { $_ }
      if ($parts.Length -ge 5) {
        $processIds += [int]$parts[-1]
      }
    }
  }

  $uniqueIds = $processIds | Select-Object -Unique
  foreach ($processId in $uniqueIds) {
    if ($processId -gt 0) {
      try {
        Stop-Process -Id $processId -Force -ErrorAction Stop
      } catch {
      }
    }
  }
}

function Start-DockerDesktopIfNeeded {
  if (Test-DockerReady) {
    return
  }

  if (-not (Test-Path $dockerDesktop)) {
    throw "Docker Desktop is not installed at $dockerDesktop."
  }

  Start-Process $dockerDesktop | Out-Null

  Wait-Until `
    -TimeoutSeconds 180 `
    -DelaySeconds 5 `
    -FailureMessage "Docker Desktop did not become ready." `
    -Condition { Test-DockerReady }
}

Push-Location $repoRoot
try {
  Start-DockerDesktopIfNeeded

  docker-compose up -d postgres | Out-Host

  Wait-Until `
    -TimeoutSeconds 60 `
    -DelaySeconds 2 `
    -FailureMessage "Postgres did not become ready." `
    -Condition {
      docker exec todoist-enhanced-postgres pg_isready -U postgres -d todoist_enhanced 2>$null | Out-Null
      return $LASTEXITCODE -eq 0
    }

  if (-not (Test-Path (Join-Path $repoRoot "node_modules"))) {
    npm install | Out-Host
  }

  npm run db:generate | Out-Host
  npm run db:deploy | Out-Host
  npm run db:seed | Out-Host

  Stop-PortListeners -Ports @(3000, 3001)

  Remove-Item $stdoutLog, $stderrLog -ErrorAction SilentlyContinue

  $command = @"
Set-Location '$repoRoot'
`$env:DEV_AUTH_BYPASS='1'
`$env:NEXTAUTH_URL='http://127.0.0.1:3000'
npm run dev
"@

  Start-Process powershell `
    -ArgumentList @("-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $command) `
    -WorkingDirectory $repoRoot `
    -RedirectStandardOutput $stdoutLog `
    -RedirectStandardError $stderrLog | Out-Null

  Wait-Until `
    -TimeoutSeconds 120 `
    -DelaySeconds 3 `
    -FailureMessage "The local app did not become ready on port 3000." `
    -Condition {
      try {
        $response = Invoke-WebRequest -UseBasicParsing $appUrl -TimeoutSec 5
        return $response.StatusCode -eq 200 -and $response.Content -match "Inbox"
      } catch {
        return $false
      }
    }

  if (Test-Path $chromePath) {
    Start-Process $chromePath $appUrl | Out-Null
  } else {
    Start-Process $appUrl | Out-Null
  }

  Write-Host "Local app is ready at $appUrl"
  Write-Host "Dev server logs: $stdoutLog"
} finally {
  Pop-Location
}
