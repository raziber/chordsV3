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
        $debugPort = Read-Host "Couldn't auto-detect debug port - enter it manually (5555 works after usb-tcpip)"
    }

    $target = "${deviceIP}:${debugPort}"
    Write-Host "`nConnecting to $target ..."
    & $adb connect $target | Out-Null
    Start-Sleep 1

    $deviceRegex = [regex]'^([^\s]+)\s+device$'
    & $adb devices | ForEach-Object {
        if ($deviceRegex.IsMatch($_) -and ($_ -notmatch $target) -and ($_ -notmatch '_adb-tls-connect\._tcp')) {
            $id = $deviceRegex.Match($_).Groups[1].Value
            & $adb disconnect $id | Out-Null
        }
    }
}

$deviceList = & $adb devices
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
    Write-Host "Failed to get device state - exiting."; exit 1
}

Write-Host "`nLaunching Expo ..."
$env:ANDROID_SERIAL = $deviceIP
npx expo run:android
