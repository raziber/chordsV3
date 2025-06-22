# ============================
# ADB Wi-Fi Connect + Expo Run
# ============================

# Define IP options
$ipOptions = @(
    @{ Name = "Diranga 2 Wi-Fi"; IP = "192.168.1.152" }
    @{ Name = "University Wi-Fi"; IP = "132.69.204.20" }
    @{ Name = "Mom's Home Wi-Fi"; IP = "192.168.1.118" }
    @{ Name = "Dad's Home Wi-Fi"; IP = "192.168.1.126" }
    @{ Name = "May's Home Wi-Fi"; IP = "192.168.31.157" }
)

# Display options
Write-Host "Select your Wi-Fi network:"
for ($i = 0; $i -lt $ipOptions.Count; $i++) {
    Write-Host "$($i + 1). $($ipOptions[$i].Name) ($($ipOptions[$i].IP))"
}

# Get selection
$choice = Read-Host "Enter the number of your choice"

if ($choice -match '^\d+$' -and $choice -ge 1 -and $choice -le $ipOptions.Count) {
    $deviceIP = $ipOptions[$choice - 1].IP
    Write-Host "Selected IP: $deviceIP"
} else {
    Write-Host "Invalid choice. Exiting."
    exit
}

# Prompt for port
$devicePort = Read-Host "Enter the port your device shows for wireless debugging (e.g. 39961)"

if (-not $devicePort -or -not ($devicePort -match '^\d+$')) {
    Write-Host "Invalid port. Exiting."
    exit
}

# adb path
$adbPath = "adb"

# Connection info
Write-Host "Connecting to ${deviceIP}:${devicePort}..."Write-Host "Make sure your phone has:"
Write-Host "  1. Developer options enabled"
Write-Host "  2. USB debugging enabled"  
Write-Host "  3. Wireless debugging enabled"
Write-Host "  4. Is on the same Wi-Fi network as this computer"
Write-Host ""

# Connect
& $adbPath connect "$deviceIP`:$devicePort"
Start-Sleep -Seconds 1

# Check connected devices
$devices = & $adbPath devices
Write-Host "Current devices:"
Write-Host $devices
Write-Host ""

# Find Wi-Fi device
$deviceLines = $devices -split "`n" | Where-Object { $_ -match "device$" }
$targetDevice = $null

foreach ($line in $deviceLines) {
    if ($line -match "^([^\s]+)\s+device") {
        $deviceId = $matches[1]
        Write-Host "Found device: $deviceId"
        
        if ($deviceId -match "${deviceIP}:${devicePort}") {
            $targetDevice = $deviceId
            Write-Host "Selected Wi-Fi device: $targetDevice"
            break
        }
    }
}

if ($targetDevice) {
    Write-Host "Checking for other connections to disconnect..."
    foreach ($line in $deviceLines) {
        if ($line -match "^([^\s]+)\s+device") {
            $deviceId = $matches[1]
            if ($deviceId -ne $targetDevice) {
                Write-Host "Disconnecting device: $deviceId"
                & $adbPath disconnect $deviceId | Out-Null
            }
        }
    }

    Write-Host "Launching Expo on Wi-Fi device: $targetDevice"
    Write-Host ""

    $env:ANDROID_SERIAL = $targetDevice
    npx expo run:android
} else {
    Write-Host "Could not find a suitable Wi-Fi device."
    Write-Host "Available devices:"
    foreach ($line in $deviceLines) {
        if ($line -match "^([^\s]+)\s+device") {
            Write-Host "  - $($matches[1])"
        }
    }
    Write-Host ""
    Write-Host "Make sure your phone is connected via wireless debugging."
}
