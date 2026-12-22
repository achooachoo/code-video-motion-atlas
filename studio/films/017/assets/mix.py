# 把原声和脚步水声合成一条 sound.wav
import wave, array
def load(n):
    w = wave.open(n); c = w.getnchannels(); assert w.getframerate() == 48000
    return [v / 32768 for v in array.array('h', w.readframes(w.getnframes()))[::c]]
out = [0.0] * (48000 * 5)
def put(x, t, db, lead=0.0):
    g = 10 ** (db / 20); at = int((t - lead) * 48000)
    for i, v in enumerate(x):
        if 0 <= at + i < len(out): out[at + i] += v * g
put(load('voice.wav'), 0, 0)
for t in (0.64, 1.76, 2.44, 3.12): put(load('assets/plop.wav'), t, -19, 0.012)
put(load('assets/splash.wav'), 4.22, -8, 0.03)
peak = max(abs(v) for v in out); k = min(1.0, 0.95 / peak)
w = wave.open('sound.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
w.writeframes(array.array('h', [int(v * k * 32767) for v in out]).tobytes()); w.close()
print('peak', round(peak, 3))
