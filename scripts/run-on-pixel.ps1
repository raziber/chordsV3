# =============================
# ADB Wi-Fi Connect + Expo Run
# =============================
# Works with Android 11+ wireless-debug **pairing workflow**
# - Pick Wi-Fi -> pair (IP:pairPort + 6-digit code) -> auto-detect debug port -> run Expo
# Falls back to manual debug-port entry or classic `adb tcpip 5555`

# --- 0. config: common Wi-Fi subnets you use ---
$ipOptions = @(
    @{ Name = "Diranga 2 Wi-Fi"; IP = "192.168.1.157" }
    @{ Name = "University Wi-Fi"; IP = "132.69.204.20" }
    @{ Name = "Mom's Home Wi-Fi"; IP = "192.168.1.117" }
    @{ Name = "Dad's Home Wi-Fi"; IP = "192.168.1.126" }
    @{ Name = "May's Home Wi-Fi"; IP = "192.168.31.157" }
)

# --- 1. choose network ---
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

# adb binary (assume in PATH)
$adb = "adb"

# --- 2. (optional) do pairing ---
$needPair = Read-Host "Need to pair? (y/n)"
if ($needPair -match '^(y|yes)$') {
    $pairPort = Read-Host "Enter *pairing* port shown with 6-digit code"
    $pairCode = Read-Host "Enter 6-digit pairing code"
    & $adb pair "${deviceIP}:${pairPort}" $pairCode
    if ($LASTEXITCODE) { Write-Host "Pair failed"; exit 1 }
    Start-Sleep 1       # allow phone to start debug service
}

# --- 3. detect proper debug transport (skip mDNS alias) ---
function Get-DebugPort($ip) {
    & $adb devices |
        Select-String -Pattern "$($ip):\d+\s+device$" |
        Where-Object { $_.Line -notmatch '_adb-tls-connect._tcp' } |
        ForEach-Object {
            if ($_.Line -match "$($ip):(\d+)") { return $Matches[1] }
        }
}
$debugPort = Get-DebugPort $deviceIP

# if auto-detection failed ask user
if (-not $debugPort) {
    $debugPort = Read-Host "Couldn't auto-detect debug port - enter it manually (5555 works after usb-tcpip)"
}

# --- 4. connect / ensure single transport ---
$target = "${deviceIP}:${debugPort}"
Write-Host "`nConnecting to $target ..."
& $adb connect $target | Out-Null
Start-Sleep 1

# disconnect any other "device" lines
$deviceRegex = [regex]'^([^\s]+)\s+device$'
& $adb devices | ForEach-Object {
    if ($deviceRegex.IsMatch($_) -and ($_ -notmatch $target) -and ($_ -notmatch '_adb-tls-connect\._tcp')) {
        $id = $deviceRegex.Match($_).Groups[1].Value
        & $adb disconnect $id | Out-Null
    }
}

# verify
& $adb devices
$deviceList = & $adb devices
if ($deviceList -match [regex]::Escape($target) + '\s+device') {
    Write-Host "Successfully connected to $target"
} else {
    Write-Host "Failed to get device state - exiting."; exit 1
}

# --- 5. run Expo on that specific device ---
Write-Host "`nLaunching Expo on $target ..."
$env:ANDROID_SERIAL = $target
npx expo run:android
