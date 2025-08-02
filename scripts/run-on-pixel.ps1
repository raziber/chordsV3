# =============================
# ADB Wi-Fi Connect + Expo Run
# =============================

# get the IP addresses from the phone-ip.txt file
# which are stored in the format:
# Name = "Dad's Home Wi-Fi"; IP = "192.168.1.126"
# Name = "May's Home Wi-Fi"; IP = "192.168.31.157"
$ipFile = ".\scripts\phone-ip.txt"
if (-not (Test-Path $ipFile)) {
    Write-Host "IP file not found: $ipFile - exiting."; exit 1
}
$ipContent = Get-Content $ipFile
if (-not $ipContent) {
    Write-Host "IP file is empty: $ipFile - exiting."; exit 1
}

# Parse the IP addresses from the file
$ipOptions = @()
foreach ($line in $ipContent) {
    if ($line -match 'Name\s*=\s*"([^"]+)";\s*IP\s*=\s*"(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})"') {
        $ipOptions += @{ Name = $Matches[1]; IP = $Matches[2] }
    }
}
if (-not $ipOptions) {
    Write-Host "No valid IP addresses found in the file - exiting."; exit 1
}

Write-Host "`nSelect your Wi-Fi network:"
for ($i = 0; $i -lt $ipOptions.Count; $i++) {
    Write-Host "$($i+1). $($ipOptions[$i].Name) ($($ipOptions[$i].IP))"
}
$choice = Read-Host "Enter number"
if ($choice -notmatch '^\d+$' -or $choice -lt 1 -or $choice -gt $ipOptions.Count) {
    Write-Host "Invalid choice - exiting."; exit 1
}
$deviceIP = $ipOptions[$choice-1].IP
Write-Host "Selected IP: $deviceIP"

$adb = "adb"

$needPair = Read-Host "Need to pair? (y/n)"
if ($needPair -match '^(y|yes)$') {
    $pairPort = Read-Host "Enter *pairing* port shown with 6-digit code"
    $pairCode = Read-Host "Enter 6-digit pairing code"
    & $adb pair "${deviceIP}:${pairPort}" $pairCode
    if ($LASTEXITCODE) { Write-Host "Pair failed"; exit 1 }
    Start-Sleep 1
}

$deviceAlreadyConnected = $false
$deviceList = & $adb devices
foreach ($line in $deviceList) {
    if ($line -match '^\S+\s+device$') {
        $deviceAlreadyConnected = $true
        break
    }
}

if (-not $deviceAlreadyConnected) {
    function Get-DebugPort($ip) {
        & $adb devices |
            Select-String -Pattern "$($ip):\d+\s+device$" |
            Where-Object { $_.Line -notmatch '_adb-tls-connect._tcp' } |
            ForEach-Object {
                if ($_.Line -match "$($ip):(\d+)") { return $Matches[1] }
            }
    }

    $debugPort = Get-DebugPort $deviceIP
    if (-not $debugPort) {
        Write-Host "`nFor most reliable connection:"
        Write-Host "1. Connect phone via USB"
        Write-Host "2. Run: adb tcpip 5555"
        Write-Host "3. Use port 5555"
        Write-Host ""
        $debugPort = Read-Host "Couldn't auto-detect debug port - enter it manually"
    }

    $target = "${deviceIP}:${debugPort}"
    Write-Host "`nConnecting to $target ..."
    
    # Disconnect any existing connections to avoid conflicts
    & $adb disconnect | Out-Null
    Start-Sleep 1
    
    # Connect to the device
    $connectResult = & $adb connect $target 2>&1
    Write-Host "Connection result: $connectResult"
    Start-Sleep 2
    
    # Verify connection with retry logic
    $maxRetries = 3
    $retryCount = 0
    $connected = $false
    
    while ($retryCount -lt $maxRetries -and -not $connected) {
        $deviceList = & $adb devices 2>&1
        Write-Host "Current devices: $deviceList"
        
        foreach ($line in $deviceList) {
            if ($line -match "$target\s+device$") {
                $connected = $true
                break
            }
        }
        
        if (-not $connected) {
            $retryCount++
            Write-Host "Connection attempt $retryCount failed, retrying..."
            & $adb disconnect | Out-Null
            Start-Sleep 1
            & $adb connect $target | Out-Null
            Start-Sleep 2
        }
    }
    
    if (-not $connected) {
        Write-Host "Failed to establish stable connection after $maxRetries attempts."
        Write-Host "Try connecting via USB first with 'adb tcpip 5555' then use port 5555"
        exit 1
    }
}

$deviceList = & $adb devices 2>&1
$deviceFound = $false
foreach ($line in $deviceList) {
    if ($line -match '^\S+\s+device$') {
        $deviceFound = $true
        break
    }
}

if ($deviceFound) {
    Write-Host "Successfully connected (device state detected)."
} else {
    Write-Host "Failed to get device state. Device list:"
    Write-Host $deviceList
    Write-Host "Exiting - try reconnecting via USB first."
    exit 1
}

Write-Host "`nLaunching Expo ..."
$env:ANDROID_SERIAL = $deviceIP
npx expo run:android
