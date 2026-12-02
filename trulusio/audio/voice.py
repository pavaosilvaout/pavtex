"""Synthesize every line with Piper (pt-br-edresson-low), give each character its own pitch/tempo,
place the lines on the timeline and write voice/voice.wav + voice/lines.json.
Usage: python voice.py <piper_bin> <model.onnx>"""
import json, subprocess, sys, os, wave
import numpy as np

PIPER, MODEL = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "voice")
SR = 48000
FPS = 30

# character: (pitch factor, piper length_scale, gain dB, echo)
VOX = {
    "NARR": (0.98, 0.9, 0.0, False),
    "TRU":  (1.20, 0.85, 0.0, False),
    "BARTO": (0.84, 0.88, 1.0, False),
    "ODA":  (1.32, 1.0, -1.0, False),
    "VULTO": (0.74, 1.1, 1.0, True),
}
# (id, char, text, start seconds). Sentences ending in "..." are split into parts with explicit gaps.
LINES = [
    ("n1a", "NARR", "Trulusio morreu numa terça-feira,", 0.35),
    ("n1b", "NARR", "cantando no chuveiro.", None, 0.45),
    ("n2a", "NARR", "E acordou num mundo com três luas,", None, 0.9),
    ("n2b", "NARR", "e grama que zumbia.", None, 0.25),
    ("t1", "TRU", "Gente! Cadê meu xampu?", None, 0.5),
    ("n3", "NARR", "Aqui, todo ser nasce com uma Benfeitoria: um poder que dobra as regras da realidade.", None, 0.35),
    ("b1", "BARTO", "Ô, forasteiro! Qual é a sua Benfeitoria?", None, 0.35),
    ("t2", "TRU", "Minha... o quê?", None, 0.3),
    ("n4", "NARR", "Toda Benfeitoria é registrada no Grande Cartório, desde o primeiro amanhecer.", None, 0.6),
    ("o1", "ODA", "Nome.", None, 0.35),
    ("t3", "TRU", "Trulusio. Com U.", None, 0.3),
    ("o2", "ODA", "Não consta.", None, 1.0),
    ("n5", "NARR", "O Medidor nunca tinha falhado. Nem uma vez.", None, 0.6),
    ("o3", "ODA", "Você não devia existir.", None, 0.5),
    ("t4", "TRU", "Olha, eu também tô achando isso tudo meio estranho.", None, 0.4),
    ("n6", "NARR", "E então, a primeira gota caiu.", None, 0.6),
    ("t5", "TRU", "Fui eu?", None, 1.6),
    ("v1", "VULTO", "Demorou dessa vez, Trulusio.", None, 0.6),
    ("t6", "TRU", "Dessa vez?!", None, 0.35),
]

def synth(text, length):
    tmp = os.path.join(OUT, "_tmp.wav")
    subprocess.run([PIPER, "-m", MODEL, "-f", tmp, "--length_scale", str(length), "--noise_scale", "0.6",
                    "--sentence_silence", "0.15"], input=text.encode(), check=True, capture_output=True)
    return tmp

def fx(src, ch):
    p, _, g, echo = VOX[ch]
    dst = os.path.join(OUT, "_fx.wav")
    sr0 = 16000
    af = f"asetrate={int(sr0*p)},aresample={SR},atempo={1/p:.4f},highpass=f=70,volume={g}dB"
    if ch == "VULTO":
        af += ",aecho=0.8:0.6:60|140:0.35|0.2,lowpass=f=5000"
    af += ",silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", af, "-ac", "1", "-ar", str(SR), dst], check=True)
    with wave.open(dst) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return a

os.makedirs(OUT, exist_ok=True)
segs, t_end = [], 0.0
for row in LINES:
    lid, ch, text, start = row[:4]
    gap = row[4] if len(row) > 4 else 0.0
    a = fx(synth(text, VOX[ch][1]), ch)
    t0 = start if start is not None else t_end + gap
    if t0 < t_end:
        print(f"WARN {lid} overlaps by {t_end-t0:.2f}s; pushing")
        t0 = t_end + 0.1
    dur = len(a) / SR
    segs.append(dict(id=lid, char=ch, text=text, t0=round(t0, 3), t1=round(t0 + dur, 3),
                     f0=int(round(t0 * FPS)), f1=int(round((t0 + dur) * FPS)), audio=a))
    t_end = t0 + dur
TOTAL = max(56.0, t_end + 1.6)
mix = np.zeros(int(TOTAL * SR), np.float32)
for s in segs:
    i = int(s["t0"] * SR); mix[i:i + len(s["audio"])] += s["audio"]
peak = np.abs(mix).max(); mix *= 0.89 / peak
with wave.open(os.path.join(OUT, "voice.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
for s in segs: s.pop("audio")
json.dump(dict(total=round(TOTAL, 3), frames=int(round(TOTAL * FPS)), lines=segs),
          open(os.path.join(OUT, "lines.json"), "w"), ensure_ascii=False, indent=1)
for s in segs: print(f'{s["id"]:4} {s["char"]:5} {s["t0"]:6.2f}-{s["t1"]:6.2f} f{s["f0"]:4}-{s["f1"]:4} {s["text"]}')
print("TOTAL", TOTAL)
for f in ("_tmp.wav", "_fx.wav"): os.remove(os.path.join(OUT, f))
