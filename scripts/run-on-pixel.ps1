# Define your phone's IP address and Expo device name
# TODO: Update this IP address to match your phone's current IP on the new network
# To find your phone's IP: Settings → Wi-Fi → Tap connected network → Look for IP address
$deviceIP = "192.168.1.152"  # Diranga 2 Wi-Fi
# $deviceIP = "132.69.204.20"   # University Wi-Fi
# $deviceIP = "192.168.1.118"   # Mom's Home Wi-Fi
# $deviceIP = "192.168.1.126"   # Dad's Home Wi-Fi
# $deviceIP = "192.168.31.157"   # May's Home Wi-Fi

$adbPath = "adb"

Write-Host "Connecting to $deviceIP..."
Write-Host "Make sure your phone has:"
Write-Host "  1. Developer options enabled"
Write-Host "  2. USB debugging enabled"  
Write-Host "  3. Wireless debugging enabled"
Write-Host "  4. Is on the same Wi-Fi network as this computer"
Write-Host ""

& $adbPath connect "$deviceIP`:5555" | Out-Null

Start-Sleep -Seconds 1

# Check connected devices
$devices = & $adbPath devices
Write-Host "Current devices:"
Write-Host $devices
Write-Host ""

# Look for any wireless device (either IP:5555 format or wireless debugging format)
$deviceLines = $devices -split "`n" | Where-Object { $_ -match "device$" }
$targetDevice = $null

foreach ($line in $deviceLines) {
    if ($line -match "^([^\s]+)\s+device") {
        $deviceId = $matches[1]
        Write-Host "Found device: $deviceId"
        
        # Prefer the IP:5555 format, but accept any wireless device
        if ($deviceId -match "$deviceIP:5555" -or $deviceId -match "adb-.*-.*\._adb-tls-connect\._tcp") {
            $targetDevice = $deviceId
            Write-Host "Selected Wi-Fi device: $targetDevice"
            break
        }
    }
}

if ($targetDevice) {
    # Disconnect any other devices to avoid conflicts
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
    
    # Try different approaches to ensure Expo uses our device
    if ($targetDevice -match "^$deviceIP:5555$") {
        # Standard IP:port format
        npx expo run:android --device "$targetDevice"
    } else {
        # For wireless debugging format, try without explicit device first
        # as Expo might auto-detect it better
        Write-Host "Using wireless debugging device, letting Expo auto-detect..."
        $env:ANDROID_SERIAL = $targetDevice
        npx expo run:android
    }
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
