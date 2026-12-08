#!/usr/bin/env bash
# ==============================================================================
# Film Portfolio — 15+ Minute Video Preparation Script (macOS / Linux)
# ==============================================================================
# Usage:
#   chmod +x scripts/prepare-video.sh
#   ./scripts/prepare-video.sh /path/to/my-film.mp4 my-film 00:01:20 5
# ==============================================================================

set -euo pipefail

INPUT_FILE="${1:-}"
SLUG="${2:-}"
PREVIEW_START="${3:-00:00:30}"
PREVIEW_SECONDS="${4:-5}"

if [[ -z "$INPUT_FILE" || -z "$SLUG" ]]; then
  echo "Usage: $0 <input-video> <slug> [preview-start=00:00:30] [preview-seconds=5]"
  exit 1
fi

OUT_DIR="$(pwd)/prepared-media/${SLUG}"
HLS_DIR="${OUT_DIR}/hls"
mkdir -p "${HLS_DIR}/1080p" "${HLS_DIR}/720p"

echo "[1/4] Extracting cover poster..."
ffmpeg -y -ss "$PREVIEW_START" -i "$INPUT_FILE" -frames:v 1 -q:v 2 "${OUT_DIR}/poster.jpg"

echo "[2/4] Generating ${PREVIEW_SECONDS}s muted hover preview..."
ffmpeg -y -ss "$PREVIEW_START" -t "$PREVIEW_SECONDS" -i "$INPUT_FILE" \
  -an -vf "scale=960:-2:flags=lanczos" \
  -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart \
  "${OUT_DIR}/preview.mp4"

echo "[3/4] Encoding 1080p & 720p HLS streams..."
ffmpeg -y -i "$INPUT_FILE" \
  -vf "scale='min(1920,iw)':-2" -c:v libx264 -preset medium -crf 21 -maxrate 5500k -bufsize 11000k -pix_fmt yuv420p -g 96 -keyint_min 96 -sc_threshold 0 \
  -c:a aac -b:a 160k -ac 2 \
  -hls_time 4 -hls_playlist_type vod -hls_segment_filename "${HLS_DIR}/1080p/seg_%04d.ts" \
  "${HLS_DIR}/1080p/index.m3u8"

ffmpeg -y -i "$INPUT_FILE" \
  -vf "scale='min(1280,iw)':-2" -c:v libx264 -preset medium -crf 23 -maxrate 2800k -bufsize 5600k -pix_fmt yuv420p -g 96 -keyint_min 96 -sc_threshold 0 \
  -c:a aac -b:a 128k -ac 2 \
  -hls_time 4 -hls_playlist_type vod -hls_segment_filename "${HLS_DIR}/720p/seg_%04d.ts" \
  "${HLS_DIR}/720p/index.m3u8"

echo "[4/4] Writing master.m3u8..."
cat > "${HLS_DIR}/master.m3u8" << 'EOF'
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=5660000,RESOLUTION=1920x1080
1080p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2928000,RESOLUTION=1280x720
720p/index.m3u8
EOF

echo ""
echo "Done! Upload '${OUT_DIR}' to Cloudflare R2 and paste these URLs in /admin:"
echo "  Cover Poster : https://<your-r2-domain>/${SLUG}/poster.jpg"
echo "  Hover Preview: https://<your-r2-domain>/${SLUG}/preview.mp4"
echo "  Full Film HLS: https://<your-r2-domain>/${SLUG}/hls/master.m3u8"
