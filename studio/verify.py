"""Decode the published clips and verify the wordmark and the matching stills."""

import argparse
import concurrent.futures
import hashlib
import json
import subprocess
from pathlib import Path

from make import DATA, HERE, ROOT, parse

FF = [
    "ffmpeg",
    "-v",
    "error",
    "-xerror",
    "-nostdin",
    "-filter_threads",
    "1",
    "-threads",
    "2",
]
SHOT = json.loads((HERE / "shots.json").read_text())
CROP = "crop=146:24:1096:30,format=gray"


def need(condition, message):
    if not condition:
        raise ValueError(message)


def is_film(index):
    return SHOT[str(index)]["reel"].startswith("films/")


def wordmark():
    js = """
    const {begin,createCanvas,loadImage}=require('./ink')
    const {brand}=require('./brand')
    loadImage('../assets/achooachoo.svg').then(logo=>{
      let v=createCanvas(1280,720)
      begin(v)
      brand(logo)
      process.stdout.write(v.data())
    })
    """
    rgba = subprocess.check_output(["node", "-e", js], cwd=HERE)
    return subprocess.check_output(
        FF
        + [
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgba",
            "-s",
            "1280x720",
            "-i",
            "pipe:0",
            "-vf",
            CROP,
            "-f",
            "rawvideo",
            "-",
        ],
        input=rgba,
    )


def info(path):
    return json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path)]
        )
    )["streams"]


def audio_hash(path):
    return (
        subprocess.check_output(
            FF
            + [
                "-i",
                str(path),
                "-map",
                "0:a:0",
                "-c:a",
                "copy",
                "-f",
                "hash",
                "-hash",
                "sha256",
                "-",
            ]
        )
        .decode()
        .strip()
    )


def matching_poster(movie, poster, frame):
    # Reproduce the JPEG using the same colour conversion and scale as the renderer.
    jpg = subprocess.check_output(
        FF
        + [
            "-i",
            str(movie),
            "-an",
            "-frames:v",
            "1",
            "-vf",
            f"select=eq(n\\,{frame}),scale=800:450:flags=lanczos",
            "-q:v",
            "2",
            "-c:v",
            "mjpeg",
            "-f",
            "image2pipe",
            "-",
        ]
    )
    if poster.read_bytes() == jpg:
        return 0.0

    # Different FFmpeg versions can produce slightly different JPEG streams.
    def decode(data):
        return subprocess.check_output(
            FF
            + [
                "-i",
                "pipe:0",
                "-vf",
                "scale=160:90:flags=area,format=gray",
                "-f",
                "rawvideo",
                "-",
            ],
            input=data,
        )

    a, b = decode(poster.read_bytes()), decode(jpg)
    need(len(a) == len(b) == 14400, "Cannot decode poster")
    return sum(abs(x - y) for x, y in zip(a, b)) / len(a)


def check(index, media, original, template):
    num = f"{index:03d}"
    path = media / (num + ".mp4")
    spec = DATA[num]
    streams = info(path)
    v = streams[0]
    need(
        (v["codec_name"], v["width"], v["height"], v["pix_fmt"], v["avg_frame_rate"])
        == ("h264", 1280, 720, "yuv420p", "24/1"),
        num + " format",
    )
    need(int(v["nb_frames"]) == spec["frames"], num + " frame count")
    need(len(streams) == 1 + int(spec["sound"]), num + " soundtrack")
    h = None
    if spec["sound"]:
        need(streams[1]["codec_name"] == "aac", num + " audio codec")
        h = audio_hash(path)
        if original and not is_film(index):
            need(h == audio_hash(original / path.name), num + " audio packets")
    payload = path.read_bytes()
    need(
        0 < payload.find(b"moov") < payload.find(b"mdat"), num + " progressive playback"
    )
    digest = hashlib.sha256(payload).hexdigest()
    need(digest != spec["sha256"], num + " stale clip")
    data = subprocess.check_output(
        FF
        + [
            "-i",
            str(path),
            "-an",
            "-vf",
            CROP,
            "-fps_mode",
            "passthrough",
            "-f",
            "rawvideo",
            "-",
        ]
    )
    size = len(template)
    need(len(data) == size * spec["frames"], num + " short decode")
    # For each frame compare the light panel and the dark letters separately.
    dark = [i for i, p in enumerate(template) if p < 85]
    light = [i for i, p in enumerate(template) if p > 220]
    need(len(dark) > 230 and len(light) > 1500, "Empty wordmark template")
    worst = 0
    for j in range(0, len(data), size):
        low = sum(data[j + i] for i in dark) / len(dark)
        high = sum(data[j + i] for i in light) / len(light)
        error = sum(abs(a - b) for a, b in zip(data[j : j + size], template)) / size
        need(
            high - low > 124 and error < 23,
            f"{num} wordmark at frame {j // size} ({low:.2f}, {high:.2f}, {error:.2f})",
        )
        worst = max(worst, error)
    p = media / "posters" / (num + ".jpg")
    jpg = info(p)[0]
    need((jpg["width"], jpg["height"]) == (800, 450), num + " poster dimensions")
    target = round(SHOT[str(index)]["hero"] * (spec["frames"] - 1))
    difference = matching_poster(path, p, target)
    need(difference < 2, num + " poster does not match selected frame")
    return dict(
        id=num,
        frames=spec["frames"],
        sha256=digest,
        audio=h,
        logo_error=round(worst, 3),
        poster_error=round(difference, 3),
    )


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("selection", nargs="?", default="1-200")
    ap.add_argument("--media", type=Path, default=ROOT / "media")
    ap.add_argument(
        "--compare",
        type=Path,
        help="Check AAC packets against the original media directory.",
    )
    ap.add_argument("--report", type=Path)
    ap.add_argument("--jobs", type=int, default=3, choices=range(1, 9))
    args = ap.parse_args()
    ids = parse(args.selection)
    if args.media.resolve() != ROOT / "media":
        # make.py does not draw the films in studio/films.
        ids = [i for i in ids if not is_film(i)]
        need(ids, "Only films selected")
    template = wordmark()
    with concurrent.futures.ThreadPoolExecutor(args.jobs) as pool:
        results = list(
            pool.map(lambda i: check(i, args.media, args.compare, template), ids)
        )
    need(len(set(r["sha256"] for r in results)) == len(ids), "Identical videos")
    if args.report:
        args.report.write_text(json.dumps(results, indent=2) + "\n")
    print(
        f"Verified {len(ids)} clips, {sum(r['frames'] for r in results)} frames, {sum(bool(r['audio']) for r in results)} audio tracks and {len(ids)} posters."
    )
    print(
        f"Maximum mean luma error on the wordmark: {max(r['logo_error'] for r in results)} / 255"
    )


if __name__ == "__main__":
    main()
