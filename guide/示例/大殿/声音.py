# 大殿的声音：木头咬合、椽子和瓦铺过去、最后一声鼓和钟，全部用算式合成。时刻和 film.js 里的一致。
import numpy as np, wave
from pathlib import Path
SR, DUR = 48000, 10.0
N = int(SR * DUR); rng = np.random.default_rng(7); T = np.arange(N) / SR
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))


def put(x, at, gain=1.0, pan=0.0, send=0.3):
    i = int(at * SR); n = min(len(x), N - i)
    if n <= 0: return
    a = (pan + 1) * np.pi / 4; s = np.stack([x[:n] * np.cos(a), x[:n] * np.sin(a)], 1) * gain
    dry[i:i + n] += s; wet[i:i + n] += s * send


def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F * (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)), len(x))


def knock(base, size=1.0, bright=1.0):
    """木头敲木头：几个很快衰减的共振，加一点撞击的噪声；size 越大越沉"""
    n = int(SR * 0.45); t = np.arange(n) / SR; y = np.zeros(n)
    for r, g, d in [(1, 1.0, 26), (1.62, .62, 34), (2.41, .5, 48), (3.37, .34 * bright, 66), (4.9, .22 * bright, 95), (7.1, .12 * bright, 140)]:
        f = base * r * (1 + rng.uniform(-.025, .025)); y += g * np.sin(2 * np.pi * f * t + rng.uniform(0, 1)) * np.exp(-t * d / size)
    y += band(rng.standard_normal(n), 900, 7000) * np.exp(-t * 420) * 1.3 * bright; y += np.sin(2 * np.pi * (62 * t + 22 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 15) * .9 * (size - .6)
    return y * np.minimum(1, t * 4000)


def clay(f):
    """瓦片：很短、很脆"""
    n = int(SR * .09); t = np.arange(n) / SR; return sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, g, d in [(1, 1, 75), (2.31, .6, 110), (3.9, .35, 170)]) + rng.standard_normal(n) * np.exp(-t * 500) * .5


# 第一朵斗栱：一层一下，越来越密
HIT = [.72, 1.30, 1.78, 2.35, 2.62, 2.95, 3.20, 3.45, 3.66, 3.86, 4.05, 4.25]
for i, h in enumerate(HIT):
    big = i in (0, 1); put(knock([205, 172, 330, 188, 350, 176, 320, 168, 340, 182, 360, 196][i], 1.75 if big else 1.25, 1.0), h, .62 if big else .40, [-.15, .1, .25, -.2, .2, -.1, .1, -.25, .3, 0, -.2, .15][i], .35)
    put(band(rng.standard_normal(int(SR * .16)), 1500, 6000) * np.linspace(0, 1, int(SR * .16)) ** 3, h - .16, .035)          # 滑进槽里那一下摩擦
# 其余的斗栱：从手边往远处一路合过去
for _ in range(330):
    d = rng.uniform(0, 1) ** .8 * 30; lay = rng.integers(1, 13); t = 4.17 + lay * .07 + d * .062 + rng.uniform(0, .1); put(knock(rng.uniform(190, 470), rng.uniform(.8, 1.2), .8), t, .095 * np.exp(-d / 22), np.clip(-d / 30 + rng.uniform(-.2, .3), -1, 1), .55)
# 椽子两层
for lay in (0, .22):
    for k in range(120):
        d = k * .27; put(knock(420 + 160 * rng.random(), .7, .9), 5.55 + lay + d * .05 + rng.uniform(0, .05), .075 * np.exp(-d / 30), np.clip(.4 - d / 22, -1, 1), .5)
# 瓦：一浪铺过去
for _ in range(1500):
    d, r = rng.uniform(0, 31), rng.uniform(0, 12.8); t = 6.45 + d * .036 + r * .045 + rng.uniform(0, .06); put(clay(rng.uniform(1500, 3900)), t, .020 * rng.uniform(.4, 1.5) * np.exp(-d / 40), np.clip(.5 - d / 20, -1, 1), .6)
put(knock(120, 2.2, .5), 7.40, .30, .1, .5); put(knock(105, 2.4, .5), 7.70, .42, 0, .5)                                 # 垂脊、正脊


def drum(f=58):
    n = int(SR * 2.2); t = np.arange(n) / SR; p = 2 * np.pi * (f * t + 34 * (1 - np.exp(-t * 26)) / 26); return np.sin(p) * np.exp(-t * 3.1) + .45 * np.sin(p * 1.59) * np.exp(-t * 6.5) + .22 * np.sin(p * 2.14) * np.exp(-t * 9) + band(rng.standard_normal(n), 120, 1800) * np.exp(-t * 38) * .9


def bell(f, n=int(SR * 2.4)):
    t = np.arange(n) / SR; return sum(g * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * d) for r, g, d in [(.5, .5, .55), (1, 1, .8), (1.003, .6, .85), (1.19, .5, 1.2), (1.5, .32, 1.6), (2.0, .42, 1.9), (2.52, .22, 2.8), (3.01, .16, 3.6), (4.17, .10, 5)]) * np.minimum(1, t * 900)


put(drum(), 8.08, .95, 0, .45); put(knock(140, 2.2, .8), 8.08, .5, .1, .5); put(drum(64), 8.30, .42, -.1, .45); put(bell(146.83), 8.08, .20, 0, .9); put(bell(293.66, int(SR * 1.7)), 8.30, .075, .2, .9)

# 底子：低音弦慢慢加上来，落定前收一下，落定后打开成一个和弦
def pad(f, env, det=.004):
    y = np.zeros((N, 2))
    for k in range(1, 7):
        for j, dd in enumerate((-det, 0, det)): y[:, j % 2] += np.sin(2 * np.pi * f * k * (1 + dd) * T + rng.uniform(0, 6.28)) / k ** 1.5; y[:, 1 - j % 2] += .5 * np.sin(2 * np.pi * f * k * (1 + dd * .7) * T + rng.uniform(0, 6.28)) / k ** 1.5
    return y * env[:, None]


up = np.interp(T, [0, .4, 2.5, 4.2, 6.5, 7.75, 7.95, 8.06, 8.2, 10], [0, .25, .4, .62, .95, 1.0, .22, .18, .1, .05]); op = np.interp(T, [0, 8.07, 8.35, 9.2, 10], [0, 0, .8, 1, .65]); pulse = 1 - .42 * np.interp(T, [0, 3.9, 5.2, 7.8, 8], [0, 0, 1, 1, 0]) * (.5 + .5 * np.cos(2 * np.pi * T * 4))
bed = pad(73.42, up * pulse) * .050 + pad(110.0, up * pulse * np.interp(T, [0, 3, 6], [0, .2, 1])) * .032 + pad(146.83, up * pulse * np.interp(T, [0, 5, 7.5], [0, 0, 1])) * .026
for f, g in [(73.42, .055), (110, .04), (146.83, .034), (220, .022), (329.63, .014), (440, .008)]: bed += pad(f, op) * g
wind = np.stack([band(rng.standard_normal(N), 160, 900) for _ in range(2)], 1) * np.interp(T, [0, 1, 4, 5.8, 7.6, 8.05, 10], [.3, .3, .4, 1, .9, .35, .3])[:, None] * .028
dry += bed + wind; wet += bed * .35

# 混响：衰减的噪声当房间
n = int(SR * 2.2); t = np.arange(n) / SR; out = dry.copy()
for c in (0, 1):
    ir = band(rng.standard_normal(n), 180, 5200) * np.exp(-t * 3.0); ir[:int(.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2)); m = 1 << int(np.ceil(np.log2(N + n))); out[:, c] += np.fft.irfft(np.fft.rfft(wet[:, c], m) * np.fft.rfft(ir, m), m)[:N] * .8
out *= np.minimum(1, (DUR - T) / .35)[:, None] * np.minimum(1, T / .02)[:, None]
out = np.tanh(out * 1.25); out *= 10 ** (-1.2 / 20) / np.abs(out).max(); p = Path(__file__).parent / 'out' / 'mix.wav'; p.parent.mkdir(exist_ok=True)
with wave.open(str(p), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
for a in range(10): s = out[a * SR:(a + 1) * SR]; print(f'{a}～{a + 1} 秒 {20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9):.1f} dB')
