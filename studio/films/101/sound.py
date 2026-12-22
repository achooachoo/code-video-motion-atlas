# 做声音：“八、衣、乌”三个音节从 assets/source.wav（成片原音轨）里切出来，对到起音点上；唇爆、吹气、绒毛叮声、鸟叫和风用代码合成。
# 输出 assets/voice.wav 和 assets/env.json
import array, json, math, os, random, wave

SR, DUR = 48000, 6.0
N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'assets')
os.makedirs(OUT, exist_ok=True)
random.seed(101)

voice = [0.0] * N   # 只有人声，画面的开口幅度和波形条从这里取
rest = [0.0] * N    # 其余声音


def interp(t, pts):
    if t <= pts[0][0]:
        return pts[0][1]
    for (a, x), (b, y) in zip(pts, pts[1:]):
        if t <= b:
            u = (t - a) / (b - a)
            return x + (y - x) * u * u * (3 - 2 * u)
    return pts[-1][1]


class Res:
    def __init__(self):
        self.y1 = self.y2 = 0.0

    def __call__(self, x, f, bw):
        c = -math.exp(-2 * math.pi * bw / SR)
        b = 2 * math.exp(-math.pi * bw / SR) * math.cos(2 * math.pi * f / SR)
        y = (1 - b - c) * x + b * self.y1 + c * self.y2
        self.y2, self.y1 = self.y1, y
        return y


# 三个音节：原声里的起止秒 → 这条片里的起点
with wave.open(os.path.join(OUT, 'source.wav')) as w:
    assert w.getframerate() == SR and w.getnchannels() == 1
    src = array.array('h', w.readframes(w.getnframes()))
top = max(abs(v) for v in src)
for a, b, at in ((0.805, 1.33, 1.232), (2.145, 2.66, 2.362), (3.475, 4.03, 3.488)):
    seg = src[int(a * SR):int(b * SR)]
    for i, v in enumerate(seg):
        fade = min(1, i / (0.004 * SR), (len(seg) - i) / (0.02 * SR))
        voice[int(at * SR) + i] += v / top * 0.80 * fade


def add(buf, t0, dur, fn):
    at = int(t0 * SR)
    for i in range(int(dur * SR)):
        if at + i < N:
            buf[at + i] += fn(i / SR)


# 唇爆加一下很短的下滑音
ph = [0.0]
def pop(t):
    ph[0] += (220 * math.exp(-t * 16) + 80) / SR
    return math.sin(2 * math.pi * ph[0]) * math.exp(-t / 0.022) * 0.26
add(rest, 1.249, 0.14, pop)

# 吸气
br = Res()
add(rest, 0.66, 0.26, lambda t: br(random.uniform(-1, 1), 1500 + 1800 * t, 900) * math.sin(math.pi * t / 0.26) * 0.10)
add(rest, 3.06, 0.34, lambda t: br(random.uniform(-1, 1), 1400 + 1600 * t, 900) * math.sin(math.pi * t / 0.34) * 0.11)
# 吹气的风声
wh = Res()
add(rest, 3.52, 1.0, lambda t: wh(random.uniform(-1, 1), interp(t, [(0, 900), (0.25, 2300), (1.0, 1200)]), 700) * interp(t, [(0, 0), (0.1, 0.17), (0.55, 0.12), (1.0, 0)]))

# 绒毛散开的细碎叮声
for k in range(16):
    t0 = 3.62 + k * 0.062 + random.uniform(0, 0.03)
    f = random.choice([2349, 2637, 3136, 3520, 3951, 4699])
    a = 0.030 * (1 - k / 24)
    add(rest, t0, 0.22, lambda t, f=f, a=a: math.sin(2 * math.pi * f * t) * math.exp(-t / 0.05) * a * min(1, t / 0.002))
# 落在鼻尖的一下
add(rest, 5.20, 0.7, lambda t: (math.sin(2 * math.pi * 1760 * t) + 0.55 * math.sin(2 * math.pi * 2637 * t) + 0.25 * math.sin(2 * math.pi * 4186 * t)) * math.exp(-t / 0.16) * 0.085 * min(1, t / 0.003))

# 鸟叫
def chirp(t0, f1, f2, d, a):
    s = [0.0]
    def f(t):
        s[0] += (f1 + (f2 - f1) * (t / d)) * (1 + 0.04 * math.sin(2 * math.pi * 38 * t)) / SR
        return math.sin(2 * math.pi * s[0]) * math.sin(math.pi * t / d) ** 2 * a
    add(rest, t0, d, f)
for t0, f1, f2, d, a in [(0.18, 3400, 4600, 0.09, 0.040), (0.31, 3900, 5100, 0.07, 0.032), (0.44, 4400, 3500, 0.12, 0.030),
                          (4.62, 3200, 4300, 0.08, 0.020), (4.75, 3800, 3000, 0.14, 0.018), (5.66, 3500, 4700, 0.09, 0.024), (5.79, 4100, 5200, 0.08, 0.020)]:
    chirp(t0, f1, f2, d, a)
# 风
a1 = a2 = 0.0
for i in range(N):
    a1 += (random.uniform(-1, 1) - a1) * 0.05
    a2 += (a1 - a2) * 0.03
    t = i / SR
    rest[i] += a2 * 0.11 * (0.7 + 0.3 * math.sin(2 * math.pi * 0.23 * t + 1)) * min(1, t / 0.2) * min(1, (DUR - t) / 0.3)

mixd = [v + r for v, r in zip(voice, rest)]
peak = max(abs(v) for v in mixd)
with wave.open(os.path.join(OUT, 'voice.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(array.array('h', [int(max(-1, min(1, v / peak * 0.92)) * 32767) for v in mixd]).tobytes())

# 每秒 96 个点的人声响度
hop = SR // 96
env = [math.sqrt(sum(v * v for v in voice[i:i + hop]) / hop) for i in range(0, N, hop)]
m = max(env)
json.dump([round(v / m, 3) for v in env], open(os.path.join(OUT, 'env.json'), 'w'))
print('ok', peak)
