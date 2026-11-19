Add-Type -AssemblyName System.Drawing

$srcIconPath = 'G:\Apps\Lord-sWords\scratch\trans_test.png'

if (!(Test-Path $srcIconPath)) {
    Write-Error "Source transparent icon not found at $srcIconPath"
    exit 1
}

function Save-ResizedPng($sourcePath, $destPath, $width, $height) {
    $srcImg = [System.Drawing.Image]::FromFile($sourcePath)
    $destBitmap = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($destBitmap)
    $g.Clear([System.Drawing.Color]::Transparent)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($srcImg, 0, 0, $width, $height)
    
    $destDir = [System.IO.Path]::GetDirectoryName($destPath)
    if (![string]::IsNullOrEmpty($destDir) -and !(Test-Path $destDir)) {
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    }
    
    $destBitmap.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $destBitmap.Dispose()
    $srcImg.Dispose()
}

# 1. Generate Public Web Icons (Transparent PNG)
Save-ResizedPng $srcIconPath 'public\app-icon.png' 512 512
Save-ResizedPng $srcIconPath 'public\app-icon-32.png' 32 32
Save-ResizedPng $srcIconPath 'public\app-icon-64.png' 64 64
Save-ResizedPng $srcIconPath 'public\app-icon-128.png' 128 128

# 2. Generate Tauri Desktop Icons (Transparent PNG)
Save-ResizedPng $srcIconPath 'src-tauri\icons\32x32.png' 32 32
Save-ResizedPng $srcIconPath 'src-tauri\icons\64x64.png' 64 64
Save-ResizedPng $srcIconPath 'src-tauri\icons\128x128.png' 128 128
Save-ResizedPng $srcIconPath 'src-tauri\icons\128x128@2x.png' 256 256
Save-ResizedPng $srcIconPath 'src-tauri\icons\icon.png' 512 512
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square30x30Logo.png' 30 30
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square44x44Logo.png' 44 44
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square71x71Logo.png' 71 71
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square89x89Logo.png' 89 89
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square107x107Logo.png' 107 107
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square142x142Logo.png' 142 142
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square150x150Logo.png' 150 150
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square284x284Logo.png' 284 284
Save-ResizedPng $srcIconPath 'src-tauri\icons\Square310x310Logo.png' 310 310
Save-ResizedPng $srcIconPath 'src-tauri\icons\StoreLogo.png' 50 50

# 3. Create Multi-Resolution ICO with True Transparency
function Create-Ico($sizes, $destPath) {
    $msList = @()
    foreach ($s in $sizes) {
        $tempPng = [System.IO.Path]::GetTempFileName() + '.png'
        Save-ResizedPng $srcIconPath $tempPng $s $s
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

Create-Ico @(16, 24, 32, 48, 64, 128, 256) 'src-tauri\icons\icon.ico'
Create-Ico @(16, 32, 48, 64) 'public\favicon.ico'

Write-Output "Successfully generated all transparent desktop and web icons!"
