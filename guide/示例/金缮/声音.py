# 《金缮》的声音：全部用正弦波和噪声算出来，没有录音素材。运行：python 声音.py → out/mix.wav（48k 立体声，10 秒）
# 时间点和 film.js 一致：1.00 撞上，1.20 炸开，3.45 停住，3.56 倒流，4.20～4.87 逐片咬合，5.02 出金水，7.90 走满，8.05 长光滑过
import os, wave
import numpy as np

SR, DUR = 48000, 10.0
N = int(SR * DUR)
T = np.arange(N) / SR
R = np.random.default_rng(7)
HIT, POP, STOP, BACK, GOLD, FULL, END = 1.0, 1.2, 3.45, 3.56, 5.02, 7.90, 9.45
mix = np.zeros((N, 2))          # 干声
wet = np.zeros((N, 2))          # 送去混响的


def band(x, lo, hi):            # 频域带通，边缘平滑
    n = len(x); f = np.fft.rfftfreq(n, 1 / SR); X = np.fft.rfft(x)
    g = 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 6) / (1 + (f / hi) ** 6)
    return np.fft.irfft(X * np.sqrt(g), n)


def put(x, t, gain=1.0, pan=0.0, send=0.3):   # 把一段单声道放到 t 秒，pan -1 左 1 右
    a = int(round(t * SR)); x = x[max(0, -a):]; a = max(a, 0); x = x[:max(0, N - a)]
    p = (pan + 1) * np.pi / 4; s = np.stack([np.cos(p) * x, np.sin(p) * x], 1) * gain
    mix[a:a + len(x)] += s; wet[a:a + len(x)] += s * send


def env(n, up, down):           # 起音 up 秒，之后按 down 秒衰减
    t = np.arange(n) / SR
    return np.minimum(t / max(up, 1e-5), 1) * np.exp(-np.maximum(t - up, 0) / down)


def chink(f, d, bright=1.0):    # 一声瓷片：几个不成倍数的泛音，高的先没
    n = int(SR * d * 6); t = np.arange(n) / SR; o = np.zeros(n)
    for k, (r, g) in enumerate([(1, 1), (2.32, .62), (3.85, .42), (5.17, .3), (7.4, .2)]):
        if f * r < 19000: o += g * bright ** k * np.sin(2 * np.pi * f * r * t + R.uniform(0, 6.28)) * np.exp(-t / (d / (1 + .75 * k)))
    return o * np.minimum(t / .0004, 1)


def crash():                    # 整只碗碎：低频一锤、宽带的一下脆裂、密密的瓷片声
    n = int(SR * 2.4); t = np.arange(n) / SR
    o = 1.0 * np.sin(2 * np.pi * (58 * t + 50 * .03 * (1 - np.exp(-t / .03)))) * env(n, .001, .10)
    o += 1.3 * band(R.standard_normal(n), 900, 9000) * env(n, .0004, .022) + .55 * band(R.standard_normal(n), 2500, 15000) * env(n, .001, .065)
    for _ in range(130):
        s = R.exponential(.07); c = chink(R.uniform(1500, 6800), R.uniform(.012, .07)) * R.uniform(.05, .26) * np.exp(-s / .16); a = int(s * SR); m = min(len(c), n - a)
        if m > 0: o[a:a + m] += c[:m]
    return o


# ── 0～1 秒：空气，碗掠过的一口气，越近越紧 ──
air = band(R.standard_normal(N), 180, 900)
put(air * .010 * np.clip(T / .6, 0, 1) * np.clip((10.0 - T) / .5, 0, 1), 0, 1, 0, .2)
u = np.clip(T / HIT, 0, 1); fall = np.where(T < HIT, u ** 7, 0)
put(band(R.standard_normal(N), 300, 2600) * fall * .22, 0, 1, 0, .1)

# ── 1.00 撞上（全片最响）；1.20 炸开，立刻被拉慢、抽空 ──
c = crash(); put(c, HIT, .62, 0, .16)
for d, p in ((.004, -.7), (.007, .7)): put(band(c, 2000, 14000), HIT + d, .15, p, .25)
n = int(SR * 2.3); src = band(crash(), 60, 9000); w = np.arange(n) / SR
pos = np.cumsum(np.interp(w, [0, .10, .35, 2.3], [1.0, .55, .12, .045])) / SR     # 像慢放：读带子的速度掉到二十分之一
slow = np.interp(pos * SR, np.arange(len(src)), src) * np.interp(w, [0, .01, .5, 1.9, 2.3], [0, 1, .55, .30, 0])
put(slow, POP, .19, 0, .5)
hum = sum(g * np.sin(2 * np.pi * f * T + p) for f, g, p in ((55, 1, 0), (82.6, .5, 1), (110.4, .32, 2)))
put(hum * np.interp(T, [POP, 1.8, 3.2, STOP, 3.62, 4.4, 4.86, 4.95], [0, .055, .06, .012, .012, .05, .09, 0]), 0, 1, 0, .2)
for _ in range(34):             # 慢动作里偶尔碰一下的瓷片，低八度、带长尾
    t0 = R.uniform(1.4, 3.35); put(chink(R.uniform(700, 2300), R.uniform(.12, .34), .8), t0, R.uniform(.008, .030), R.uniform(-.9, .9), 1.1)

# ── 3.45 停住：静。3.56～4.87 倒吸，声音反着收拢，一片一片咬上 ──
n = int(SR * (4.87 - BACK)); rev = crash()[::-1][-n:]; x = np.linspace(0, 1, n)
put(band(rev, 200, 12000) * x ** 2.2, BACK, .22, 0, .10)
put(band(R.standard_normal(n), 250, 3800) * x ** 3.2, BACK, .18, 0, .05)
for i in range(22):
    k = i / 21; t0 = 4.22 + .62 * k ** .8; put(chink(R.uniform(1900, 4200), .020), t0, .06 + .10 * k, R.uniform(-.6, .6), .25)
put(chink(1320, .09, .7) + .8 * np.sin(2 * np.pi * 96 * np.arange(int(SR * .54)) / SR) * env(int(SR * .54), .001, .05), 4.87, .15, 0, .5)   # 最后一片落位

# ── 5.02～7.9 金水：细细的、有音高的共鸣，沿五声音阶往上走 ──
SCALE = np.array([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28])
hz = lambda s: 293.66 * 2 ** (s / 12)
grow = lambda t: .42 * t + .58 * t ** 4                                             # 和画面里金水走的快慢一样
for i, s in enumerate(SCALE):
    g = i / (len(SCALE) - 1); k = np.linspace(0, 1, 2000); t0 = GOLD + (FULL - GOLD) * np.interp(g, grow(k), k) - .02
    n = int(SR * 3.2); t = np.arange(n) / SR; f = hz(s)
    tone = sum(a * np.sin(2 * np.pi * f * m * t * (1 + d) + p) for m, a, d, p in ((1, 1, 0, 0), (1, .7, .0021, 1), (2.004, .32, 0, 2), (3.01, .13, 0, 3), (5.4, .05, 0, 0)))
    put(tone * (1 - np.exp(-t / .09)) * np.exp(-t / .85), t0, .078, .7 * np.sin(i * 2.1), 1.0)
run = np.interp(T, [GOLD, 5.5, 6.8, FULL, 8.3], [0, .5, .8, 1, 0])
sizzle = band(R.standard_normal(N), 5200, 12500) * (.5 + .5 * band(R.standard_normal(N), 3, 14) * 9).clip(0, 1.6)
put(sizzle * run * .012, 0, 1, .15, .4)
drone = sum(g * np.sin(2 * np.pi * f * T + p) for f, g, p in ((146.83, 1, 0), (147.3, .8, 1), (220.0, .55, 2), (73.42, .8, 0)))
put(drone * np.interp(T, [GOLD, 6.2, FULL, 8.8, 9.9], [0, .030, .040, .014, 0]), 0, 1, 0, .4)

# ── 8.05 长光滑过；8.62 一声清亮的磬，留余韵 ──
n = int(SR * 1.5); x = np.linspace(0, 1, n); sweep = band(R.standard_normal(n), 3000, 9000) * np.sin(np.pi * x) ** 2
put(sweep * np.linspace(1, 0, n), 8.0, .030, .6, .5); put(sweep * np.linspace(0, 1, n), 8.0, .030, -.6, .5)
n = int(SR * 3); t = np.arange(n) / SR; f = 1174.66
bell = sum(a * np.sin(2 * np.pi * f * m * t + p) * np.exp(-t / d) for m, a, d, p in ((.5, .35, 1.6, 0), (1, 1, 1.5, 0), (1.0016, .7, 1.4, 1), (2.76, .42, .75, 2), (5.40, .20, .32, 0), (8.93, .08, .14, 1)))
put(bell * np.minimum(t / .0015, 1), 8.62, .080, 0, .9)

# ── 混响：衰减的噪声当房间，左右各一份 ──
n = int(SR * 2.8); t = np.arange(n) / SR; size = 2 ** int(np.ceil(np.log2(N + n)))
for ch in (0, 1):
    ir = band(R.standard_normal(n), 250, 7500) * np.exp(-t / .55) * np.minimum(t / .012, 1); ir /= np.sqrt(np.sum(ir ** 2))
    mix[:, ch] += .55 * np.fft.irfft(np.fft.rfft(wet[:, ch], size) * np.fft.rfft(ir, size), size)[:N]
hush = np.interp(T, [3.40, 3.47, 3.60, 3.68], [1, .10, .10, 1]); mix *= hush[:, None]   # 时间停住的那一下，连尾音也收住


# ── 响度：按 BS.1770 的 K 计权量，推到大约 -16 LUFS，再用软限幅压住峰值 ──
def lufs(x):
    f = np.maximum(np.fft.rfftfreq(len(x), 1 / SR), 1e-3); s = 1j * f
    shelf = 10 ** (4 / 20 * (f / 1500) ** 2 / (1 + (f / 1500) ** 2)); hp = np.abs(s * s / (s * s + s * 38 / .5 + 38 ** 2))
    y = np.stack([np.fft.irfft(np.fft.rfft(x[:, c]) * shelf * hp, len(x)) for c in (0, 1)], 1)
    b, h = int(.4 * SR), int(.1 * SR); p = np.array([np.sum(np.mean(y[i:i + b] ** 2, 0)) for i in range(0, len(x) - b, h)]); L = -.691 + 10 * np.log10(p + 1e-12)
    p = p[L > -70]; L = L[L > -70]; return -.691 + 10 * np.log10(np.mean(p[L > -.691 + 10 * np.log10(np.mean(p)) - 10]))


def limit(x, top):              # 前后各看 4 毫秒的限幅器
    p = np.max(np.abs(x), 1); w = int(.004 * SR); q = p.copy()
    for k in (1, 2, 4, 8, 16, 32, 64, 128): q = np.maximum(q, np.maximum(np.roll(q, k), np.roll(q, -k)))
    g = np.minimum(1, top / np.maximum(q, 1e-9)); g = np.convolve(np.pad(g, w, mode='edge'), np.ones(2 * w + 1) / (2 * w + 1), 'valid'); return x * g[:, None]


mix *= np.minimum(1, (N - np.arange(N)) / (SR * .25))[:, None]
out = mix
for _ in range(6): out = limit(mix, 10 ** (-2.8 / 20)); mix = mix * 10 ** ((-16 - lufs(out)) / 20)
out = limit(mix, 10 ** (-2.8 / 20)); out = np.clip(out, -.88, .88)
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'mix.wav')
with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
seg = lambda a, b: 20 * np.log10(np.sqrt(np.mean(out[int(a * SR):int(b * SR)] ** 2)) + 1e-9)
print(f'写好 {path}，{len(out) / SR:.2f} 秒，峰值 {20 * np.log10(np.abs(out).max()):.2f} dBFS，响度 {lufs(out):.1f} LUFS，最响在 {np.argmax(np.abs(out).max(1)) / SR:.3f} 秒')
print('各段平均音量 dB：', {f'{a}-{b}': round(float(seg(a, b)), 1) for a, b in ((0, .9), (1, 1.2), (1.2, 2), (2, 3.4), (3.47, 3.58), (3.6, 4.87), (5, 6.5), (6.5, 8), (8.6, 9.2), (9.6, 10))})
