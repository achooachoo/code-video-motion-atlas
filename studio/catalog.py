"""Compile the bilingual Markdown entries to standalone pages with stable anchors."""

import argparse
import json
import re
from collections import defaultdict
from html import escape as esc
from pathlib import Path
from string import Template
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SITE = HERE / "site"
FEATURES = (62, 34, 187, 192, 175, 197)
PICKS = (
    *FEATURES,
    3,
    6,
    11,
    18,
    26,
    32,
    51,
    64,
    73,
    87,
    105,
    115,
    127,
    147,
    159,
    181,
    195,
    200,
)
SHOTS = json.loads((HERE / "shots.json").read_text(encoding="utf8"))
INPUTS = json.loads((HERE / "inputs.json").read_text(encoding="utf8"))
CAPTIONS = {p.name for p in (ROOT / "media/captions").glob("*.en.vtt")}


FIELDS = {
    "family": ("动效家族", "Family"),
    "type": ("特效类型", "Effect type"),
    "effects": ("观看效果", "Perceptual effect"),
    "uses": ("使用场景", "Use cases"),
    "method": ("取帧方式", "Frame method"),
    "media": ("媒体", "Media"),
    "actual": ("本片实现", "In this clip"),
    "source": ("源码", "Source"),
    "scene": ("成片场景", "Reference scene"),
    "purpose": ("特点与用途", "Uses or shot design"),
    "intent": ("观感目标", "Visual intent"),
    "code": ("代码做法", "Implementation"),
    "timing": ("动作节奏与参数", "Timing and parameters"),
    "fix": ("失效排查", "Troubleshooting"),
    "check": ("回看验收", "Playback check"),
}


def need(ok, msg):
    if not ok:
        raise ValueError(msg)


def icon(name):
    return (
        f'<svg class="icon svg-{name}" aria-hidden="true"><use href="#i-{name}"/></svg>'
    )


def link(label, url):
    need(urlparse(url).scheme in ("", "https", "http"), "Unexpected link scheme")
    return f'<a href="{esc(url)}">{esc(label)}</a>'


def extras(text):
    # The research notes contain short paragraphs and Markdown links.
    links = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")
    paragraphs = []
    for line in text.strip().splitlines():
        if not line or line.startswith(("- **", "**")):
            continue
        pos = 0
        word = []
        for m in links.finditer(line):
            word.extend((esc(line[pos : m.start()]), link(*m.groups())))
            pos = m.end()
        word.append(esc(line[pos:]))
        paragraphs.append("<p>" + "".join(word) + "</p>")
    return "".join(paragraphs)


def captions():
    def seconds(stamp):
        h, m, s = stamp.split(":")
        return int(h) * 3600 + int(m) * 60 + float(s)

    out = {}
    for source in sorted((ROOT / "media/captions").glob("*.en.vtt")):
        key = source.name.split(".")[0]
        cues = []
        for block in source.read_text(encoding="utf-8-sig").strip().split("\n\n")[1:]:
            timing, *words = block.splitlines()
            start, end = map(seconds, timing.split(" --> "))
            need(
                words and 0 <= start < end <= INPUTS[key]["frames"] / 24 + 0.02, source
            )
            cues.append((start, end, "\n".join(words)))
        need(INPUTS[key]["sound"] and cues, source)
        out[key] = cues
    return json.dumps(out, ensure_ascii=False).replace("<", r"\u003c")


def command(key):
    # Films in studio/films run in guide/kit. make.py draws the other entries.
    if SHOTS[str(int(key))]["reel"].startswith("films/"):
        return f"node guide/kit/kit.mjs render studio/films/{key} --force"
    return f"python3 studio/make.py {key} --output out"


class Edition:
    def __init__(self, lang):
        self.lang = lang
        self.file = ROOT / self.tr("atlas.html", "atlas.en.html")
        self.tax = json.loads(self.partial("taxonomy", "json"))
        source = (ROOT / f"llms.{lang}.md").read_text(encoding="utf8")
        self.clips = {}
        self.groups = defaultdict(list)
        by_id = re.split(r"(?m)^## (\d{3}) ", source)
        need(len(by_id) == 401, "Expected 200 headings")
        for key, block in zip(by_id[1::2], by_id[2::2]):
            title, body = block.split("\n", 1)
            notes, prompt = body.split("~~~text\n", 1)
            bits = dict(re.findall(r"(?m)^- \*\*(.+?)\*\*　(.+)$", notes))
            labels = {self.tr(*terms): name for name, terms in FIELDS.items()}
            d = {
                labels[label]: value for label, value in bits.items() if label in labels
            }
            missing = set(FIELDS) - {"check"} - set(d)
            need(not missing, f"{key} missing fields {sorted(missing)}")
            need(
                set(bits) <= set(labels) | {"English captions"},
                f"{key} unknown fields {set(bits) - set(labels)}",
            )
            d.update(
                id=key,
                title=title,
                prompt=prompt.split("\n~~~", 1)[0].strip(),
                extra=extras(notes),
            )
            d["group"] = self.tax["family"][d["family"]]
            d["tags"] = self.tags(d)
            d["module"] = SHOTS[str(int(key))]["reel"] + ".js"
            need(key not in self.clips and key in INPUTS, key)
            need(
                f"media/{key}.mp4" in d["media"]
                and f"{self.file.name}#entry-{key}" in d["media"],
                key + " media",
            )
            need(
                f"studio/{d['module']}" in d["source"]
                and (HERE / d["module"]).is_file(),
                key + " module",
            )
            need(command(key) in d["source"], key + " command")
            need(
                ("English captions" in bits)
                == (lang == "en" and f"{key}.en.vtt" in CAPTIONS),
                key + " captions",
            )
            need(d["scene"] in d["prompt"], key + " stale prompt")
            need(str(INPUTS[key]["frames"]) in d["media"], key + " frame count")
            self.clips[key] = d
            self.groups[d["group"]].append(d)
        need(set(self.clips) == set(INPUTS), "Missing entry")
        need(len(self.groups) == len(self.tax["families"]) == 22, "Missing family")

    def tr(self, a, b):
        return a if self.lang == "zh" else b

    def partial(self, name, suffix="html"):
        return (
            (SITE / f"{name}.{self.lang}.{suffix}").read_text(encoding="utf8").rstrip()
        )

    def tags(self, d):
        def lookup(name, field):
            return " ".join(self.tax[name][x] for x in d[field].split(" / "))

        return {
            "type": lookup("fx-type", "type"),
            "effects": lookup("effect", "effects"),
            "scenes": lookup("usage", "uses"),
            "method": d["method"][0],
        }

    def description(self, d):
        tr = self.tr
        key = d["id"]
        module = d["module"]
        command = re.search(r"`(.+)`", d["source"])[1]

        def pair(name, term):
            return f"<dt>{term}</dt><dd>{esc(d[name])}</dd>" if name in d else ""

        tab1 = pair("intent", tr("观感目标", "Visual intent")) + pair(
            "purpose", tr("特点与用途", "Uses and design")
        )
        tab2 = (
            pair("method", tr("建议取帧方式", "Suggested frame method"))
            + pair("code", tr("改编思路", "Implementation"))
            + pair("timing", tr("节奏建议", "Suggested timing"))
            + pair("fix", tr("问题排查", "Troubleshooting"))
            + pair("check", tr("回看验收", "Playback check"))
        )
        notes = (
            f'<details class="sources"><summary>{tr("相关调研与辨析", "Related research")}</summary>{d["extra"]}</details>'
            if d["extra"]
            else ""
        )
        sub = (
            f'<a href="media/captions/{key}.en.vtt">{tr("英文字幕", "English subtitles")}</a>'
            if (ROOT / f"media/captions/{key}.en.vtt").is_file()
            else ""
        )
        return f"""
<div class="study-notes">
 <div class="facets">{esc(d["type"])}　/　{esc(d["effects"].replace(" / ", " · "))}</div>
 <p class="scene">{esc(d["scene"])}</p>
 <p class="usage">{esc(d["uses"].replace(" / ", " · "))}</p>
 <h4>{tr("本片实现", "In this clip")}</h4><p class="implementation">{esc(d["actual"])}</p>
 <div class="direct"><a href="media/{key}.mp4">MP4 {icon("out")}</a>{sub}</div>
 <details class="source-detail">
  <summary>{icon("code")}{tr("源码与渲染", "Source and rendering")}</summary>
  <div class="shortcuts"><a href="studio/{module}" target="_blank" rel="noopener">{module} {icon("out")}</a>
  <a href="studio/README.md" target="_blank" rel="noopener">{tr("安装与输入文件", "Setup and inputs")} {icon("out")}</a></div>
  <div class="prompt-box"><pre>{esc(command)}</pre><button data-copy>{tr("复制命令", "Copy command")}</button></div>
 </details>
 <details class="entry-prompt">
  <summary>{icon("copy")}{tr("制作提示词", "Production prompt")}</summary>
  <div class="prompt-box"><pre>{esc(d["prompt"])}</pre><button data-copy>{tr("复制提示词", "Copy prompt")}</button></div>
 </details>
 <details class="craft"><summary>{tr("制作细节与验收", "Design and review")}</summary><dl>{tab1}{tab2}</dl></details>
{notes}
</div>"""

    def card(self, d, slot):
        tr = self.tr
        key = d["id"]
        title = esc(d["title"])
        count = INPUTS[key]["frames"]
        audible = INPUTS[key]["sound"]
        sound = (
            '<span class="audio-symbol" aria-label="'
            + tr("有声", "Audio")
            + '">'
            + icon("sound")
            + "</span>"
            if audible
            else ""
        )
        tags = " ".join(f'data-{k}="{esc(v)}"' for k, v in d["tags"].items())
        picked = " data-pick" if int(key) in PICKS else ""
        length = f"{count / 24:.2f}".rstrip("0").rstrip(".")
        summary = tr("打开说明与源码", "Details and source")
        return f'''<article class="card" id="sample-{d["group"]}-{slot:02}" data-number="{key}" {tags} data-audio-state="{"audio" if audible else "silent"}" data-frame-count="{count}"{picked}>
 <a class="open-study" id="entry-{key}" href="media/{key}.mp4">
  <div class="poster">
   <img src="media/posters/{key}.jpg" loading="{"eager" if int(key) <= 3 else "lazy"}" decoding="async" width="800" height="450" alt="">
   <span class="watch">{icon("play")}</span>
   <span class="length">{sound}{length} s</span>
  </div>
  <h4><span class="no">{key}</span><span class="sample-title">{title}</span></h4>
 </a>
 <div class="card-tail">
  <span>{esc(d["effects"].replace(" / ", " · "))}</span>
  <button class="copy-quick js" title="{tr("复制提示词", "Copy prompt")}" aria-label="{tr("复制提示词", "Copy prompt")} {key}">{icon("copy")}</button>
  <button class="bookmark js" title="{tr("收藏", "Save")}" aria-label="{tr("收藏", "Save")} {key}" aria-pressed="false">{icon("bookmark")}</button>
 </div>
 <details class="fallback"><summary>{summary}</summary>{self.description(d)}</details>
</article>'''

    def family(self, f, i):
        tr = self.tr
        key = f["id"]
        clips = self.groups[key]
        cards = "\n".join(self.card(d, n) for n, d in enumerate(clips, 1))
        refs = " · ".join(link(*item) for item in f["links"])
        return f'''<section id="f-{key}" class="family" data-info="{esc(f["section"])}">
 <div class="family-head">
  <span class="numeral">{i:02d}</span>
  <h3>{esc(f["title"])}</h3>
  <span class="subtotal">{len(clips):02}</span>
  <details class="family-info"><summary>{tr("分类说明与资料", "About and references")}</summary>
    <p>{esc(f["blurb"])}</p><p>{esc(f["use"])}</p><p>{refs}</p>
  </details>
 </div>
 <div class="cards">
{cards}
 </div>
</section>'''

    def directory(self):
        boxes = defaultdict(list)
        for f in self.tax["families"]:
            boxes[f["section"]].append(f)
        for name, fs in boxes.items():
            count = sum(len(self.groups[f["id"]]) for f in fs)
            jumps = "".join(link(f["title"], "#f-" + f["id"]) for f in fs)
            yield f'<div class="gbox"><b>{esc(name)}</b><small>{count}</small><div class="jump">{jumps}</div></div>'

    def numbers(self):
        for start, end in ((1, 40), (41, 80), (81, 120), (121, 165), (166, 200)):
            links = []
            for i in range(start, end + 1):
                key = f"{i:03}"
                links.append(
                    link(key + "　" + self.clips[key]["title"], "#entry-" + key)
                )
            anchor = ' id="text-index"' if start == 166 else ""
            yield f'<details{anchor}><summary>{start:03}–{end:03}</summary><div class="number-links">{"".join(links)}</div></details>'

    def featured(self):
        for count, k in enumerate(FEATURES):
            key = f"{k:03d}"
            title = esc(self.clips[key]["title"])
            yield f'<a class="still" href="#entry-{key}" data-feature="{key}" aria-label="{key} {title}" aria-current="{"true" if count == 0 else "false"}"><img width="800" height="450" alt="" src="media/posters/{key}.jpg" decoding="async"></a>'

    def build(self):
        html = (SITE / "atlas.html").read_text(encoding="utf8")
        html = re.sub(
            r"\{\{([^{}|]*)\|([^{}|]*)\}\}", lambda m: self.tr(*m.groups()), html
        )
        html = re.sub(r"\{i:([a-z-]+)\}", lambda m: icon(m[1]), html)
        return Template(html).substitute(
            lang=self.tr("zh-CN", "en"),
            other_lang=self.tr("en", "zh-CN"),
            locale=self.lang,
            other=self.tr("atlas.en.html", "atlas.html"),
            front=self.tr("index.html", "index.en.html"),
            picked=len(PICKS),
            audible=sum(spec["sound"] for spec in INPUTS.values()),
            subtitle=self.tr(
                '<span class="subtitle" lang="en">Motion Atlas</span>', ""
            ),
            icons=(SITE / "icons.svg").read_text(encoding="utf8"),
            first_name=esc(self.clips["062"]["title"]),
            reel="\n".join(self.featured()),
            anchors="".join(
                f'<span class="scene-target" id="use-{v}"></span>'
                for v in self.tax["usage"].values()
            ),
            filters=self.partial("filters"),
            guide=self.partial("guide"),
            directory="\n".join(self.directory()),
            numbers="\n".join(self.numbers()),
            families="\n".join(
                self.family(f, i) for i, f in enumerate(self.tax["families"], 1)
            ),
            captions=captions(),
        )


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--check",
        action="store_true",
        help="Fail if the checked-in pages differ from the sources",
    )
    args = ap.parse_args()
    zh, en = Edition("zh"), Edition("en")
    for key in zh.clips:
        a, b = zh.clips[key], en.clips[key]
        need(
            a["tags"] == b["tags"] and a["group"] == b["group"],
            f"{key} bilingual tags differ",
        )
    for edition in (zh, en):
        page = edition.build()
        if args.check:
            need(
                edition.file.read_text(encoding="utf8") == page,
                f"Outdated {edition.file.name}",
            )
        else:
            edition.file.write_text(page, encoding="utf8")
        print(
            edition.file.name,
            len(edition.clips),
            "studies,",
            len(edition.groups),
            "families",
        )


if __name__ == "__main__":
    main()
