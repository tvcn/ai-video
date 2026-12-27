# check-local-ai.ps1 —— TVCN 实战片场 Studio 的只读环境自检（Windows PowerShell 5.1+ / 7+）
# 只读取系统信息并打印一张表：不安装、不下载、不上传、不修改任何文件和设置。
# 用法：在本机任意目录运行  powershell -ExecutionPolicy Bypass -File .\check-local-ai.ps1

$ErrorActionPreference = 'SilentlyContinue'
Write-Output "== TVCN Studio 本地 AI 环境自检（只读） =="
Write-Output ("时间: " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))

# 1) 系统
$os = Get-CimInstance Win32_OperatingSystem
$cs = Get-CimInstance Win32_ComputerSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
Write-Output ""
Write-Output "[系统]"
Write-Output ("  操作系统 : " + $os.Caption + " (" + $os.Version + ")")
Write-Output ("  CPU      : " + $cpu.Name)
Write-Output ("  内存     : " + [math]::Round($cs.TotalPhysicalMemory / 1GB, 1) + " GB")

# 2) 显卡与显存（优先 nvidia-smi）
Write-Output ""
Write-Output "[显卡]"
$smi = Get-Command nvidia-smi -ErrorAction SilentlyContinue
if ($smi) {
  $gpuLines = & nvidia-smi --query-gpu=name,memory.total,memory.used,driver_version --format=csv,noheader 2>$null
  if ($gpuLines) { foreach ($line in $gpuLines) { Write-Output ("  NVIDIA   : " + $line) } }
} else {
  Write-Output "  nvidia-smi: 未找到（非 NVIDIA 显卡或驱动未装）"
}
Get-CimInstance Win32_VideoController | ForEach-Object {
  $vram = if ($_.AdapterRAM) { [math]::Round($_.AdapterRAM / 1GB, 1) } else { '未知' }
  Write-Output ("  显示适配器: " + $_.Name + " | 显存(报告值): " + $vram + " GB | 驱动: " + $_.DriverVersion)
}

# 3) 磁盘
Write-Output ""
Write-Output "[磁盘]"
Get-PSDrive -PSProvider FileSystem | Where-Object { $_.Used -ne $null } | ForEach-Object {
  Write-Output ("  " + $_.Name + ": 可用 " + [math]::Round($_.Free / 1GB, 1) + " GB / 已用 " + [math]::Round($_.Used / 1GB, 1) + " GB")
}

# 4) 常用工具（只看是否安装与版本）
Write-Output ""
Write-Output "[工具]"
foreach ($t in @('ffmpeg', 'ffprobe', 'ollama', 'git', 'python', 'node', 'powershell')) {
  $cmd = Get-Command $t -ErrorAction SilentlyContinue
  if ($cmd) {
    $ver = switch ($t) {
      'ffmpeg'  { (& ffmpeg -version 2>$null | Select-Object -First 1) -replace '^ffmpeg version ', '' }
      'ffprobe' { (& ffprobe -version 2>$null | Select-Object -First 1) -replace '^ffprobe version ', '' }
      'ollama'  { (& ollama --version 2>$null | Select-Object -First 1) }
      'git'     { (& git --version 2>$null) }
      'python'  { (& python --version 2>$null) }
      'node'    { (& node --version 2>$null) }
      default   { '已安装' }
    }
    Write-Output ("  " + $t.PadRight(10) + ": " + $cmd.Source + " | " + $ver)
  } else {
    Write-Output ("  " + $t.PadRight(10) + ": 未找到")
  }
}

Write-Output ""
Write-Output "提示：把结果粘贴到项目目录的 00_brief/hardware-log.md，再打开 /studio/choose/ 做选择。"
Write-Output "本脚本只读：不安装、不下载、不上传、不写入任何文件。"