"""Swap finished films into the atlas: source, clip, poster, data and both Markdown editions."""

import argparse
import json
import os
import re
import shutil
import subprocess as sp
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from catalog import FIELDS, HERE, INPUTS, ROOT, SHOTS, command, need

FFMPEG = os.environ.get("FFMPEG", "ffmpeg")
FFPROBE = os.environ.get("FFPROBE", "ffprobe")
FF = [FFMPEG, "-y", "-hide_banner", "-loglevel", "error"]
MEDIA = ROOT / "media"
LIMIT = 8_000_000
TEXT = ("scene", "actual", "intent", "code", "timing", "fix", "check")
# Folders of a film that never ship: renders, hero studies, concepts and old versions.
PRIVATE = {"out", "主角", "概念", "版本", "__pycache__"}
# A drive letter or a home directory in a public file.
LOCAL = re.compile(r"(?<![A-Za-z])[A-Z]:[\\/]|/(?:Users|home)/")


def read(path):
    return path.read_text(encoding="utf8")


def dump(path, data):
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")


def sources(folder):
    """film.js and every file of its folder that it names, directly or through another file."""
    files = [
        p
        for p in sorted(folder.rglob("*"))
        if p.is_file() and not PRIVATE & set(p.relative_to(folder).parts)
    ]
    found = [folder / "film.js"]
    for source in found:
        try:
            text = read(source)
        except UnicodeDecodeError:
            continue
        local = [n for n, row in enumerate(text.splitlines(), 1) if LOCAL.search(row)]
        need(not local, f"{source.name} names a local path on lines {local}")
        for p in files:
            name = p.relative_to(folder).as_posix()
            if p not in found and (
                name in text or (p.parent == source.parent and p.name in text)
            ):
                found.append(p)
    left = [p.relative_to(folder).as_posix() for p in files if p not in found]
    return found, [name for name in left if name not in ("条目.json", "方案.md")]


def probe(movie):
    streams = json.loads(
        sp.check_output(
            [FFPROBE, "-v", "error", "-show_streams", "-of", "json", str(movie)]
        )
    )["streams"]
    v, audio = streams[0], streams[1:]
    need(
        (v["width"], v["height"], v["avg_frame_rate"]) == (1920, 1080, "24/1"),
        "The film must be 1920 × 1080 at 24 fps",
    )
    need(len(audio) < 2 and all(a["codec_name"] == "aac" for a in audio), "Audio")
    return int(v["nb_frames"]), bool(audio)


def encode(movie, out, key):
    # The mark goes on in RGB, as in take.js, so both kinds of clip share its colors.
    graph = (
        "[0:v]scale=1280:720:flags=lanczos:in_color_matrix=bt709,format=gbrp[v];"
        "[v][1:v]overlay=format=gbrp,"
        "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[out]"
    )
    for crf in range(22, 40, 2):
        sp.run(
            FF
            + ["-i", str(movie), "-i", str(HERE / "wordmark.png")]
            + ["-filter_complex", graph, "-map", "[out]", "-map", "0:a:0?"]
            + ["-c:a", "copy", "-c:v", "libx264", "-preset", "slow", "-crf", str(crf)]
            + ["-colorspace", "bt709", "-color_primaries", "bt709"]
            + ["-color_trc", "bt709", "-g", "48", "-movflags", "+faststart"]
            + ["-map_metadata", "-1", "-metadata", "title=Motion Atlas " + key]
            + ["-metadata", "artist=achooachoo", str(out)],
            check=True,
        )
        if out.stat().st_size <= LIMIT:
            return


def still(movie, out, frame):
    # verify.py repeats this conversion to compare the poster with the clip.
    sp.run(
        FF
        + ["-i", str(movie), "-vf"]
        + [f"select=eq(n\\,{frame}),scale=800:450:flags=lanczos"]
        + ["-an", "-frames:v", "1", "-q:v", "2", "-update", "1", str(out)],
        check=True,
    )


def opening(movie, out):
    # The light copy of 062 at the top of the atlas, encoded as in showcase.js.
    sp.run(
        FF
        + ["-i", str(movie), "-an", "-vf", "scale=864:486:flags=lanczos,setsar=1"]
        + ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", "23"]
        + ["-g", "48", "-movflags", "+faststart", str(out)],
        check=True,
    )


def rewrite(text, lang, key, note, frames, sound, run, captions):
    """Return the Markdown edition with the notes and the prompt of one entry replaced."""
    zh = lang == "zh"
    label = {name: terms[0 if zh else 1] for name, terms in FIELDS.items()}
    entry = re.compile(rf"(?ms)^## {key} ([^\n]+)\n(.*?)^~~~text\n(.*?)\n~~~$")
    found = entry.search(text)
    need(found, f"No entry {key} in llms.{lang}.md")
    title, notes = found[1], found[2]

    def line(name):
        return re.compile(rf"(?m)^- \*\*{re.escape(label[name])}\*\*　(.+)$")

    def put(name, value):
        nonlocal notes
        row = f"- **{label[name]}**　{value}"
        if name == "check" and not line(name).search(notes):
            # Some older entries close with the troubleshooting line.
            notes = line("fix").sub(lambda m: m[0] + "\n" + row, notes, count=1)
        else:
            notes = line(name).sub(lambda m: row, notes, count=1)

    for name in TEXT:
        if note.get(name):
            put(name, " ".join(note[name].split()))
    if note.get("method"):
        methods = {value[0]: value for value in line("method").findall(text)}
        put("method", methods[note["method"][0]])
    page = "atlas.html" if zh else "atlas.en.html"
    count = f"{frames} 帧" if zh else f"{frames} frames"
    audio = ("有声" if sound else "静音") if zh else ("audio" if sound else "silent")
    put(
        "media",
        f"1280 × 720 · 24 fps · {count} · {audio} · [MP4](media/{key}.mp4) · [HTML]({page}#entry-{key})",
    )
    put("source", f"[films/{key}/film.js](studio/films/{key}/film.js) · `{run}`")
    if not captions:
        notes = re.sub(r"(?m)^- \*\*English captions\*\*.*\n", "", notes)

    d = {name: line(name).search(notes) for name in TEXT}
    d = {name: m[1] for name, m in d.items() if m}
    review = d.get("check", d["fix"])
    if zh:
        prompt = (
            f"用代码制作「{title}」镜头，画幅 1280 × 720，24 fps，共 {frames} 帧。参考场景：{d['scene']}\n"
            f"实现：{d['code']}\n节奏：{d['timing']}\n验收：{review} 交付可执行代码和渲染后的 MP4。"
        )
    else:
        prompt = (
            f"Create a {frames}-frame shot at 24 fps (1280 × 720) using {title}. Reference scene: {d['scene']}\n"
            f"Implementation: {d['code']}\nTiming: {d['timing']}\nReview: {review} Deliver runnable code and the rendered MP4."
        )
    block = f"## {key} {title}\n{notes}~~~text\n{prompt}\n~~~"
    return text[: found.start()] + block + text[found.end() :]


def replace(key, folder, keep):
    note = json.loads(read(folder / "条目.json"))
    need(note["id"] == key, "条目.json belongs to " + note["id"])
    need(note["zh"].get("method") == note["en"].get("method"), "Methods differ")
    movie = folder / "out" / "成片.mp4"
    need(movie.is_file(), "Not rendered yet")
    files, left = sources(folder)
    for p in files:
        if p.suffix == ".js" and p.stat().st_mtime > movie.stat().st_mtime:
            print(f"{key} check: {p.name} changed after the render")
    frames, sound = probe(movie)
    frame = min(round(note["封面秒"] * 24), frames - 1)
    SHOTS[str(int(key))] = {
        "reel": f"films/{key}/film",
        "hero": round(frame / (frames - 1), 3),
    }
    run = command(key)
    if (folder / "out/mix.wav").is_file():
        # Cues and music are mixed first. The renderer adds a single voice track itself.
        run = run.replace("render", "mix").replace(" --force", "") + " && " + run

    editions = {}
    for lang in ("zh", "en"):
        path = ROOT / f"llms.{lang}.md"
        captions = lang == "en" and keep
        editions[path] = rewrite(
            read(path), lang, key, note[lang], frames, sound, run, captions
        )

    # Encode first. If that fails, the entry stays as it was.
    with tempfile.TemporaryDirectory(dir=MEDIA, prefix=".film-" + key) as tmp:
        clip, poster = Path(tmp) / f"{key}.mp4", Path(tmp) / f"{key}.jpg"
        encode(movie, clip, key)
        still(clip, poster, frame)
        if key == "062":
            opening(clip, Path(tmp) / "feature.mp4")
            (Path(tmp) / "feature.mp4").replace(ROOT / "assets/feature-062.mp4")
        clip.replace(MEDIA / clip.name)
        poster.replace(MEDIA / "posters" / poster.name)

    target = HERE / "films" / key
    if target.exists():
        shutil.rmtree(target)
    for p in files:
        copy = target / p.relative_to(folder)
        copy.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(p, copy)
    if not keep:
        (MEDIA / f"captions/{key}.en.vtt").unlink(missing_ok=True)

    had_sound = INPUTS[key]["sound"]
    # sha256 stays: it identifies the first edition, which other entries still sample.
    INPUTS[key].update(frames=frames, sound=sound)
    dump(HERE / "inputs.json", INPUTS)
    dump(HERE / "shots.json", SHOTS)
    for path, text in editions.items():
        with path.open("w", encoding="utf8", newline="\r\n") as out:
            out.write(text)

    size = (MEDIA / f"{key}.mp4").stat().st_size / 1e6
    names = ", ".join(p.relative_to(folder).as_posix() for p in files)
    code = sum(p.stat().st_size for p in files) / 1e6
    print(f"{key} {frames} frames, {size:.1f} MB, poster {frame}, sound {sound}")
    print(f"{key} source {code:.2f} MB: {names}", flush=True)
    if left:
        print(f"{key} check: not copied: {', '.join(left)}")
    if had_sound and not sound:
        print(f"{key} check: the previous clip had sound")
    for page in sorted((ROOT / "references").glob("*.html")):
        if re.search(rf"media/(posters/)?{key}\.", read(page)):
            print(f"{key} check: {page.name} shows this clip with its own description")


def unused():
    """Drawing files that no remaining entry reaches."""
    names = {p.stem for p in HERE.glob("*.js")}
    queue = [shot["reel"] for shot in SHOTS.values() if shot["reel"] in names]
    queue += ["take", "showcase"]
    for name in queue:
        for other in re.findall(r"require\('\./(\w+)'\)", read(HERE / (name + ".js"))):
            if other in names and other not in queue:
                queue.append(other)
    return sorted(names - set(queue))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("ids", nargs="+", help="Three-digit IDs, such as 001 017")
    ap.add_argument(
        "--from",
        dest="root",
        type=Path,
        required=True,
        help="Directory that holds the groups 第01组 to 第20组",
    )
    ap.add_argument(
        "--keep-captions",
        nargs="*",
        default=[],
        metavar="ID",
        help="IDs whose English subtitles still match the new film",
    )
    args = ap.parse_args()
    failed = []
    for key in args.ids:
        if key not in INPUTS:
            ap.error(f"Unknown ID {key}")
    for key in args.ids:
        folder = args.root / f"第{(int(key) - 1) // 10 + 1:02d}组" / key
        before = SHOTS[str(int(key))]
        try:
            replace(key, folder, key in args.keep_captions)
        except Exception as error:  # One bad delivery must not stop the batch.
            SHOTS[str(int(key))] = before
            failed.append(key)
            print(f"{key} FAILED: {error!r}", flush=True)
    print(f"Replaced {len(args.ids) - len(failed)}, failed {failed or 'none'}.")
    print("Drawing files without a clip:", ", ".join(unused()) or "none")
    print("Next: catalog.py, then verify.py " + ",".join(args.ids))
    sys.exit(bool(failed))


if __name__ == "__main__":
    main()
