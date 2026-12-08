# ==============================================================================
# Film Portfolio — 15+ Minute Video Preparation Script (Windows PowerShell)
# ==============================================================================
# Usage:
#   .\scripts\prepare-video.ps1 -InputFile "C:\path\to\my-film.mp4" -Slug "my-film" -PreviewStart "00:01:20"
#
# Prerequisites:
#   Install FFmpeg: winget install Gyan.FFmpeg
#
# Output folder: .\prepared-media\<Slug>\
#   1. poster.jpg      -> High-res 16:9 cover still
#   2. preview.mp4     -> Lightweight 5-second muted hover preview (<1.5MB)
#   3. hls/master.m3u8 -> Adaptive 1080p + 720p HLS stream for smooth 15+ min playback
#
# Upload the entire .\prepared-media\<Slug>\ folder to Cloudflare R2 (10GB free, $0 egress).
# ==============================================================================

param(
  [Parameter(Mandatory = $true)]
  [string]$InputFile,

  [Parameter(Mandatory = $true)]
  [string]$Slug,

  [string]$PreviewStart = "00:00:30",
  [int]$PreviewSeconds = 5
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  Write-Error "FFmpeg is not installed. Run 'winget install Gyan.FFmpeg' and restart your terminal."
}

if (-not (Test-Path $InputFile)) {
  Write-Error "Input file not found: $InputFile"
}

$OutDir = Join-Path (Get-Location) "prepared-media\$Slug"
$HlsDir = Join-Path $OutDir "hls"
New-Item -ItemType Directory -Force -Path $HlsDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $HlsDir "1080p") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $HlsDir "720p") | Out-Null

Write-Host "[1/4] Extracting cover poster -> $OutDir\poster.jpg" -ForegroundColor Green
ffmpeg -y -ss $PreviewStart -i "$InputFile" -frames:v 1 -q:v 2 "$OutDir\poster.jpg"

Write-Host "[2/4] Generating ${PreviewSeconds}s muted hover preview -> $OutDir\preview.mp4" -ForegroundColor Green
ffmpeg -y -ss $PreviewStart -t $PreviewSeconds -i "$InputFile" `
  -an -vf "scale=960:-2:flags=lanczos" `
  -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart `
  "$OutDir\preview.mp4"

Write-Host "[3/4] Encoding 1080p & 720p HLS segments (4s chunks for instant seeking)..." -ForegroundColor Green
ffmpeg -y -i "$InputFile" `
  -vf "scale='min(1920,iw)':-2" -c:v libx264 -preset medium -crf 21 -maxrate 5500k -bufsize 11000k -pix_fmt yuv420p -g 96 -keyint_min 96 -sc_threshold 0 `
  -c:a aac -b:a 160k -ac 2 `
  -hls_time 4 -hls_playlist_type vod -hls_segment_filename "$HlsDir\1080p\seg_%04d.ts" `
  "$HlsDir\1080p\index.m3u8"

ffmpeg -y -i "$InputFile" `
  -vf "scale='min(1280,iw)':-2" -c:v libx264 -preset medium -crf 23 -maxrate 2800k -bufsize 5600k -pix_fmt yuv420p -g 96 -keyint_min 96 -sc_threshold 0 `
  -c:a aac -b:a 128k -ac 2 `
  -hls_time 4 -hls_playlist_type vod -hls_segment_filename "$HlsDir\720p\seg_%04d.ts" `
  "$HlsDir\720p\index.m3u8"

Write-Host "[4/4] Writing adaptive master playlist -> $HlsDir\master.m3u8" -ForegroundColor Green
$master = @"
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5660000,RESOLUTION=1920x1080
1080p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2928000,RESOLUTION=1280x720
720p/index.m3u8
"@
$master | Out-File -FilePath (Join-Path $HlsDir "master.m3u8") -Encoding ascii

Write-Host ""
Write-Host "Done! Upload '$OutDir' to your Cloudflare R2 bucket and paste these URLs in /admin:" -ForegroundColor Cyan
Write-Host "  Cover Poster : https://<your-r2-domain>/$Slug/poster.jpg"
Write-Host "  Hover Preview: https://<your-r2-domain>/$Slug/preview.mp4"
Write-Host "  Full Film HLS: https://<your-r2-domain>/$Slug/hls/master.m3u8"
