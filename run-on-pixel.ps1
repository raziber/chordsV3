# Define your phone's IP address and Expo device name
# TODO: Update this IP address to match your phone's current IP on the new network
# To find your phone's IP: Settings → Wi-Fi → Tap connected network → Look for IP address
# $deviceIP = "192.168.1.152"  # Diranga 2 Wi-Fi
# $deviceIP = "132.69.204.20"   # University Wi-Fi
# $deviceIP = "192.168.1.117"   # Mom's Home Wi-Fi
# $deviceIP = "192.168.1.126"   # Dad's Home Wi-Fi
$deviceIP = "192.168.31.157"   # May's Home Wi-Fi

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

# Check if we're connected via Wi-Fi
$devices = & $adbPath devices
if ($devices -match "$deviceIP:5555\s+device") {
    Write-Host "Connected to $deviceIP over Wi-Fi"
    
    # Disconnect any USB connections to avoid conflicts
    Write-Host "Checking for USB connections to disconnect..."
    $deviceLines = $devices -split "`n" | Where-Object { $_ -match "device$" -and $_ -notmatch ":5555" }
    foreach ($line in $deviceLines) {
        if ($line -match "^([^\s]+)\s+device") {
            $usbDevice = $matches[1]
            Write-Host "Disconnecting USB device: $usbDevice"
            & $adbPath disconnect $usbDevice | Out-Null
        }
    }
    
    Write-Host "Launching Expo on Wi-Fi device..."
    # Use the specific Wi-Fi device ID instead of device name
    npx expo run:android --device "$deviceIP:5555"
} else {
    Write-Host "Could not connect to $deviceIP. Check if the phone is on and on the same network."
}
