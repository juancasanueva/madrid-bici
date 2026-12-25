"""Cuts the sound of the city out of open recordings: loops without a seam, and single sounds in one file.

The recordings, with their licences and the people who made them, are listed below and credited in credits.html.
They are fetched into data/raw/sound where they are missing: from the "radio aporee" sound map at the Internet Archive,
and from FSD50K (Fonseca et al., Universitat Pompeu Fabra), a set of recordings published for reuse.
Needs ffmpeg with libmp3lame.
uv run --with numpy python tools/assets/sound.py
"""
import json
import subprocess
import urllib.request
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
RAW, OUT = ROOT / "data/raw/sound", ROOT / "public/sound"
RATE = 44100
APOREE = "https://archive.org/download/"
FSD = "https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/dev/"

SOURCES = {
    # What Madrid sounds like.
    "walk": APOREE + "aporee_26357_30447/mayor.mp3",  # maciej janasik: Calle Cuchilleros to the Plaza Mayor. Public domain mark
    "bar": APOREE + "aporee_70853_82613/260111132712Bar2.mp3",  # Sono Mayrit: Domingo de Vermú. CC BY 3.0
    "m40": APOREE + "aporee_70630_82368/{}",  # Sono Mayrit: M40. Public domain mark
    "sol": APOREE + "aporee_70851_82611/260111131647FuentesSol.mp3",  # Sono Mayrit: the fountains that once stood in the Puerta del Sol, now in Vallecas. CC BY 3.0
    "mass": APOREE + "aporee_70850_82610/260111122846CampanadasVillaHum.mp3",  # Sono Mayrit: Campanadas de Misa. CC BY 3.0
    "ambulance": FSD + "89682.wav",  # dobroide: Calle de Alcalá, Madrid. CC BY 3.0
    # Single things, wherever they were recorded.
    "sparrows": FSD + "30338.wav",  # ERH. CC BY 3.0
    "blackbird": FSD + "397061.wav",  # waxsocks. CC0
    "bus": FSD + "54909.wav",  # qubodup. CC0
    "doors": FSD + "379373.wav",  # 13FPanska_Sychra. CC0
    "air": FSD + "361113.wav",  # Borys_Kozielski: Solaris Urbino 12. CC0
    "pass": FSD + "241724.wav",  # addiofbaddi. CC0
    "motor": FSD + "370323.wav",  # DomainHunter. CC BY 3.0
    "horn": FSD + "371833.wav",  # Iamgiorgio. CC0
    "honk": FSD + "66585.wav",  # zerolagtime. CC0
    "bell": FSD + "434818.wav",  # dersuperanton. CC BY 3.0
    "hub": FSD + "218298.wav",  # SpliceSound. CC0
    "bottles": FSD + "197383.wav",  # dheming. CC BY 3.0
    "coffee": FSD + "181716.wav",  # keweldog. CC0
    "cup1": FSD + "60467.wav", "cup2": FSD + "60470.wav", "cup3": FSD + "60472.wav",  # thumpmonk. CC0
    "stone1": FSD + "422756.wav", "stone2": FSD + "422762.wav",  # KieranKeegan. CC0
    "heels": FSD + "345685.wav",  # Provan9. CC0
}

# name: seconds, channels, the passages that lie over each other as (source, from), the lowest tone kept.
# Two passages of the same place make the voices denser, and nobody can be followed.
LOOPS = {
    "people": (28, 2, [("walk", 32), ("walk", 175)], 110),
    "terrace": (28, 2, [("bar", 12), ("bar", 145)], 110),
    "traffic": (16, 2, [("m40", 22)], 45),
    "sparrows": (18, 2, [("sparrows", 0.5)], 700),
}
# These lie in the file of the single sounds, since they are heard from one place.
PLACED = {
    "fountain": (10, 1, [("sol", 27)], 160),
    "bus": (8, 1, [("bus", 1)], 45),
    "motor": (2.6, 1, [("motor", 5.2)], 50),
}
# name: (source, from, to) or (source, from, to, lowest tone kept); several under one name are told apart by chance.
SINGLE = {
    "bell": [("bell", 0.21, 2.2, 500)],
    "glass": [("bottles", 3.15, 3.75), ("bottles", 7.65, 8.4), ("bottles", 10.3, 11.1), ("bottles", 14.1, 14.7), ("bottles", 17.0, 17.6), ("bottles", 20.8, 21.4)],
    "cup": [("cup1", 0, 0.75), ("cup2", 0, 0.5), ("cup3", 0, 0.46), ("coffee", 0.52, 0.95, 400), ("coffee", 1.66, 2.3, 400), ("coffee", 3.58, 5.15, 400), ("coffee", 5.78, 6.75, 400)],
    "open": [("doors", 1.22, 3.5, 90)],
    "close": [("doors", 7.2, 12.5, 90)],
    "air": [("air", 8.5, 11.6, 1800)],
    "horn": [("horn", 0, 1.7, 150), ("honk", 0, 1.1, 150)],
    "stroke": [("mass", 54.2, 58.9, 180)],
    "blackbird": [("blackbird", 3.0, 4.7, 1400), ("blackbird", 7.9, 9.4, 1400), ("blackbird", 11.4, 13.1, 1400), ("blackbird", 15.5, 17.2, 1400)],
    "siren": [("ambulance", 0.4, 12.9, 400)],
    "step": [("stone1", 0, 0.28), ("stone1", 0.42, 0.6), ("stone2", 0, 0.2), ("stone2", 0.3, 0.48), ("heels", 1.24, 1.6, 200), ("heels", 1.82, 2.2, 200), ("heels", 2.41, 2.8, 200), ("heels", 3.57, 3.95, 200)],
    "click": [("hub", 0.53, 0.66, 900), ("hub", 1.87, 2.0, 900), ("hub", 2.36, 2.5, 900), ("hub", 4.2, 4.33, 900)],
}
LEVEL = -23.0  # of the loops, as the mean of the squares
CLOSE = 1.5  # seconds over which the end of a loop turns into its beginning
SPARE = 0.12  # of a loop before and after it, and of silence round a single sound: decoders shift files a little


def fetch(name):
    url = SOURCES[name]
    target = RAW / (name + Path(url).suffix if not url.endswith("{}") else name + ".mp3")
    if not target.exists():
        RAW.mkdir(parents=True, exist_ok=True)
        ask = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "citybuild/0.1"}), timeout=90)
        if url.endswith("{}"):
            item = url.split("/")[-2]
            files = json.load(ask(f"https://archive.org/metadata/{item}"))["files"]
            url = url.format(urllib.request.quote(next(f["name"] for f in files if f["name"].lower().endswith(".mp3"))))
        target.write_bytes(ask(url).read())
    return target


def read(name, channels, start, long):
    """A passage as an array of samples by channels."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", str(long), "-i", str(fetch(name)), "-ac", str(channels), "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, channels).astype(np.float64)
    if len(x) < long * RATE * 0.8:
        raise SystemExit(f"{name}: only {len(x) / RATE:.2f} of {long} s from {start}")
    return x


def above(x, low):
    """Without what is deeper than that: wind, steps on the microphone, the hum of the mains."""
    pad = RATE // 2
    y = np.pad(x, ((pad, pad), (0, 0)))
    f = np.maximum(np.fft.rfftfreq(len(y), 1 / RATE), 1e-3)
    y = np.fft.irfft(np.fft.rfft(y, axis=0) / np.sqrt(1 + (low / f) ** 8)[:, None], len(y), axis=0)
    return y[pad:pad + len(x)]


def db(v):
    return 10 ** (v / 20)


def level(x):
    return np.sqrt((x**2).mean())


def held(x, top=0.86):
    """Peaks bent down softly from there on."""
    over = np.abs(x) > top * 0.7
    k = top * 0.7
    return np.where(over, np.sign(x) * (k + (top - k) * np.tanh((np.abs(x) - k) / (top - k))), x)


def loop(long, channels, parts, low):
    n, m = int(long * RATE), int(CLOSE * RATE) if long > 5 else int(0.35 * RATE)
    out = np.zeros((n, channels))
    for name, start in parts:
        x = above(read(name, channels, start, long + m / RATE + 0.01), low)[: n + m]
        # The two ends know nothing of each other, so their powers are added, not their heights.
        w = np.linspace(0, np.pi / 2, m)[:, None]
        if len(x) < n + m:
            raise SystemExit(f"{name}: too short for a loop of {long} s from {start}")
        x[:m] = x[:m] * np.sin(w) + x[n:] * np.cos(w)
        out += x[:n] / level(x[:n])
    return held(out / level(out) * db(LEVEL))


def coloured(name, long):
    """Noise with the colours of a car at the moment it passes; a loop by its making."""
    x = read(name, 1, 0, 7)[:, 0]
    k = 4096
    w = np.hanning(k)
    power = np.array([level(x[i:i + RATE // 4]) for i in range(0, len(x) - RATE // 4, RATE // 20)])
    top = int(power.argmax()) * RATE // 20
    part = x[max(top - RATE // 3, 0): top + RATE // 2]
    colour = np.sqrt(np.mean([np.abs(np.fft.rfft(part[i:i + k] * w)) ** 2 for i in range(0, len(part) - k, k // 4)], axis=0))
    n = int(long * RATE)
    f = np.fft.rfftfreq(n, 1 / RATE)
    size = np.interp(f, np.fft.rfftfreq(k, 1 / RATE), colour) * (f > 60)
    y = np.fft.irfft(size * np.exp(2j * np.pi * np.random.default_rng(7).random(len(f))), n)[:, None]
    return held(y / level(y) * db(LEVEL))


def clean(x):
    """Without the noise that is always there: each tone has to rise above what it is in the calm moments."""
    k, hop = 1024, 256
    w = np.hanning(k + 1)[:k]
    y = np.pad(x[:, 0], (k, k + hop))
    spots = range(0, len(y) - k, hop)
    parts = np.array([np.fft.rfft(y[i:i + k] * w) for i in spots])
    size = np.abs(parts)
    calm = np.percentile(size, 15, axis=0)
    keep = np.clip(1 - 2.6 * calm / np.maximum(size, 1e-9), 0.06, 1)
    # Neighbours decide together, or single tones would twinkle.
    keep = (np.roll(keep, 1, 0) + 2 * keep + np.roll(keep, -1, 0)) / 4
    out = np.zeros(len(y))
    for i, part in zip(spots, np.fft.irfft(parts * keep, k)):
        out[i:i + k] += part * w
    return out[k:k + len(x), None] / 1.5


STRUCK = {"bell", "glass", "cup", "stroke", "step", "click", "horn"}


def single(name, start, stop, low=120, struck=False):
    x = clean(above(read(name, 1, start, stop - start), low))
    if struck:
        # It begins when it is hit.
        hit = int(np.argmax(np.abs(x[:, 0]) > np.abs(x).max() * 0.06))
        x = x[max(hit - int(0.004 * RATE), 0):]
    n, a, b = len(x), int((0.002 if struck else 0.05) * RATE), int(min(0.5, (stop - start) * 0.3) * RATE)
    x[:a] *= np.linspace(0, 1, a)[:, None]
    x[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b))[:, None] ** 2
    # As loud as each other for the ear, which hears about a twentieth of a second at once, unless a peak forbids it.
    k = RATE // 20
    loud = max(level(x[i:i + k]) for i in range(0, max(n - k, 1), k // 2))
    return x * min(db(-14) / loud, 0.89 / np.abs(x).max())


def write(name, x, rate):
    OUT.mkdir(parents=True, exist_ok=True)
    run = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", str(x.shape[1]), "-i", "-", "-map_metadata", "-1", "-codec:a", "libmp3lame", "-b:a", rate, str(OUT / f"{name}.mp3")]
    subprocess.run(run, input=x.astype(np.float32).tobytes(), check=True)
    print(f"{name:10s} {len(x) / RATE:6.1f} s  {(OUT / f'{name}.mp3').stat().st_size / 1000:6.0f} kB  {20 * np.log10(level(x)):6.1f} dB  peak {np.abs(x).max():.2f}")


def main():
    s = int(SPARE * RATE)
    ring = lambda x: np.concatenate([x[-s:], x, x[:s]])
    for name, how in LOOPS.items():
        write(name, ring(loop(*how)), "112k")
    # All that is heard from one place, in one file: where each begins and ends, in seconds.
    table, rows, at = {"beds": {n: [SPARE, round(SPARE + h[0], 4)] for n, h in LOOPS.items()}, "loops": {}, "single": {}}, [], 0
    placed = {n: loop(*h) for n, h in PLACED.items()} | {"roll": coloured("pass", 4)}
    for name, x in placed.items():
        table["loops"][name] = [round(at / RATE + SPARE, 4), round((at + s + len(x)) / RATE, 4)]
        rows += [ring(x), np.zeros((s, 1))]
        at += len(x) + 3 * s
    for name, cuts in SINGLE.items():
        table["single"][name] = []
        for cut in cuts:
            x = single(*cut, struck=name in STRUCK)
            table["single"][name].append([round(at / RATE, 4), round((at + len(x)) / RATE, 4)])
            rows += [x, np.zeros((s, 1))]
            at += len(x) + s
    write("things", np.concatenate(rows), "80k")
    (OUT / "sound.json").write_text(json.dumps(table) + "\n")


main()
