"""Record an app's voice lines with Kokoro and save them as voice.json.

Usage:
  python3 tools/record_voice.py <lines.txt> <out voice.json> [--voice af_bella] [--speed 0.95]

lines.txt has one line per row, exactly as the app shows it.
voice.json maps each line to "data:audio/mp4;base64,..." (AAC, 24 kHz mono),
the format Alphabet Zoo and Relationships Lab load.

Needs: pip install kokoro-onnx soundfile, ffmpeg, and the two model files
(kokoro-v1.0.onnx, voices-v1.0.bin) from the kokoro-onnx GitHub release
"model-files-v1.0". Point KOKORO_DIR at the folder that holds them.
The model files are not kept in this repository (about 350 MB).
"""
import argparse, base64, json, os, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

def trim(samples, sr, pad=0.08, thresh=0.01):
    loud = np.where(np.abs(samples) > thresh)[0]
    if len(loud) == 0:
        return samples
    a = max(0, loud[0] - int(pad * sr)); b = min(len(samples), loud[-1] + int(pad * sr))
    return samples[a:b]

def clip(k, text, voice, speed):
    samples, sr = k.create(text, voice=voice, speed=speed, lang="en-us" if voice[0] == "a" else "en-gb")
    samples = trim(samples, sr)
    with tempfile.TemporaryDirectory() as d:
        wav, m4a = os.path.join(d, "a.wav"), os.path.join(d, "a.m4a")
        sf.write(wav, samples, sr)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-ac", "1", "-ar", "24000",
                        "-c:a", "aac", "-b:a", "48k", m4a], check=True)
        return "data:audio/mp4;base64," + base64.b64encode(open(m4a, "rb").read()).decode()

def main():
    p = argparse.ArgumentParser()
    p.add_argument("lines"); p.add_argument("out")
    p.add_argument("--voice", default="af_bella"); p.add_argument("--speed", type=float, default=0.95)
    a = p.parse_args()
    d = os.environ.get("KOKORO_DIR", ".")
    k = Kokoro(os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin"))
    lines = [l.strip() for l in open(a.lines, encoding="utf-8") if l.strip()]
    out = {t: clip(k, t, a.voice, a.speed) for t in lines}
    json.dump(out, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"{len(out)} clips, voice {a.voice}, speed {a.speed} -> {a.out}")

if __name__ == "__main__":
    main()
