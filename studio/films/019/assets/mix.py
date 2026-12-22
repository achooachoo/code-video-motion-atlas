# 旁白加敲键、行尾铃和走纸声，合成 sound.wav
import wave, array, math, random
w = wave.open('voice.wav'); c = w.getnchannels(); assert w.getframerate() == 48000
x = [v / 32768 for v in array.array('h', w.readframes(w.getnframes()))[::c]]
SR = 48000; out = [0.0] * (SR * 7)
for i, v in enumerate(x[:len(out)]): out[i] = v
random.seed(9)
def click(t0, a, decay=0.006, tone=1900, dur=0.05):
    lp = 0.0
    for k in range(int(SR * dur)):
        s = random.uniform(-1, 1); lp += (s - lp) * 0.3
        i = int(t0 * SR) + k
        if i < len(out): out[i] += a * (lp + 0.45 * math.sin(2 * math.pi * tone * k / SR)) * math.exp(-k / SR / decay)
def ding(t0, a):
    for k in range(int(SR * 0.5)):
        i = int(t0 * SR) + k
        if i < len(out): out[i] += a * (math.sin(2 * math.pi * 2350 * k / SR) + 0.4 * math.sin(2 * math.pi * 5120 * k / SR)) * math.exp(-k / SR / 0.11)
hits = [0.46, 0.80, 1.12, 1.33, 2.06, 2.31, 2.62, 2.93, 3.17, 3.46, 3.69, 4.13, 4.36, 4.76, 4.99, 5.30, 5.56, 5.90, 6.15, 6.42, 6.62]
for t in hits: click(t, 0.085 * random.uniform(0.85, 1.15), tone=random.uniform(1600, 2300))
for t in (1.45, 3.73, 6.72): ding(t, 0.05)
for a, b in ((1.62, 1.84), (3.82, 4.04)):
    for k in range(9): click(a + (b - a) * k / 9, 0.05, 0.003, 900, 0.02)
    click(b, 0.12, 0.012, 320, 0.07)
peak = max(abs(v) for v in out); g = min(1.0, 0.95 / peak)
w = wave.open('sound.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes(array.array('h', [int(v * g * 32767) for v in out]).tobytes()); w.close()
print('peak', round(peak, 3))
