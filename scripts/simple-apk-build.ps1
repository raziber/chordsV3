# =============================
# APK Builder Script
# Author: Razi Berg
# =============================

# Get IP addresses from phone-ip.txt
$ipFile = ".\scripts\phone-ip.txt"
if (-not (Test-Path $ipFile)) {
    Write-Host "IP file not found: $ipFile"
    exit 1
}

$ipContent = Get-Content $ipFile
$ipOptions = @()
foreach ($line in $ipContent) {
    if ($line -match 'Name\s*=\s*"([^"]+)";\s*IP\s*=\s*"([0-9.]+)"') {
        $ipOptions += @{ Name = $Matches[1]; IP = $Matches[2] }
    }
}

if (-not $ipOptions) {
    Write-Host "No valid IP addresses found"
    exit 1
}

Write-Host "Select your network:"
for ($i = 0; $i -lt $ipOptions.Count; $i++) {
    Write-Host "$($i+1). $($ipOptions[$i].Name) ($($ipOptions[$i].IP))"
}

$choice = Read-Host "Enter number"
if ($choice -notmatch '^\d+$' -or $choice -lt 1 -or $choice -gt $ipOptions.Count) {
    Write-Host "Invalid choice"
    exit 1
}

$deviceIP = $ipOptions[$choice-1].IP
Write-Host "Selected: $deviceIP"

# ADB Connection
$adb = "adb"

$needPair = Read-Host "Need to pair? (y/n)"
if ($needPair -eq "y" -or $needPair -eq "yes") {
    $pairPort = Read-Host "Enter pairing port"
    $pairCode = Read-Host "Enter pairing code"
    & $adb pair "${deviceIP}:${pairPort}" $pairCode
    if ($LASTEXITCODE) {
        Write-Host "Pair failed"
        exit 1
    }
    Start-Sleep 1
}

# Check if already connected
$deviceList = & $adb devices
$deviceAlreadyConnected = $false
foreach ($line in $deviceList) {
    if ($line -match '^\S+\s+device$') {
        $deviceAlreadyConnected = $true
        break
    }
}

if (-not $deviceAlreadyConnected) {
    $debugPort = Read-Host "Enter debug port (try 5555)"
    $target = "${deviceIP}:${debugPort}"
    Write-Host "Connecting to $target"
    
    & $adb disconnect | Out-Null
    Start-Sleep 1
    & $adb connect $target
    Start-Sleep 2
}

# Verify connection
$deviceList = & $adb devices
$deviceFound = $false
foreach ($line in $deviceList) {
    if ($line -match '^\S+\s+device$') {
        $deviceFound = $true
        break
    }
}

if (-not $deviceFound) {
    Write-Host "Connection failed"
    exit 1
}

Write-Host "Connected successfully"

# Build options
Write-Host "Select build type:"
Write-Host "1. Debug APK (requires Metro server running)"
Write-Host "2. Release APK (standalone, no Metro needed)"
Write-Host ""
Write-Host "For offline/standalone use, choose Release (2)"
$buildChoice = Read-Host "Enter 1 or 2"

if ($buildChoice -eq "1") {
    $buildType = "Debug"
    $gradleTask = "assembleDebug"
    $apkPath = "android/app/build/outputs/apk/debug/app-debug.apk"
    Write-Host "Warning: Debug APKs require Metro server to be running!"
} else {
    $buildType = "Release"
    $gradleTask = "assembleRelease"
    $apkPath = "android/app/build/outputs/apk/release/app-release.apk"
    Write-Host "Building standalone Release APK..."
}

# Prebuild option
$needPrebuild = Read-Host "Run expo prebuild? (y/n)"
if ($needPrebuild -eq "y" -or $needPrebuild -eq "yes") {
    Write-Host "Running expo prebuild..."
    npx expo prebuild
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Prebuild failed"
        exit 1
    }
}

# Build APK
Write-Host "Building $buildType APK..."
Set-Location android

if (-not (Test-Path "gradlew")) {
    Write-Host "gradlew not found"
    Set-Location ..
    exit 1
}

./gradlew $gradleTask
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed"
    Set-Location ..
    exit 1
}

Set-Location ..

# Install APK
if (-not (Test-Path $apkPath)) {
    Write-Host "APK not found at $apkPath"
    exit 1
}

Write-Host "Installing APK..."

# Handle multiple devices by targeting the selected IP
$target = "${deviceIP}:37399"  # Use the IP we connected to
Write-Host "Installing to device: $target"

# First uninstall old version for clean install
Write-Host "Uninstalling old version..."
& $adb -s $target uninstall com.raziber.chordsV3 2>$null

# Install new version
& $adb -s $target install $apkPath

if ($LASTEXITCODE -eq 0) {
    Write-Host "APK installed successfully!"
    Write-Host "You can now launch the app from your phone - it will work offline!"
} else {
    Write-Host "Installation failed"
    exit 1
}
