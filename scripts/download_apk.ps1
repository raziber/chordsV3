# =============================
# ADB Wi-Fi Connect + Expo Run
# =============================

$ipOptions = @(
    @{ Name = "Diranga 2 Wi-Fi"; IP = "192.168.1.159" }
    @{ Name = "University Wi-Fi"; IP = "132.69.204.20" }
    @{ Name = "Mom's Home Wi-Fi"; IP = "192.168.1.117" }
    @{ Name = "Dad's Home Wi-Fi"; IP = "192.168.1.126" }
    @{ Name = "May's Home Wi-Fi"; IP = "192.168.31.157" }
)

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

# Optional: Expo prebuild
$needPrebuild = Read-Host "Run expo prebuild? (y/n)"
if ($needPrebuild -match '^(y|yes)$') {
    npx expo prebuild
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Expo prebuild failed - exiting."; exit 1
    }
}

# Build + install APK
Write-Host "`n🛠 Building APK..."
cd android
./gradlew assembleRelease
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Gradle build failed - exiting."; cd ..; exit 1
}
cd ..

Write-Host "`n📱 Installing APK to $deviceIP ..."
& $adb install -r android/app/build/outputs/apk/debug/app-debug.apk

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ APK installed successfully. You can now launch it from the phone's app drawer (offline)."
} else {
    Write-Host "❌ APK installation failed."
}
