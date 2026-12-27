#!/usr/bin/env bash
# check-local-ai.sh —— TVCN 实战片场 Studio 的只读环境自检（macOS / Linux）
# 只读取系统信息并打印：不安装、不下载、不上传、不修改任何文件和设置。
# 用法：bash ./check-local-ai.sh

set -u
echo "== TVCN Studio 本地 AI 环境自检（只读） =="
echo "时间: $(date '+%Y-%m-%d %H:%M:%S')"

echo
echo "[系统]"
uname -srm 2>/dev/null | sed 's/^/  内核      : /'
if [ -f /etc/os-release ]; then grep -E '^(PRETTY_NAME)=' /etc/os-release | cut -d= -f2- | sed 's/^/  发行版    : /'; fi
if [ "$(uname -s)" = "Darwin" ]; then
  echo "  CPU       : $(sysctl -n machdep.cpu.brand_string 2>/dev/null || echo 'Apple Silicon')"
  echo "  内存      : $(( $(sysctl -n hw.memsize 2>/dev/null || echo 0) / 1073741824 )) GB"
  echo "  显存(统一): $(sysctl -n hw.memsize 2>/dev/null | awk '{printf "%.0f GB（与内存共享）", $1/1073741824}')"
else
  echo "  CPU       : $(grep -m1 'model name' /proc/cpuinfo 2>/dev/null | cut -d: -f2- | sed 's/^ *//' || echo 未知)"
  echo "  内存      : $(free -h 2>/dev/null | awk '/^Mem:/{print $2}' || echo 未知)"
fi

echo
echo "[显卡]"
if command -v nvidia-smi >/dev/null 2>&1; then
  nvidia-smi --query-gpu=name,memory.total,memory.used,driver_version --format=csv,noheader 2>/dev/null | sed 's/^/  NVIDIA   : /'
else
  echo "  nvidia-smi: 未找到（非 NVIDIA 显卡或驱动未装）"
fi
if command -v lspci >/dev/null 2>&1; then
  lspci 2>/dev/null | grep -Ei 'vga|3d|display' | sed 's/^/  显示适配器: /'
fi

echo
echo "[磁盘]"
df -h 2>/dev/null | awk 'NR==1 || /\/$|\/home|\/Users|\/mnt|\/Volumes/' | sed 's/^/  /'

echo
echo "[工具]"
for t in ffmpeg ffprobe ollama git python3 node; do
  if command -v "$t" >/dev/null 2>&1; then
    case "$t" in
      ffmpeg)  v="$(ffmpeg -version 2>/dev/null | head -1 | sed 's/^ffmpeg version //')" ;;
      ffprobe) v="$(ffprobe -version 2>/dev/null | head -1 | sed 's/^ffprobe version //')" ;;
      ollama)  v="$(ollama --version 2>/dev/null | head -1)" ;;
      git)     v="$(git --version 2>/dev/null)" ;;
      python3) v="$(python3 --version 2>/dev/null)" ;;
      node)    v="$(node --version 2>/dev/null)" ;;
    esac
    printf '  %-9s: %s | %s\n' "$t" "$(command -v "$t")" "$v"
  else
    printf '  %-9s: 未找到\n' "$t"
  fi
done

echo
echo "提示：把结果粘贴到项目目录的 00_brief/hardware-log.md，再打开 /studio/choose/ 做选择。"
echo "本脚本只读：不安装、不下载、不上传、不写入任何文件。"