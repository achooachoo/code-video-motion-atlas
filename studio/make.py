"""Frame-accurate local render. All temporary frames stay out of the atlas."""

import argparse
import concurrent.futures as futures
import hashlib
import json
import shutil
import subprocess as sp
import sys
import tempfile
import time
from contextlib import nullcontext
from functools import lru_cache
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
BASE = "a8ed29249db3f0fa2946b56bd46809d35f32a9d0"
DATA = json.loads((HERE / "inputs.json").read_text())
# A plate is a clean frame or a detail sampled from the earlier edition.
# name: (clip ID, frame, crop width, crop height, left, top)
PLATES = {
    "potter": (20, 0, 1008, 567, 272, 0),
    "coast": (41, 0, 1104, 621, 90, 96),
    "lake": (1, 0, 1120, 630, 80, 90),
    "bag": (2, 0, 1120, 630, 80, 90),
    "stone": (6, 0, 1056, 594, 94, 126),
    "cape": (167, 118, 1120, 630, 80, 90),
    "alps": (1, 0, 1040, 586, 0, 0),
    "shop": (184, 0, 1120, 630, 80, 0),
    "kiln": (20, 0, 1120, 630, 80, 90),
    "camera": (29, 106, 1104, 621, 88, 99),
    "room": (33, 0, 1016, 572, 264, 98),
    "rail": (71, 0, 1120, 630, 80, 0),
    "moon": (124, 0, 1120, 630, 80, 0),
    "press": (90, 0, 1120, 630, 80, 0),
    "saw": (104, 0, 1120, 630, 80, 0),
    "whale": (75, 75, 1280, 636, 0, 84),
    "mic": (17, 1, 1120, 565, 80, 9),
    "port": (152, 0, 1120, 630, 80, 90),
    "storm": (158, 0, 1120, 630, 80, 0),
    "rocket": (132, 0, 1120, 630, 80, 90),
    "bird": (142, 0, 1280, 720, 0, 0),
    "sign": (133, 0, 1120, 630, 80, 0),
    "negative": (136, 0, 890, 575, 180, 70),
    "concert": (151, 138, 1120, 630, 80, 0),
    "quad": (44, 115, 1280, 720, 0, 0),
    "valley": (162, 0, 1120, 630, 80, 90),
    "vine": (190, 0, 1120, 630, 80, 90),
    "village": (131, 118, 1120, 630, 80, 90),
    "alley": (166, 119, 1120, 630, 80, 0),
    "falls": (153, 0, 602, 614, 22, 52),
    "museum": (140, 0, 1178, 720, 0, 0),
    "trail": (143, 0, 298, 94, 584, 364),
    "tower": (144, 119, 1120, 630, 80, 90),
    "switch": (139, 0, 1280, 624, 0, 0),
}


def parse(s):
    ids = []
    for part in s.split(","):
        ends = list(map(int, part.split("-")))
        if len(ends) > 2 or not 1 <= ends[0] <= ends[-1] <= 200:
            raise ValueError("Invalid range " + part)
        ids.extend(range(ends[0], ends[-1] + 1))
    return list(dict.fromkeys(ids))


def cmd(*args, **kw):
    return sp.run(args, check=True, **kw)


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("selection", nargs="?", default="1-200")
    ap.add_argument("--output", type=Path)
    ap.add_argument(
        "--inputs",
        action="store_true",
        help="List the required original clips without rendering.",
    )
    ap.add_argument(
        "--source", type=Path, help="Original media directory for a shallow clone"
    )
    ap.add_argument("--jobs", type=int, default=2, choices=range(1, 9))
    ap.add_argument(
        "--proof",
        action="store_true",
        help="Only the seven storyboard frames per effect",
    )
    ap.add_argument(
        "--cache",
        type=Path,
        help="Optional scratch directory with reusable input plates",
    )
    ap.add_argument(
        "--replace",
        action="store_true",
        help="Replace existing renders only on success",
    )
    ap.add_argument("--crf", type=int, default=None, choices=range(10, 30))
    args = ap.parse_args()
    try:
        ids = parse(args.selection)
    except ValueError:
        ap.error("Expected IDs or ranges within 1–200, such as 3,17,89-92")
    cfg = json.loads((HERE / "shots.json").read_text())
    for i in ids[:]:
        if cfg[str(i)]["reel"].startswith("films/"):
            ids.remove(i)
            print(
                f"{i:03d} is a film for guide/kit. Its entry in llms.en.md has the command.",
                file=sys.stderr,
            )
    if not ids:
        return
    files = {name for i in ids for name in cfg[str(i)].get("plates", [])}
    needed = {i for i in ids if cfg[str(i)].get("track") or DATA[f"{i:03d}"]["sound"]}
    needed.update(PLATES[name][0] for name in files)
    if args.inputs:
        for i in sorted(needed):
            print(f"{i:03d}.mp4")
        return
    if args.output is None:
        ap.error("Choose an output directory with --output")
    if not args.source and (ROOT / "original/media").is_dir():
        args.source = ROOT / "original/media"
    root = args.output.resolve()
    if args.source and args.source.resolve() == root:
        ap.error("Choose a different directory for renders and original clips.")
    if args.cache and args.cache.resolve() == root:
        ap.error("Use a separate directory for the cache.")
    for dep in ["node", "ffmpeg", "ffprobe"]:
        if shutil.which(dep) is None:
            ap.error(f"Missing {dep}. See studio/README.md.")
    results = output_paths(root, ids, args.proof)
    for p in results:
        if p.exists() and (not args.replace or not p.is_file()):
            ap.error(f"{p} already exists. Choose a new directory or use --replace.")
    for p in {file.parent for file in results}:
        p.mkdir(parents=True, exist_ok=True)
    scratch = (
        nullcontext(args.cache.resolve() / ("atlas-" + BASE[:10]))
        if args.cache
        else tempfile.TemporaryDirectory(prefix="atlas-")
    )
    with scratch as cache:
        cs = Path(cache)
        cs.mkdir(exist_ok=True, parents=True)
        render(args, ids, cfg, root, cs, files)


def output_paths(root, ids, proof):
    files = []
    for i in ids:
        n = f"{i:03d}"
        if proof:
            files.extend([root / (n + ".jpg"), root / (n + "-hero.jpg")])
        else:
            files.extend([root / (n + ".mp4"), root / "posters" / (n + ".jpg")])
    return files


def render(args, ids, cfg, root, cs, files):
    @lru_cache(None)
    def original(i):
        num = f"{i:03d}"
        p = cs / (num + ".mp4")
        if args.source:
            p = args.source.resolve() / p.name
        elif not p.is_file():
            try:
                with tempfile.TemporaryDirectory(dir=cs) as tmp:
                    clip = Path(tmp) / p.name
                    with clip.open("wb") as out:
                        cmd(
                            "git",
                            "-C",
                            str(ROOT),
                            "show",
                            f"{BASE}:media/{num}.mp4",
                            stdout=out,
                        )
                    clip.replace(p)
            except (FileNotFoundError, sp.CalledProcessError) as error:
                raise SystemExit(
                    f"Cannot retrieve {num}.mp4 from {BASE}. Use --source with the original media directory. See studio/README.md."
                ) from error
        if not p.is_file() or digest(p) != DATA[num]["sha256"]:
            raise ValueError(
                "Unexpected original for "
                + num
                + " – supply --source with the original media directory."
            )
        return p

    ff = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-threads", "2"]
    for k in ids:
        rec = cfg[str(k)]
        if rec.get("track") or DATA[f"{k:03d}"]["sound"]:
            original(k)

    def prepare(name):
        k, f, w, h, x, y = PLATES[name]
        p = cs / (name + ".png")
        key = hashlib.sha256(
            str((PLATES[name], DATA[f"{k:03d}"]["sha256"])).encode()
        ).hexdigest()
        if (
            p.is_file()
            and (cs / (name + ".key")).is_file()
            and (cs / (name + ".key")).read_text() == key + digest(p)
        ):
            return
        cmd(
            *ff,
            "-i",
            str(original(k)),
            "-vf",
            f"select=eq(n\\,{f}),crop={w}:{h}:{x}:{y}",
            "-an",
            "-frames:v",
            "1",
            "-update",
            "1",
            str(p),
        )
        (cs / (name + ".key")).write_text(key + digest(p))

    for name in sorted(files):
        prepare(name)
    start = time.monotonic()

    def one(k):
        num = f"{k:03d}"
        entry = DATA[num]
        movie = root / (num + ".mp4")
        rec = cfg[str(k)]
        src = str(original(k)) if rec.get("track") or entry["sound"] else ""
        argsjs = [
            "node",
            str(HERE / "take.js"),
            num,
            str(cs),
            src,
            str(root) if args.proof else "",
        ]
        if args.proof:
            with tempfile.TemporaryDirectory(
                dir=root, prefix=".proof-" + num
            ) as folder:
                cmd(*argsjs[:-1], folder)
                for final in output_paths(root, [k], True):
                    (Path(folder) / final.name).replace(final)
        else:
            with tempfile.TemporaryDirectory(dir=root, prefix=".atlas-" + num) as tmp:
                out = Path(tmp) / movie.name
                opts = ff + [
                    "-f",
                    "rawvideo",
                    "-video_size",
                    "1280x720",
                    "-pixel_format",
                    "rgba",
                    "-framerate",
                    "24",
                    "-i",
                    "pipe:0",
                ]
                if entry["sound"]:
                    opts += ["-i", src, "-map", "0:v", "-map", "1:a:0", "-c:a", "copy"]
                opts += [
                    "-vf",
                    "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
                    "-colorspace",
                    "bt709",
                    "-color_primaries",
                    "bt709",
                    "-color_trc",
                    "bt709",
                    "-c:v",
                    "libx264",
                    "-threads",
                    "2",
                    "-preset",
                    "fast",
                    "-crf",
                    str(args.crf if args.crf is not None else rec.get("crf", 17)),
                    "-g",
                    "48",
                    "-movflags",
                    "+faststart",
                    "-metadata",
                    "title=Motion Atlas " + num,
                    "-metadata",
                    "artist=achooachoo",
                    str(out),
                ]
                p = sp.Popen(argsjs, stdout=sp.PIPE)
                try:
                    cmd(*opts, stdin=p.stdout)
                    if p.wait():
                        raise RuntimeError("failed to draw " + num)
                finally:
                    if p.poll() is None:
                        p.kill()
                        p.wait()
                    p.stdout.close()
                streams = json.loads(
                    sp.check_output(
                        [
                            "ffprobe",
                            "-v",
                            "error",
                            "-show_streams",
                            "-of",
                            "json",
                            str(out),
                        ]
                    )
                )["streams"]
                v = streams[0]
                if not (
                    v["codec_name"] == "h264"
                    and v["width"] == 1280
                    and v["height"] == 720
                    and v["avg_frame_rate"] == "24/1"
                    and int(v["nb_frames"]) == entry["frames"]
                    and len(streams) == 1 + int(entry["sound"])
                    and (not entry["sound"] or streams[1]["codec_name"] == "aac")
                ):
                    raise ValueError("Invalid render " + num)
                frame = round(rec["hero"] * (entry["frames"] - 1))
                poster = Path(tmp) / (num + ".jpg")
                cmd(
                    *ff,
                    "-i",
                    str(out),
                    "-vf",
                    f"select=eq(n\\,{frame}),scale=800:450:flags=lanczos",
                    "-an",
                    "-frames:v",
                    "1",
                    "-q:v",
                    "2",
                    "-update",
                    "1",
                    str(poster),
                )
                poster.replace(root / "posters" / poster.name)
                out.replace(movie)
        print(num, round(time.monotonic() - start, 2), flush=True)

    with futures.ThreadPoolExecutor(args.jobs) as pool:
        list(pool.map(one, ids))


if __name__ == "__main__":
    main()
