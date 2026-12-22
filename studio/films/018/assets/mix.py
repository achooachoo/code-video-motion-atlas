# 原声加最后剪线的一声“咔”，合成 sound.wav
import wave, array, math, random
w = wave.open('voice.wav'); c = w.getnchannels(); assert w.getframerate() == 48000
x = [v / 32768 for v in array.array('h', w.readframes(w.getnframes()))[::c]]
out = [0.0] * (48000 * 5)
for i, v in enumerate(x[:len(out)]): out[i] = v
random.seed(5)
for t0, a in ((4.66, 0.10), (4.72, 0.28)):
    lp = 0.0
    for k in range(int(48000 * 0.06)):
        s = random.uniform(-1, 1); lp += (s - lp) * 0.35
        out[int(t0 * 48000) + k] += a * ((s - lp) * 0.8 + 0.5 * math.sin(2 * math.pi * 3900 * k / 48000)) * math.exp(-k / 48000 / 0.008)
peak = max(abs(v) for v in out); g = min(1.0, 0.95 / peak)
w = wave.open('sound.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
w.writeframes(array.array('h', [int(v * g * 32767) for v in out]).tobytes()); w.close()
print('peak', round(peak, 3))
