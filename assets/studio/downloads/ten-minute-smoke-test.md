# 10 分钟联调 Smoke Test：先确认本地管线真的通了

> 用途：在正式跑《渡口的灯》10 站之前，用 10 分钟确认「显卡 → FFmpeg → ComfyUI → 图像模型 → 视频模型 → 声音」六项关键链路可用。只做最小验证，不出成片；任何一项失败，先修这一项，不要跳到正式生产。
> 适用参考机：Windows + NVIDIA 24GB（A 档）。B 档把视频模型换成 Wan 2.2 5B 720p，C 档直接跳到第 7 步云补位方案。

## 0–1 分钟：看显卡与驱动

```powershell
nvidia-smi
```

- 记下显卡型号、显存总量、驱动版本。
- 显存应 ≥ 12GB；24GB 走 A 档，12–16GB 走 B 档。
- 把输出贴进 `hardware-log.md`（模板见资料包 `09-cost-time-log.csv` 与硬件页）。

## 1–2 分钟：FFmpeg / Node / Python

```powershell
ffmpeg -version
node --version
python --version
```

- 三条命令都应有版本输出；FFmpeg 必须含 libx264 与 aac。
- 失败：先按[本地安装](/studio/stack/install/)把缺的工具补上。

## 2–3 分钟：ComfyUI 能启动

```powershell
# 在你的 ComfyUI 目录执行（路径按实际安装位置）
python main.py --listen 127.0.0.1 --port 8188
```

- 浏览器打开 `http://127.0.0.1:8188`，看到界面即通过。
- 失败：检查 Python 版本、依赖和端口占用；不要同时开两个 ComfyUI。

## 3–6 分钟：图像模型出一张小图

- 在 ComfyUI 导入资料包中 `workflows/` 的 Qwen-Image 2512 关键帧工作流（4-step Lightning）。
- 把尺寸改为 512×512、只跑 1 张，提示词用 `a calm river at dawn, cinematic lighting`。
- 3 分钟内出一张可看的图即通过；记下显存峰值。
- 失败：模型文件未放对目录 / 显存不足；先查[模型与许可](/studio/stack/models/)，不要临时下载未登记模型。

## 6–9 分钟：视频模型出一条最短片段

- A 档：导入 LTX-2.5 图生视频工作流，用上一步的图作首帧，只生成 2 秒 / 24fps 的最短片段（确认许可已登记：年营收 <US$10M、不直接竞争、AI 披露）。
- B 档：换 Wan 2.2 5B（Apache-2.0）720p 最短片段。
- 9 分钟内能播放即通过；如果排队超过 3 分钟，记录队列时间后先继续，不要挂机等待。

## 9–10 分钟：声音与收尾核对

- 打开[选择器](/studio/choose/)确认档位与显存建议一致。
- 跑一次只读自检脚本（资料包 `scripts/` 内）或至少确认：TTS 模型目录存在、FFmpeg 能读音频、磁盘还剩 ≥ 50GB。
- 把四项结果写进 `smoke-test-result.md`：显卡与显存、FFmpeg/Node/Python 版本、图像出图耗时、视频出片耗时。
- 任一项失败：先按[工位 08 常见失败与修复](/studio/finish/)与各栈页处理；全绿后再从[00 立项](/studio/brief/)开始正式 10 站。

## 通过标准

- [ ] `nvidia-smi` 有输出且显存 ≥ 12GB（24GB 走 A 档）
- [ ] FFmpeg / Node / Python 三条命令有版本号
- [ ] ComfyUI 能打开并出 1 张 512×512 测试图
- [ ] 视频模型能出 2 秒可播放片段（A 档 LTX-2.5 已登记，或 B 档 Wan 2.2 5B）
- [ ] 磁盘剩余 ≥ 50GB，所选模型全部在许可台账中

> 说明：这是联调检查清单，不是 10 站实跑，也不替代 10 站验收。测试结果只记录本机真实输出，不补数字。
