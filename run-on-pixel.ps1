# Define your phone's IP address and Expo device name
$deviceIP = "192.168.1.158"
$deviceName = "Pixel_6"
$adbPath = "adb"  # Use full path if needed

Write-Host "📡 Connecting to $deviceIP..."
& $adbPath connect "$deviceIP`:5555" | Out-Null

# Wait for connection to stabilize
Start-Sleep -Seconds 1

# Check if device is connected
$devices = & $adbPath devices
if ($devices -match "$deviceIP:5555\s+device") {
    Write-Host "✅ Connected to $deviceIP over Wi-Fi"
    Write-Host "🚀 Launching Expo on $deviceName..."
    npx expo run:android --device $deviceName
} else {
    Write-Host "❌ Could not connect to $deviceIP. Check if the phone is on and on the same network."
}
