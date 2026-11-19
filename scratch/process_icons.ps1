Add-Type -AssemblyName System.Drawing

$srcIconPath = 'G:\Apps\Lord-sWords\scratch\trans_test.png'
$srcSplashPath = 'C:\Users\Sampad Chakrabarty\.gemini\antigravity\brain\f26aed4f-aa5e-4576-9e37-05d2b274de35\.user_uploaded\media_1794935459504_357875e9.jpg'

Copy-Item -Path $srcSplashPath -Destination 'public\splash-image.jpg' -Force

function Save-ResizedImage($sourcePath, $destPath, $width, $height) {
    $srcImg = [System.Drawing.Image]::FromFile($sourcePath)
    $destBitmap = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($destBitmap)
    $g.Clear([System.Drawing.Color]::Transparent)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($srcImg, 0, 0, $width, $height)
    $destBitmap.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $destBitmap.Dispose()
    $srcImg.Dispose()
}

Save-ResizedImage $srcIconPath 'public\app-icon.png' 512 512
Save-ResizedImage $srcIconPath 'public\app-icon-32.png' 32 32
Save-ResizedImage $srcIconPath 'public\app-icon-64.png' 64 64
Save-ResizedImage $srcIconPath 'public\app-icon-128.png' 128 128

# Tauri icons
Save-ResizedImage $srcIconPath 'src-tauri\icons\32x32.png' 32 32
Save-ResizedImage $srcIconPath 'src-tauri\icons\64x64.png' 64 64
Save-ResizedImage $srcIconPath 'src-tauri\icons\128x128.png' 128 128
Save-ResizedImage $srcIconPath 'src-tauri\icons\128x128@2x.png' 256 256
Save-ResizedImage $srcIconPath 'src-tauri\icons\icon.png' 512 512
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square30x30Logo.png' 30 30
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square44x44Logo.png' 44 44
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square71x71Logo.png' 71 71
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square89x89Logo.png' 89 89
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square107x107Logo.png' 107 107
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square142x142Logo.png' 142 142
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square150x150Logo.png' 150 150
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square284x284Logo.png' 284 284
Save-ResizedImage $srcIconPath 'src-tauri\icons\Square310x310Logo.png' 310 310
Save-ResizedImage $srcIconPath 'src-tauri\icons\StoreLogo.png' 50 50

# Also create ICO file
# An ICO file can wrap PNG bitmaps for sizes 16, 32, 48, 64, 128, 256
function Create-Ico($sizes, $destPath) {
    $msList = @()
    foreach ($s in $sizes) {
        $tempPng = [System.IO.Path]::GetTempFileName() + '.png'
        Save-ResizedImage $srcIconPath $tempPng $s $s
        $bytes = [System.IO.File]::ReadAllBytes($tempPng)
        Remove-Item $tempPng -Force
        $msList += @{ Size = $s; Bytes = $bytes }
    }
    
    $fs = [System.IO.File]::Create($destPath)
    $bw = New-Object System.IO.BinaryWriter($fs)
    
    # ICONHEADER: reserved(2), type(2=1), count(2)
    $bw.Write([uint16]0)
    $bw.Write([uint16]1)
    $bw.Write([uint16]$msList.Count)
    
    # 6 bytes header + 16 bytes per entry
    $offset = 6 + ($msList.Count * 16)
    
    foreach ($item in $msList) {
        $w = if ($item.Size -ge 256) { [byte]0 } else { [byte]$item.Size }
        $h = if ($item.Size -ge 256) { [byte]0 } else { [byte]$item.Size }
        $bw.Write([byte]$w)
        $bw.Write([byte]$h)
        $bw.Write([byte]0) # color count
        $bw.Write([byte]0) # reserved
        $bw.Write([uint16]1) # color planes
        $bw.Write([uint16]32) # bpp
        $bw.Write([uint32]$item.Bytes.Length) # image bytes size
        $bw.Write([uint32]$offset) # image offset
        $offset += $item.Bytes.Length
    }
    
    foreach ($item in $msList) {
        $bw.Write($item.Bytes)
    }
    
    $bw.Flush()
    $bw.Dispose()
    $fs.Dispose()
}

Create-Ico @(16, 32, 48, 64, 128, 256) 'src-tauri\icons\icon.ico'
Create-Ico @(16, 32, 48, 64) 'public\favicon.ico'

Write-Host "All icons generated successfully!"
