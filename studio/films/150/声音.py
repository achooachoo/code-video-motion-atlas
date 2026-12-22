# 把口播和代码合成的玩具声（木轮滚动、接缝嗒嗒声、木琴提示音、车钩扣合、车站铃）叠成 声音.wav。
# 只读同一文件夹里的 口播原声.wav。三个关键词的起音时间和车的走法要与 film.js 一致。
# 用法：python 声音.py（需要 numpy）
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SR, DUR = 48000, 6.0
N = int(SR * DUR)
CUE_NORTH, CUE_SOUTH, CUE_MEET = 0.48, 2.05, 4.03
rng = np.random.default_rng(150)
t = np.arange(N) / SR


def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


def add(buf, start, sig, gain, pan=0.0):
    i = int(start * SR)
    sig = sig[: max(0, N - i)]
    buf[i:i + len(sig), 0] += sig * gain * np.sqrt((1 - pan) / 2)
    buf[i:i + len(sig), 1] += sig * gain * np.sqrt((1 + pan) / 2)


def tone(freq, dur, decay, partials=((1, 1.0),), attack=0.002):
    x = np.arange(int(dur * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * freq * k * x) * np.exp(-x * decay * k ** 0.6) for k, a in partials)
    return y * np.minimum(1, x / attack)


def knock(freq, decay=70):
    n = int(0.09 * SR)
    x = np.arange(n) / SR
    click = band(rng.standard_normal(n), 900, 5000) * np.exp(-x * 260)
    return tone(freq, 0.09, decay, ((1, 1.0), (2.4, 0.35))) + click * 0.5


def smooth_move(u):
    u = np.clip(u, 0, 1)
    return np.where(u < 0.5, 2 * u * u, 1 - (-2 * u + 2) ** 2 / 2)


# 两列车各自走过的距离（大致与画面一致），速度决定滚动声大小和接缝声的位置
after = np.clip((t - CUE_MEET - 0.25) / (DUR - CUE_MEET - 0.25), 0, 1)
roll_on = np.where(t > CUE_MEET, 0.2 * (1 - np.exp(-np.maximum(t - CUE_MEET, 0) * 3.2)), 0) + 0.5 * (0.5 - np.cos(np.pi * after) / 2)
blue = 6.9 * smooth_move((t - 0.55) / (3.15 - 0.55)) + roll_on
u = np.clip((t - 2.12) / (CUE_MEET - 2.12), 0, 1)
red = 4.6 * u * u * (1.5 - 0.5 * u) + roll_on

mix = np.zeros((N, 2))
for dist, pan, seed in ((blue, -0.25, 1), (red, 0.2, 2)):
    speed = np.gradient(dist) * SR
    noise = band(np.random.default_rng(seed).standard_normal(N), 160, 1100)
    noise /= np.abs(noise).max()
    rumble = noise * np.clip(speed / 4.0, 0, 1) * (0.75 + 0.25 * np.sin(dist * 2 * np.pi / 0.53))
    mix[:, 0] += rumble * 0.11 * np.sqrt((1 - pan) / 2)
    mix[:, 1] += rumble * 0.11 * np.sqrt((1 + pan) / 2)
    joint = np.floor(dist / 1.6 + 0.3)
    for i in np.nonzero(np.diff(joint) > 0)[0]:
        add(mix, i / SR, knock(620, 90), 0.09 * min(1.0, speed[i] / 2 + 0.3), pan)
        add(mix, i / SR + 0.07, knock(540, 90), 0.06 * min(1.0, speed[i] / 2 + 0.3), pan)

# 关键词一到，木琴敲一下（跟轨道点亮同时）
wood = ((1, 1.0), (3.93, 0.28), (9.2, 0.08))
add(mix, CUE_NORTH, tone(659.3, 0.6, 9, wood), 0.14, -0.4)
add(mix, CUE_SOUTH, tone(784.0, 0.6, 9, wood), 0.14, 0.3)
for k, f in enumerate((1046.5, 1318.5, 1568.0)):
    add(mix, CUE_MEET + 0.07 * k, tone(f, 0.9, 6, wood), 0.11, 0.25)
# 车钩扣上
add(mix, CUE_MEET, knock(430, 55), 0.42, 0.15)
add(mix, CUE_MEET + 0.02, knock(1150, 120), 0.22, 0.15)
add(mix, CUE_MEET + 0.20, knock(470, 80), 0.14, 0.15)
# 车站铃和两声小汽笛
bell = ((1, 1.0), (2.76, 0.45), (5.4, 0.2))
add(mix, CUE_MEET + 0.55, tone(1244.5, 1.3, 3.2, bell), 0.075, 0.45)
for t0 in (CUE_MEET + 0.95, CUE_MEET + 1.30):
    x = np.arange(int(0.24 * SR)) / SR
    env = np.minimum(1, x / 0.02) * np.minimum(1, (0.24 - x) / 0.05)
    whistle = (np.sin(2 * np.pi * 880 * x) + 0.8 * np.sin(2 * np.pi * 1108.7 * x)) * env
    add(mix, t0, whistle + band(rng.standard_normal(len(x)), 700, 2500) * env * 0.5, 0.045, 0.3)

# 口播放中间，拉到清楚的响度；玩具声在它下面
with wave.open(str(HERE / "口播原声.wav")) as w:
    voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
speech = voice[np.abs(voice) > 0.02]
voice *= 0.16 / np.sqrt(np.mean(speech ** 2))
# 有人说话时把玩具声压低一点
env = np.convolve(np.abs(voice), np.ones(2400) / 2400, "same")
duck = 1 - 0.45 * np.clip(env / 0.08, 0, 1)
duck = np.where(np.abs(t - CUE_MEET - 0.03) < 0.09, 1.0, duck)  # 扣合那一下不压
out = voice[:, None] * np.sqrt(0.5) * 1.25 + mix * duck[:, None]
out = np.tanh(out * 1.05) / 1.05
out *= min(1.0, 0.89 / np.abs(out).max())
out *= np.minimum(1, (DUR - t) / 0.25)[:, None]

with wave.open(str(HERE / "声音.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
rms = 20 * np.log10(np.sqrt(np.mean(out ** 2)))
print(f"声音.wav 峰值 {20 * np.log10(np.abs(out).max()):.1f} dB，均方 {rms:.1f} dB")
