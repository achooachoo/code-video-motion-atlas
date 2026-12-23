# 《机芯》的声音：全部用公式合成，只用 numpy 和标准库。python 声音.py → out/mix.wav（48k 立体声，10 秒）
# 三样东西：一层低而干净的铺底；摆轮每半秒一声滴答；每一层零件到位时一声金属轻响。时刻都和 film.js 里的一致。
import wave
from pathlib import Path
import numpy as np

SR, DUR = 48000, 10.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))   # 直达声、送去混响的声


def put(x, t, gain=1.0, pan=0.0, send=0.25):
    """把一段声音放到 t 秒，pan 从 -1（左）到 1（右）"""
    i = int(round(t * SR))
    if i < 0 or i >= N:
        return
    x = x[: N - i] * gain
    lr = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1)
    dry[i : i + len(x)] += lr
    wet[i : i + len(x)] += lr * send


def band(x, lo, hi):
    """只留 lo～hi 赫兹，两头缓降"""
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (lo / f) ** 6) / np.sqrt(1 + (f / hi) ** 6), len(x))


def metal(freqs, decays, amps, dur, noise=0.3, nlo=2000, nhi=9000, nd=0.004):
    """敲一下金属：几个不成倍数的振动各自衰减，加上接触瞬间极短的一点噪声"""
    t = np.arange(int(dur * SR)) / SR
    x = sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / d) for f, d, a in zip(freqs, decays, amps))
    x = x * (1 - np.exp(-t / 0.0004)) + noise * band(rng.standard_normal(len(t)), nlo, nhi) * np.exp(-t / nd)
    return x * np.minimum(1, (dur - t) / 0.01)


def thump(f0, f1, d, dur=0.7):
    """低频的一下：音高很快落到底，听着有分量"""
    t = np.arange(int(dur * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.018)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / d) * (1 - np.exp(-t / 0.0015)) * np.minimum(1, (dur - t) / 0.02)


ramp = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))

# ── 铺底：D 和 A 的空五度，合表时慢慢推起来，合上以后亮成大三和弦，留到最后 ──
T = np.arange(N) / SR
swell = 0.42 + 0.22 * ramp(T, 0.0, 1.6) + 0.45 * ramp(T, 4.6, 8.3) - 0.42 * ramp(T, 8.5, 9.9)
for f, a, on in [(36.71, 0.16, 0), (55.0, 0.24, 0), (73.42, 0.36, 0), (110.0, 0.32, 0), (146.83, 0.20, 2.6), (220.0, 0.10, 4.6), (293.66, 0.05, 5.4), (369.99, 0.05, 8.45), (440.0, 0.032, 8.45), (587.33, 0.02, 8.45)]:
    for side in (0, 1):
        s = sum(np.sin(2 * np.pi * f * (1 + c) * T + rng.uniform(0, 6.28)) for c in (-0.0011, 0.0004, 0.0013)) / 3
        x = s * a * swell * (0.85 + 0.15 * np.sin(2 * np.pi * (0.11 + 0.03 * side) * T + f)) * (ramp(T, on, on + (1.8 if on < 8 else 0.35)) if on else 1)
        dry[:, side] += x * 0.30
        wet[:, side] += x * 0.04

# ── 滴答：摆轮每次过中点，叉瓦开锁、推一下、落到下一齿，三下挨得很近。特写时近，拉开后远，最后又听得见 ──
for k in range(20):
    t = k * 0.5
    near = 1.0 if t < 2.4 else 0.5 if t < 4.8 else 0.24 if t < 8.4 else 0.42
    p = 1.0 if k % 2 else 0.90
    tick = np.zeros(int(0.12 * SR))
    for dt, g in [(0.0, 0.35), (0.0045, 0.55), (0.0115, 1.0)]:
        m = metal([2650 * p, 4120 * p, 6230 * p, 8810 * p], [0.010, 0.007, 0.005, 0.003], [0.5, 0.45, 0.30, 0.16], 0.1, 0.45, 2500, 11000, 0.0016) * g
        i = int(dt * SR)
        tick[i : i + len(m)] += m[: len(tick) - i]
    put(tick, max(t - 0.0115, 0.0), 0.30 * near, 0.12 if k % 2 else -0.12, 0.35)

# ── 贴着轮系走：一个齿接一个齿，很轻 ──
for t in np.arange(2.95, 5.0, 0.1):
    g = np.sin(np.pi * (t - 2.9) / 2.15)
    put(metal([1900, 3170, 5240], [0.006, 0.005, 0.003], [0.5, 0.35, 0.2], 0.05, 0.3, 2500, 8000, 0.0012), t + rng.uniform(-0.004, 0.004), 0.10 * g, rng.uniform(-0.5, 0.5), 0.5)

# ── 到位：时刻对着 film.js 的 MOVE。大件低而闷，小件高而脆 ──
PLATE = ([310, 742, 1290, 2140, 3380], [0.09, 0.07, 0.05, 0.035, 0.02], [0.7, 0.6, 0.45, 0.3, 0.18])
put(metal(*PLATE, 0.5), 5.80, 0.15, -0.10); put(thump(120, 72, 0.07), 5.80, 0.17, 0, 0.1)
for i, (f, pan) in enumerate([(1.0, -0.35), (1.07, 0.35)]):                                                    # 两个发条盒
    put(metal([520 * f, 1180 * f, 2230 * f, 3610 * f], [0.08, 0.06, 0.045, 0.03], [0.6, 0.55, 0.4, 0.22], 0.45), 6.05 + i * 0.012, 0.12, pan)
for i, f in enumerate([1.0, 1.19, 1.31, 1.52, 1.63]):                                                          # 五个轮子
    put(metal([1480 * f, 3120 * f, 5030 * f], [0.10, 0.07, 0.04], [0.5, 0.4, 0.22], 0.5, 0.2), 6.27 + i * 0.013, 0.075, -0.4 + i * 0.2, 0.4)
put(metal([265, 655, 1120, 1870, 2950], [0.10, 0.08, 0.05, 0.04, 0.025], [0.8, 0.6, 0.45, 0.3, 0.16], 0.5), 6.55, 0.19, 0.08); put(thump(130, 80, 0.07), 6.55, 0.21, 0, 0.1)
for i in range(3):                                                                                            # 上条轮
    put(metal([980 + 170 * i, 2310 + 300 * i, 3900 + 410 * i], [0.07, 0.05, 0.03], [0.5, 0.4, 0.25], 0.4, 0.25), 6.75 + i * 0.012, 0.09, -0.3 + 0.3 * i, 0.35)
for i in range(12):                                                                                           # 一颗接一颗的螺丝，拧到底
    f = 1 + 0.045 * ((i * 5) % 7)
    put(metal([2050 * f, 3890 * f, 6120 * f], [0.022, 0.014, 0.008], [0.5, 0.4, 0.22], 0.12, 0.35, 2500, 9000, 0.002), 6.85 + i * 0.022, 0.085, 0.6 * np.sin(i * 2.1), 0.35)
put(metal([1174.7, 2349.3, 3520.0, 5274, 7040], [0.42, 0.30, 0.20, 0.10, 0.06], [0.42, 0.34, 0.22, 0.12, 0.06], 1.4, 0.18), 7.25, 0.17, 0.06, 0.6)   # 陀飞轮落座：全片最清亮的一声
put(metal([1720, 3340, 5120], [0.05, 0.035, 0.02], [0.5, 0.4, 0.2], 0.25, 0.25), 7.38, 0.08, -0.05, 0.35)
put(metal([610, 1490, 2660, 4180], [0.16, 0.12, 0.08, 0.04], [0.5, 0.5, 0.34, 0.18], 0.7), 7.50, 0.14, 0, 0.35); put(thump(140, 90, 0.05), 7.50, 0.13, 0, 0.1)
for t, f in [(7.75, 1.0), (7.88, 1.18)]:                                                                       # 时针、分针
    put(metal([2350 * f, 4400 * f, 6700 * f], [0.05, 0.03, 0.015], [0.5, 0.35, 0.2], 0.25, 0.22), t, 0.085, 0.1, 0.4)

# ── 表壳顶上来，表圈和表镜压下去：全片最实的一下 ──
put(thump(150, 62, 0.13), 8.25, 0.42, 0, 0.12); put(metal([228, 541, 960, 1610, 2540], [0.11, 0.09, 0.06, 0.04, 0.025], [0.8, 0.6, 0.45, 0.28, 0.14], 0.6), 8.25, 0.24, 0, 0.2)
put(thump(175, 48, 0.24, 1.2), 8.50, 1.15, 0, 0.14); put(thump(320, 118, 0.05), 8.50, 0.50, 0, 0.12)
put(metal([196, 467, 842, 1390, 2260, 3470], [0.15, 0.12, 0.08, 0.055, 0.035, 0.02], [0.9, 0.7, 0.5, 0.34, 0.2, 0.12], 0.8, 0.8, 1200, 7000, 0.005), 8.50, 0.50, 0, 0.25)
put(metal([1468.3, 2936.7, 4405, 5874], [0.85, 0.6, 0.38, 0.2], [0.3, 0.2, 0.12, 0.06], 1.5, 0), 8.505, 0.07, 0, 0.9)

# ── 光从表镜上滑过：几缕很轻的高音，从左到右 ──
x = ramp(T, 8.6, 8.95) * (1 - ramp(T, 9.05, 9.8))
for i, f in enumerate([2217.5, 2937, 3520, 4435]):
    s = np.sin(2 * np.pi * f * T + 1.5 * np.sin(2 * np.pi * 0.7 * T + i)) * x * 0.0045
    k = np.clip((T - 8.55) / 0.9, 0, 1)
    wet[:, 0] += s * (1 - k); wet[:, 1] += s * k

# ── 混响：一间小而干净的棚，尾巴 1.6 秒 ──
n = int(1.6 * SR); tt = np.arange(n) / SR
out = dry.copy()
for c in (0, 1):
    ir = band(rng.standard_normal(n), 180, 7000) * np.exp(-tt / 0.32) * ramp(tt, 0.004, 0.02); ir /= np.sqrt((ir**2).sum())
    out[:, c] += np.fft.irfft(np.fft.rfft(wet[:, c], N + n) * np.fft.rfft(ir, N + n))[:N] * 0.9


def lufs(x):
    """整体响度（BS.1770）：高频略抬、低频滚降后，分 0.4 秒一块取平均，太安静的块不算"""
    f = np.fft.rfftfreq(len(x), 1 / SR); z = np.exp(-2j * np.pi * f / SR)
    h = (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z**2) / (1 - 1.69065929318241 * z + 0.73248077421585 * z**2) * (1 - 2 * z + z**2) / (1 - 1.99004745483398 * z + 0.99007225036621 * z**2)
    p = (np.fft.irfft(np.fft.rfft(x, axis=0) * h[:, None], len(x), axis=0) ** 2).sum(1); c = np.concatenate([[0], np.cumsum(p)]); w, s = int(0.4 * SR), int(0.1 * SR)
    b = np.array([(c[i + w] - c[i]) / w for i in range(0, len(x) - w + 1, s)]); L = lambda q: -0.691 + 10 * np.log10(q.mean())
    b = b[b > 10 ** ((-70 + 0.691) / 10)]; return L(b[b > 10 ** ((L(b) - 10 + 0.691) / 10)])


def limit(x, top):
    """限幅：往前看 4 毫秒，把超过的峰平滑压下来"""
    w = int(0.004 * SR); g = np.minimum(1, top / np.maximum(np.abs(x).max(1), 1e-9)); pad = np.pad(g, (w, w), mode="edge")
    m = np.lib.stride_tricks.sliding_window_view(pad, 2 * w + 1).min(1); k = np.hanning(w + 2)[1:-1]; k /= k.sum()
    return x * np.convolve(np.pad(m, (w // 2, w - 1 - w // 2), mode="edge"), k, "valid")[: len(x), None]


out *= (ramp(T, 0, 0.03) * (1 - ramp(T, 9.72, 10.0)))[:, None]
out[:, 0], out[:, 1] = band(out[:, 0], 28, 17000), band(out[:, 1], 28, 17000)
for _ in range(6):                                                                                            # 响度调到 -16，峰值压在 -1.5 dB 以内
    out = limit(out * 10 ** ((-16 - lufs(out)) / 20), 10 ** (-1.6 / 20))
print(f"整体响度 {lufs(out):.1f} LUFS，峰值 {20 * np.log10(np.abs(out).max()):.2f} dBFS，长 {len(out) / SR:.2f} 秒")
p = Path(__file__).parent / "out" / "mix.wav"; p.parent.mkdir(exist_ok=True)
with wave.open(str(p), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).round().astype("<i2").tobytes())
