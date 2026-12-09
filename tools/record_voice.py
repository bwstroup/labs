"""Record an app's voice lines with Kokoro and save them as voice.json.

Usage:
  python3 tools/record_voice.py <script> <out voice.json> [--voice af_bella] [--speed 0.95] [--raw]

<script> is either
  - a .txt file, one line per row, exactly as the app shows it (the key is the line itself), or
  - a .json file: {"voice": "bf_emma", "speed": 0.95, "raw": false,
                   "lines": {"<key>": "<text>" or ["<text>", "<voice>"]}}
    A line given as [text, voice] is spoken by that voice; the rest use "voice".
    Text between slashes, like /bˈʌ/, is spoken exactly as written in Kokoro's
    phoneme letters (used for letter names and letter sounds).
    The key defaults to the text when "lines" is a list.

voice.json maps each key to "data:audio/mp4;base64,..." (AAC, 24 kHz mono).
With --raw (or "raw": true) it stores bare base64, the form Alphabet Zoo reads.

Voices: af_* American women, am_* American men, bf_* British women, bm_* British men
(for example af_heart, af_bella, am_puck, bf_emma, bm_fable).

Needs: pip install kokoro-onnx soundfile, ffmpeg, and the two model files
(kokoro-v1.0.onnx, voices-v1.0.bin) from the kokoro-onnx GitHub release
"model-files-v1.0". Point KOKORO_DIR at the folder that holds them.
The model files are not kept in this repository (about 350 MB).
"""
import argparse, base64, json, os, re, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

def trim(samples, sr, pad=0.08, thresh=0.01):
    loud = np.where(np.abs(samples) > thresh)[0]
    if len(loud) == 0:
        return samples
    a = max(0, loud[0] - int(pad * sr)); b = min(len(samples), loud[-1] + int(pad * sr))
    return samples[a:b]

def phonemes(k, text, lang):
    """Plain text is turned into phonemes; /.../ parts are kept as written."""
    out = []
    for i, part in enumerate(re.split(r"/([^/]*)/", text)):
        if i % 2:
            out.append(part)
        elif part.strip():
            lead = " " if part[:1] == " " else ""
            trail = " " if part[-1:] == " " else ""
            out.append(lead + k.tokenizer.phonemize(part.strip(), lang) + trail)
        else:
            out.append(part)
    return re.sub(r"\s+", " ", "".join(out)).strip()

def clip(k, text, voice, speed, raw):
    lang = "en-us" if voice[0] == "a" else "en-gb"
    samples, sr = k.create(phonemes(k, text, lang), voice=voice, speed=speed, lang=lang, is_phonemes=True)
    samples = trim(samples, sr)
    with tempfile.TemporaryDirectory() as d:
        wav, m4a = os.path.join(d, "a.wav"), os.path.join(d, "a.m4a")
        sf.write(wav, samples, sr)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-ac", "1", "-ar", "24000",
                        "-c:a", "aac", "-b:a", "48k", m4a], check=True)
        b64 = base64.b64encode(open(m4a, "rb").read()).decode()
        return b64 if raw else "data:audio/mp4;base64," + b64

def main():
    p = argparse.ArgumentParser()
    p.add_argument("script"); p.add_argument("out")
    p.add_argument("--voice"); p.add_argument("--speed", type=float); p.add_argument("--raw", action="store_true")
    a = p.parse_args()
    if a.script.endswith(".json"):
        s = json.load(open(a.script, encoding="utf-8"))
        lines = s["lines"] if isinstance(s["lines"], dict) else {t: t for t in s["lines"]}
    else:
        s = {}
        lines = {l.strip(): l.strip() for l in open(a.script, encoding="utf-8") if l.strip()}
    voice = a.voice or s.get("voice", "af_bella")
    speed = a.speed or s.get("speed", 0.95)
    raw = a.raw or s.get("raw", False)
    d = os.environ.get("KOKORO_DIR", ".")
    k = Kokoro(os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin"))
    out, used = {}, {}
    for key, v in lines.items():
        text, who = (v[0], v[1]) if isinstance(v, list) else (v, voice)
        out[key] = clip(k, text, who, speed, raw)
        used[who] = used.get(who, 0) + 1
    json.dump(out, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"{len(out)} clips -> {a.out}; voices: " + ", ".join(f"{v} {n}" for v, n in used.items()))

if __name__ == "__main__":
    main()
