# 《吞星》的声音：全部用公式合成，没有采样素材。输出 out/mix.wav，48k 立体声，9 秒
# 结构：低沉轰鸣（恒星）→ 光带拉伸时弦乐感的泛音越来越紧 → 撞击前抽空 0.3 秒 → 一记很深的低频 + 长混响 → 盘亮起后的宽和弦
import os, wave
import numpy as np

SR, DUR, HIT = 48000, 9.0, 5.4
N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'mix.wav')


def keys(pts):  # 关键点之间用余弦过渡
    x = np.array([p[0] for p in pts]); y = np.array([p[1] for p in pts]); i = np.clip(np.searchsorted(x, t, side='right') - 1, 0, len(x) - 2)
    k = np.clip((t - x[i]) / (x[i + 1] - x[i]), 0, 1); k = .5 - .5 * np.cos(np.pi * k); return y[i] + (y[i + 1] - y[i]) * k


def band(x, lo, hi, soft=.35):  # 频域带通，边缘在对数频率上柔和过渡
    F = np.fft.rfft(x, axis=-1); f = np.fft.rfftfreq(x.shape[-1], 1 / SR) + 1e-6; g = 1 / (1 + np.exp(-(np.log(f / lo)) / soft * 4)) * 1 / (1 + np.exp((np.log(f / hi)) / soft * 4)); return np.fft.irfft(F * g, x.shape[-1], axis=-1)


def noise(lo, hi):  # 左右不同的噪声，归一化
    x = band(rng.standard_normal((2, N)), lo, hi); return x / np.sqrt((x ** 2).mean())


def slow(rate, depth, seed):  # 慢慢起伏的调制
    r = np.random.default_rng(seed); n = int(DUR * rate) + 4; y = r.uniform(-1, 1, n); x = t * rate; i = x.astype(int); k = x - i; k = k * k * (3 - 2 * k); return 1 + depth * (y[i] + (y[i + 1] - y[i]) * k)


mix = np.zeros((2, N)); send = np.zeros((2, N))
suck = keys([(0, 1), (HIT - .42, 1), (HIT - .30, .03), (HIT - .005, .0), (HIT, 1), (DUR, 1)])  # 撞击前抽空

# 1. 恒星的轰鸣：很低的噪声，加两条不稳的低音，再加一点沸腾的中频
star = keys([(0, .85), (1.6, 1), (3.0, .55), (4.8, .45), (5.4, .35), (9, .3)])
mix += noise(26, 95) * .20 * star * slow(5, .5, 1) * suck
mix += noise(140, 620) * .13 * star * slow(9, .8, 2) * keys([(0, 1), (2.8, .5), (4, .15), (9, .1)]) * suck
for f, a, p in ((36.7, .15, -.1), (55.0, .10, .15), (73.4, .06, -.2)):
    ph = 2 * np.pi * np.cumsum(f * (1 + .004 * (slow(3, 1, int(f)) - 1))) / SR; s = np.sin(ph) + .25 * np.sin(2 * ph); mix += np.stack([s * (1 - p), s * (1 + p)]) * a * star * suck

# 2. 光带：一组锯齿波的低次泛音，像很多把弦乐同时往上滑，越拉越紧
pull = keys([(0, .0), (1.0, .12), (2.4, .42), (3.6, .72), (4.7, 1), (HIT - .42, 1), (HIT - .30, 0), (DUR, 0)])
glide = keys([(0, 0), (2.2, 0), (5.1, 7), (DUR, 7)])  # 上行 7 个半音
strings = np.zeros((2, N))
for base in (73.42, 110.0, 146.83, 220.0, 293.66, 349.23):
    for v in range(5):
        r = np.random.default_rng(int(base) * 10 + v); det = r.uniform(-.09, .09); vib = .06 * np.sin(2 * np.pi * (4.6 + r.uniform(-.7, .7)) * t + r.uniform(0, 6)); g = glide * (1 if v % 2 else .5 if base > 200 else 0)
        ph = 2 * np.pi * np.cumsum(base * 2 ** ((g + det + vib) / 12)) / SR + r.uniform(0, 6); s = sum(np.sin(k * ph) / k ** 1.55 for k in range(1, 9)); pan = r.uniform(-.8, .8)
        strings += np.stack([s * np.sqrt((1 - pan) / 2), s * np.sqrt((1 + pan) / 2)]) * (110 / base) ** .35 * slow(6, .25, int(base) + v)
strings = band(strings, 90, 3800); strings /= np.abs(strings).max(); mix += strings * .62 * pull; send += strings * .42 * pull
whoosh = noise(500, 5200) * keys([(0, 0), (2.0, .1), (2.75, 1), (3.5, .35), (4.6, .55), (5.0, .7), (HIT - .30, 0), (DUR, 0)]) * slow(7, .5, 11); pan = keys([(0, -.2), (2.4, .1), (3.4, .7), (4.6, .3), (5.2, -.5), (DUR, -.4)])  # 贴着光带飞过去的风声，声像跟着画面走
mix += whoosh * np.stack([1 - .6 * np.maximum(pan, 0), 1 + .6 * np.minimum(pan, 0)]) * .035; send += whoosh * .02

# 3. 撞击：下滑的低频正弦 + 一层被压住的噪声 + 很短的硬边
a = np.maximum(t - HIT, 0); on = (t >= HIT).astype(float)
ph = 2 * np.pi * (27 * a + (92 - 27) * (1 - np.exp(-a * 9)) / 9); boom = np.sin(ph) * np.exp(-a * 1.25) * (1 - np.exp(-a * 400)) * on; boom = np.tanh(boom * 2.2) / np.tanh(2.2)
body = noise(38, 230) * np.exp(-a * 3.4) * on; crack = noise(900, 7500) * np.exp(-a * 26) * on; tail = noise(60, 900) * np.exp(-a * 1.5) * on * slow(6, .5, 21)
thump = np.sin(2 * np.pi * (62 * a + (210 - 62) * (1 - np.exp(-a * 16)) / 16)); thump = np.tanh(3 * thump * np.exp(-a * 5.5)) * (1 - np.exp(-a * 600)) * on; mid = noise(150, 1300) * np.exp(-a * 5) * on  # 小喇叭也听得见的那一层
mix += boom * .80 + body * .24 + crack * .11 + tail * .075 + thump * .30 + mid * .17; send += body * .30 + crack * .16 + tail * .06 + boom * .18 + mid * .20

# 4. 盘亮起来：宽而稳的低音和弦慢慢打开，末尾收
bloom = keys([(0, 0), (HIT + .15, 0), (6.9, 1), (8.2, .85), (DUR, .30)]); pad = np.zeros((2, N))
for f in (36.71, 73.42, 110.0, 146.83, 220.0, 329.63, 440.0):
    for v in range(4):
        r = np.random.default_rng(int(f) * 7 + v); ph = 2 * np.pi * f * 2 ** (r.uniform(-.07, .07) / 12) * t + r.uniform(0, 6); s = np.sin(ph) + .35 * np.sin(2 * ph) + .16 * np.sin(3 * ph) + .07 * np.sin(5 * ph); pan = r.uniform(-.9, .9); pad += np.stack([s * np.sqrt((1 - pan) / 2), s * np.sqrt((1 + pan) / 2)]) * (110 / f) ** .32 * slow(1.6, .5, int(f) + v)
pad /= np.abs(pad).max(); mix += pad * .55 * bloom; send += pad * .30 * bloom
mix += noise(30, 120) * .11 * bloom * slow(4, .5, 31)

# 5. 长混响：指数衰减的立体声噪声，高频先没
L = int(SR * 5.0); q = np.arange(L) / SR; ir = band(rng.standard_normal((2, L)), 45, 5200) * np.exp(-q * 1.25); ir += band(rng.standard_normal((2, L)), 45, 700) * np.exp(-q * .85) * .9; ir[:, :int(.018 * SR)] *= np.linspace(0, 1, int(.018 * SR)); ir /= np.sqrt((ir ** 2).sum(-1, keepdims=True))
M = 2 ** int(np.ceil(np.log2(N + L))); wet = np.fft.irfft(np.fft.rfft(send, M) * np.fft.rfft(ir, M), M)[:, :N]
wet *= np.where(t < HIT, suck ** .8, 1)  # 抽空时混响也一起没
mix += wet * .95

# 6. 收尾：头尾淡入淡出，软限幅，按 BS.1770 量响度调到 -16 LUFS，峰值不过 -1.2 dB
mix *= keys([(0, 0), (.12, 1), (8.35, 1), (DUR, 0)]); mix = band(mix, 22, 17000, .2)


def lufs(x):  # K 加权用频域近似，门限按标准
    F = np.fft.rfft(x); f = np.fft.rfftfreq(x.shape[-1], 1 / SR) + 1e-6; hp = (f / 38.1) ** 2 / (1 + (f / 38.1) ** 2); shelf = 1 + (10 ** (4 / 20) - 1) / (1 + (1500 / f) ** 2); y = np.fft.irfft(F * hp * shelf, x.shape[-1])
    w, h = int(.4 * SR), int(.1 * SR); p = np.array([(y[:, i:i + w] ** 2).mean(-1).sum() for i in range(0, x.shape[-1] - w, h)]); l = -.691 + 10 * np.log10(p + 1e-12); p = p[l > -70]; l = -.691 + 10 * np.log10(p); g = -.691 + 10 * np.log10(p.mean()) - 10; return -.691 + 10 * np.log10(p[l > g].mean())


def limit(x, c):  # 前瞻限幅：增益包络先压到位再放音，不削顶
    pk = np.abs(x).max(0); need = np.minimum(1, c / np.maximum(pk, 1e-9)); w = int(.006 * SR); pad = np.pad(need, (w, w), constant_values=1); m = np.lib.stride_tricks.sliding_window_view(pad, 2 * w + 1).min(-1); k = np.hanning(2 * w + 1); k /= k.sum(); g = np.convolve(np.pad(m, (w, w), mode='edge'), k, 'valid'); return x * np.minimum(g, need)


for _ in range(6):
    mix *= 10 ** ((-16 - lufs(mix)) / 20); mix = limit(mix, 10 ** (-1.9 / 20))
print('响度 %.1f LUFS，采样峰值 %.2f dB' % (lufs(mix), 20 * np.log10(np.abs(mix).max())))
os.makedirs(os.path.dirname(OUT), exist_ok=True); d = (np.clip(mix.T, -1, 1) * 32767 + rng.uniform(-.5, .5, (N, 2))).round().astype('<i2')
with wave.open(OUT, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
