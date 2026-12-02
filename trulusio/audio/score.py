"""Original synthesized score + SFX for "Trulusio — Ep. 1", locked to the picture (30 fps frame numbers from
video/src/tru/story.ts) and to voice/lines.json. Writes ../voice/../audio_out/{music,sfx,mix}.wav (48 kHz stereo).
Mix (skill standard): music +3 dB, SFX -6 dB relative to their stems, voice unchanged; music ducks under the voice."""
import json, os, wave
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "audio_out"); os.makedirs(OUT, exist_ok=True)
LINES = json.load(open(os.path.join(HERE, "..", "voice", "lines.json")))
TOTAL = LINES["total"]; N = int(TOTAL * SR)
rng = np.random.default_rng(7)
F = lambda f: f / 30.0  # frame -> seconds

def t_arr(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.01, r=0.2, d=None):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, min(n, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
from scipy.signal import lfilter, butter, sosfilt
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def lpf(x, fc): return sosfilt(butter(2, fc, "low", fs=SR, output="sos"), x)
def hpf(x, fc): return sosfilt(butter(2, fc, "high", fs=SR, output="sos"), x)
def put(buf, x, t, pan=0.0, g=1.0):
    i = int(t * SR); x = x[: max(0, min(len(x), N - i))]
    if i >= N or len(x) == 0: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * g * l * 1.414; buf[i:i + len(x), 1] += x * g * r * 1.414
def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def reverb(x, wet=0.3, size=1.0):
    ir_t = t_arr(2.2 * size); ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.2 / size)
    ir = lpf(ir, 6000); ir /= np.sqrt(np.sum(ir ** 2))
    from scipy.signal import fftconvolve
    y = np.stack([fftconvolve(x[:, c], ir * (1 if c == 0 else -1) if c else ir)[: len(x)] for c in range(2)], 1)
    return x * (1 - wet) + y * wet

# ---------------- instruments ----------------
def saw(f, d, det=0.006, n=3):
    t = t_arr(d); y = np.zeros_like(t)
    for k in range(n):
        ff = f * (1 + det * (k - (n - 1) / 2)); ph = rng.random()
        y += 2 * ((t * ff + ph) % 1) - 1
    return y / n
def strings(n, d, bright=2500, a=0.25, r=0.6):
    y = lpf(saw(hz(n), d, 0.008, 5), bright); return y * env(len(y), a, r)
def choir(n, d, vowel="a", a=0.5, r=0.9):
    y = saw(hz(n), d, 0.01, 6)
    fm = {"a": [(700, 1100), (1150, 1500), (2600, 2900)], "o": [(400, 650), (750, 1000), (2300, 2600)]}[vowel]
    out = sum(bp(y, lo, hi) * g for (lo, hi), g in zip(fm, [1.0, 0.6, 0.25]))
    t = t_arr(d); out *= 1 + 0.08 * np.sin(2 * np.pi * 5.2 * t)
    return out * env(len(out), a, r)
def pluck(n, d=0.6, bright=1.0):
    f = hz(n); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); y = np.zeros(int(d * SR))
    for i in range(len(y)):
        y[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * (0.996 if bright else 0.99)
    return y * env(len(y), 0.002, 0.1)
def bell(f, d=2.5):
    t = t_arr(d); y = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.2 + k)) * g for k, g in [(1, 1), (2.76, 0.5), (5.4, 0.3), (8.9, 0.15), (0.5, 0.4)])
    return y
def taiko(d=1.2, f0=62):
    t = t_arr(d); f = f0 * (1 + 1.5 * np.exp(-t * 30))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) + 0.3 * lpf(rng.standard_normal(len(t)), 900) * np.exp(-t * 25)
    return y
def boom(d=2.5, f0=40):
    t = t_arr(d); f = f0 * (1 + 2.5 * np.exp(-t * 12))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) + 0.5 * lpf(rng.standard_normal(len(t)), 400) * np.exp(-t * 6)
def noise(d): return rng.standard_normal(int(d * SR))
def swell(d, lo=300, hi=6000):
    t = t_arr(d); x = noise(d); y = np.zeros_like(x)
    for k in range(8):
        seg = slice(int(k * len(x) / 8), int((k + 1) * len(x) / 8)); fc = lo + (hi - lo) * (k / 8) ** 2
        y[seg] = lpf(x, fc)[seg]
    return y * (t / d) ** 2

music = np.zeros((N, 2)); sfx = np.zeros((N, 2))

# ===== 1 bath (0 - f140): playful ukulele pluck pattern in G, a whistled hum melody =====
prog = [(55, [67, 71, 74]), (60, [64, 67, 72]), (62, [66, 69, 74]), (55, [67, 71, 74])]
beat = 0.33
for i in range(14):
    b, ch = prog[(i // 4) % 4]; t0 = i * beat
    if t0 > F(136): break
    for k, n in enumerate(ch): put(music, pluck(n, 0.5) * 0.25, t0 + k * 0.012, pan=-0.3 + 0.3 * k)
    if i % 2 == 0: put(music, pluck(b - 12, 0.6) * 0.35, t0)
mel = [79, 81, 83, 79, 76, 79, 81, 79]
for i, n in enumerate(mel):
    t0 = 0.2 + i * 0.5; d = 0.45; t = t_arr(d)
    put(music, np.sin(2 * np.pi * hz(n) * t * (1 + 0.004 * np.sin(2 * np.pi * 6 * t))) * env(len(t), 0.04, 0.1) * 0.12, t0, 0.2)
# slip: rising whistle squeak, then sting
put(sfx, swell(F(140) - F(122), 500, 9000) * 0.5, F(122))
put(music, (strings(50, 2.5, 1800, 0.01, 2.0) + strings(57, 2.5, 1800, 0.01, 2.0) + strings(62, 2.5, 3000, 0.01, 2.0)) * 0.35, F(140))
put(music, boom(3) * 0.6, F(140))

# ===== 2 meadow (f150 - f370): wonder — choir + harp arpeggios, D lydian =====
for k, n in enumerate([62, 66, 69, 73, 76]): put(music, choir(n, F(370 - 158), "a", 1.2, 1.2) * (0.16 if k < 3 else 0.09), F(158), pan=-0.4 + 0.2 * k)
arp = [62, 66, 69, 73, 76, 73, 69, 66]
for i in range(int((F(370) - F(165)) / 0.18)): put(music, pluck(arp[i % 8] + 12, 0.8) * 0.15, F(165) + i * 0.18, pan=0.5 * np.sin(i))
put(music, strings(38, F(370 - 150), 600, 1.0, 1.0) * 0.35, F(150))
# grass hum 242-300
t = t_arr(F(300 - 238)); hum = (np.sin(2 * np.pi * 118 * t) + 0.5 * np.sin(2 * np.pi * 236 * t + np.sin(2 * np.pi * 7 * t))) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t))
put(sfx, hum * env(len(t), 0.4, 0.6) * 0.35, F(238))
# shower water 0-f140
put(sfx, bp(noise(F(138)), 1200, 7000) * env(int(F(138) * SR), 0.2, 0.15) * 0.18, 0.0)
put(sfx, taiko(0.8, 90) * 0.7, F(134))  # thud on the floor

# ===== 3 market (f370 - f785): festive — strings theme + percussion, D major =====
t0, t1 = F(370), F(785); bpm = 120; bt = 60 / bpm
theme = [74, 76, 78, 81, 79, 78, 76, 74, 76, 78, 76, 73, 74, 0, 81, 79]
chords = [(50, [62, 66, 69]), (55, [62, 67, 71]), (57, [61, 64, 69]), (50, [62, 66, 69])]
nb = int((t1 - t0) / bt)
for i in range(nb):
    tt = t0 + i * bt; b, ch = chords[(i // 4) % 4]
    if i % 4 == 0:
        for n in ch: put(music, strings(n, bt * 4, 2200, 0.08, 0.3) * 0.12, tt)
        put(music, strings(b - 12, bt * 4, 500, 0.02, 0.2) * 0.4, tt)
    put(music, taiko(0.5, 80 if i % 2 == 0 else 120) * (0.5 if i % 2 == 0 else 0.25), tt)
    put(music, hpf(noise(0.06), 6000) * env(int(0.06 * SR), 0.001, 0.05) * 0.18, tt + bt / 2, 0.4)  # tambourine
    n = theme[i % 16]
    if n and i >= 4: put(music, pluck(n, bt * 1.4) * 0.22, tt, 0.25); put(music, lpf(saw(hz(n), bt * 0.9, 0.004, 2), 3000) * env(int(bt * 0.9 * SR), 0.01, 0.1) * 0.06, tt, 0.25)
put(sfx, bp(noise(t1 - t0), 300, 2500) * 0.05, t0)  # crowd murmur
for i in range(30): put(sfx, np.sin(2 * np.pi * (1500 + 900 * rng.random()) * t_arr(0.06)) * np.exp(-t_arr(0.06) * 60) * 0.12, F(372) + i * 0.11 + 0.05 * rng.random(), 0.5)  # rain-up blips
for i in range(16): put(sfx, bp(noise(0.05), 400, 3000) * env(int(0.05 * SR), 0.001, 0.04) * 0.3, F(475) + i * F(5.5), -0.4)  # wall-run steps
put(sfx, swell(0.6, 300, 4000)[::-1] * 0.4 + swell(0.6, 300, 4000) * 0.4, F(590))  # bread whoosh

# ===== 4 cartório (f785 - f1055): grand — organ/choir, vertigo whoosh; silence when the pages stop =====
put(sfx, swell(F(880 - 785), 200, 3000)[::-1] * 0.35, F(785))
org = [38, 50, 57, 62, 65, 69]
for k, n in enumerate(org): put(music, (lpf(saw(hz(n), F(1003 - 785), 0.002, 2), 1500) * env(int(F(1003 - 785) * SR), 0.6, 0.05)) * (0.18 if k < 2 else 0.08), F(785), pan=-0.3 + 0.12 * k)
for k, n in enumerate([62, 65, 69]): put(music, choir(n, F(1003 - 800), "o", 1.0, 0.05) * 0.12, F(800))
# page hurricane 990-1004 (flap bursts), dead stop
for i in range(28): put(sfx, bp(noise(0.05), 800, 6000) * env(int(0.05 * SR), 0.002, 0.04) * (0.4 + 0.3 * rng.random()), F(990) + i * F(0.5), 0.6 * rng.uniform(-1, 1))
put(sfx, taiko(0.6, 140) * 0.5, F(1004))
# "Não consta" -> low hit
put(music, boom(2.5, 35) * 0.5, F(1050))

# ===== 5 impossível (f1055 - f1418): ostinato accelerating, taiko, crescendo; crack; bells =====
t0, t1 = F(1055), F(1418)
tt = t0; i = 0
while tt < t1:
    u = (tt - t0) / (t1 - t0); step = 0.25 - 0.13 * u
    n = [50, 50, 53, 50, 55, 50, 53, 52][i % 8]
    put(music, lpf(saw(hz(n), step * 0.8, 0.006, 3), 1500 + 2500 * u) * env(int(step * 0.8 * SR), 0.005, 0.05) * (0.14 + 0.2 * u), tt, -0.2)
    put(music, lpf(saw(hz(n + 12), step * 0.8, 0.006, 3), 2500 + 2500 * u) * env(int(step * 0.8 * SR), 0.005, 0.05) * (0.06 + 0.12 * u), tt, 0.3)
    if i % 4 == 0: put(music, taiko(1.0, 58) * (0.35 + 0.5 * u), tt)
    tt += step; i += 1
for n in [38, 45]: put(music, strings(n, t1 - t0, 900, 2.0, 0.02) * 0.3, t0)
for k, n in enumerate([62, 65, 69, 74]): put(music, choir(n, t1 - F(1240), "a", 2.5, 0.02) * 0.1, F(1240))
# crystal hum rising 1062 -> crack
t = t_arr(F(CR := 1138) - F(1062)); put(sfx, np.sin(2 * np.pi * np.cumsum(300 + 500 * (t / t[-1]) ** 2) / SR) * (t / t[-1]) * 0.25, F(1062))
put(sfx, hpf(noise(0.25), 2500) * np.exp(-t_arr(0.25) * 18) * 0.9 + np.sin(2 * np.pi * 3100 * t_arr(0.25)) * np.exp(-t_arr(0.25) * 30) * 0.3, F(CR))
put(music, boom(3, 38) * 0.8, F(CR))
for i in range(5): put(sfx, np.sin(2 * np.pi * (3800 + 600 * i) * t_arr(0.3)) * np.exp(-t_arr(0.3) * 14) * 0.15, F(1182) + i * 0.08, 0.3)  # glasses
for i, tb in enumerate([1246, 1262, 1278, 1294, 1310, 1326]): put(sfx, bell(220 * (1 if i % 2 == 0 else 0.84), 3) * 0.22, F(tb), -0.5 + 0.2 * i)  # alarm bells
put(sfx, swell(0.5, 2000, 9000) * 0.25, F(1252))  # spear glow shimmer
put(sfx, swell(F(1418 - 1362), 200, 3000) * 0.4, F(1362))  # guard leap whoosh

# ===== 6 the drop: music cuts at f1418; tink + low drone =====
music[int(F(1418) * SR):int(F(1505) * SR)] *= 0
t = t_arr(1.2); put(sfx, np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 6) * 0.5 + np.sin(2 * np.pi * 1300 * t) * np.exp(-t * 4) * 0.2, F(1418))
put(sfx, boom(3.5, 30) * 0.7, F(1418))
t = t_arr(F(1505 - 1420)); put(music, (np.sin(2 * np.pi * 55 * t) + 0.4 * np.sin(2 * np.pi * 82.5 * t)) * env(len(t), 0.5, 0.4) * 0.25, F(1420))
put(sfx, lpf(noise(F(1505 - 1420)), 500) * env(int(F(85) * SR), 1.0, 0.5) * 0.06, F(1420))

# ===== 7 hook: dark choir swell, claps, final hit, suspended chord over black =====
for k, n in enumerate([50, 53, 57, 60]): put(music, choir(n, TOTAL - F(1505), "o", 3.0, 1.5) * 0.11, F(1505), pan=-0.3 + 0.2 * k)
t = t_arr(F(1528 - 1505)); put(sfx, np.sin(2 * np.pi * (2000 + 400 * np.sin(2 * np.pi * 9 * t)) * t) * env(len(t), 0.05, 0.1) * 0.06, F(1505))  # script shimmer
f = 1519
while f < 1590:
    c = bp(noise(0.12), 700, 5000) * np.exp(-t_arr(0.12) * 45) * 0.55; put(sfx, c, F(f), -0.4); f += 7
put(music, boom(3, 36) * 0.8, F(1597)); put(music, sum(strings(n, 4.0, 2500, 0.005, 3.0) for n in [38, 50, 57, 62, 65]) * 0.18, F(1597))
put(sfx, taiko(1.2, 50) * 0.8, F(1621))

# ---------------- mix ----------------
music = reverb(music, 0.28, 1.2); sfx = reverb(sfx, 0.18, 0.8)
voice = np.zeros(N)
with wave.open(os.path.join(HERE, "..", "voice", "voice.wav")) as w:
    v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
voice[: min(N, len(v))] = v[:N]
# duck music under the voice (-9 dB, 80 ms attack / 250 ms release)
act = np.zeros(N)
for l in LINES["lines"]: act[int(l["t0"] * SR):int(l["t1"] * SR)] = 1
k = int(0.25 * SR); sm = np.convolve(act, np.ones(k) / k, "same")
duck = 1 - (1 - 10 ** (-9 / 20)) * np.clip(sm * 1.6, 0, 1)
music *= duck[:, None]
def norm(x, peak=0.9): return x / (np.abs(x).max() + 1e-9) * peak
music = norm(music, 0.5); sfx = norm(sfx, 0.5)
g = lambda db: 10 ** (db / 20)
mix = voice[:, None] * 1.0 + music * g(+3) * 0.55 + sfx * g(-6) * 0.9
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
def wr(name, x):
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
wr("music.wav", music); wr("sfx.wav", sfx); wr("mix.wav", mix)
print("ok", N / SR)
