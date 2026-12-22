"""Tests for the offline release. They never consult the network."""

import contextlib
import io
import json
import sys
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path
from unittest.mock import patch
from urllib.parse import unquote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import catalog
import make
import replace

ROOT = catalog.ROOT


def film(clip):
    return catalog.SHOTS[str(clip)]["reel"].startswith("films/")


class Index(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.targets = []
        self.urls = []
        self.sample_ids = {}
        self.numbers = []
        self.videos = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        properties = dict(attrs)
        if "id" in properties:
            self.targets.append(properties["id"])
        if "data-number" in properties:
            self.numbers.append(properties["data-number"])
            self.sample_ids[properties["id"]] = properties["data-number"]
        if tag == "video":
            self.videos.append(properties)
        for attribute in ("href", "src", "poster"):
            url = properties.get(attribute)
            if url and not url.startswith(
                ("data:", "mailto:", "http:", "https:", "//")
            ):
                self.urls.append(url)


class CatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.zh = catalog.Edition("zh")
        cls.en = catalog.Edition("en")
        cls.pages = {
            path: Index(path)
            for path in [cls.zh.file, cls.en.file, *ROOT.glob("references/*.html")]
        }

    def test_rebuild(self):
        for edition in (self.zh, self.en):
            self.assertTrue(
                edition.file.read_text(encoding="utf-8") == edition.build(),
                "Run python3 studio/catalog.py",
            )

    def test_labels_and_links_are_bilingual(self):
        self.assertEqual(len(self.zh.clips), 200)
        self.assertEqual(len(self.zh.groups), 22)
        for key, a in self.zh.clips.items():
            b = self.en.clips[key]
            self.assertEqual(a["group"], b["group"])
            self.assertEqual(a["tags"], b["tags"])
            for record in (a, b):
                self.assertIn(record["scene"], record["prompt"])
                self.assertIn("24 fps", record["prompt"])
                self.assertIn(record["module"], record["source"])
                self.assertTrue(len(record["actual"]) >= 12)
        self.assertEqual(
            self.pages[self.zh.file].sample_ids, self.pages[self.en.file].sample_ids
        )

    def test_anchors_and_assets(self):
        bad = []
        for source, page in self.pages.items():
            self.assertEqual(len(set(page.targets)), len(page.targets), str(source))
            if source.parent == ROOT:
                self.assertCountEqual(page.numbers, catalog.INPUTS.keys())
                self.assertEqual(len(page.videos), 2)
                for number in page.numbers:
                    self.assertIn("entry-" + number, page.targets)
                    self.assertIn("media/" + number + ".mp4", page.urls)
                    self.assertIn("media/posters/" + number + ".jpg", page.urls)
            for url in page.urls:
                parsed = urlsplit(url)
                dest = (
                    (source.parent / unquote(parsed.path)).resolve()
                    if parsed.path
                    else source
                )
                frag = unquote(parsed.fragment)
                if not dest.is_file() or ROOT not in dest.parents:
                    bad.append((source.name, url))
                elif (
                    frag and dest in self.pages and frag not in self.pages[dest].targets
                ):
                    bad.append((source.name, url))
        self.assertEqual(bad[:25], [], str(len(bad)) + " bad links")

    def test_translated_reference_anchors(self):
        # reference.js reuses the fragment verbatim when switching languages.
        pages = list((ROOT / "references").glob("*.zh.html"))
        self.assertEqual(len(pages), 4)
        for zh in pages:
            en = zh.with_name(zh.name.replace(".zh.html", ".en.html"))
            self.assertCountEqual(
                self.pages[zh].targets, self.pages[en].targets, zh.name
            )

    def test_caption_sources(self):
        cues = json.loads(catalog.captions())
        for key in cues:
            self.assertTrue(catalog.INPUTS[key]["sound"])
            previous = 0
            for start, end, line in cues[key]:
                self.assertGreaterEqual(start, previous)
                self.assertTrue(line.strip())
                previous = end

    def test_inputs(self):
        for id, scene in catalog.SHOTS.items():
            for name in scene.get("plates", []):
                clip, n, w, h, x, y = make.PLATES[name]
                if not film(clip):
                    # Plates come from the first edition. A film has its own length.
                    self.assertTrue(
                        0 <= n < catalog.INPUTS[f"{clip:03}"]["frames"], name
                    )
                self.assertTrue(w > 0 and x >= 0 and x + w <= 1280, name)
                self.assertTrue(h > 0 and y >= 0 and y + h <= 720, name)
        self.assertEqual(len(set(catalog.PICKS)), 24)
        self.assertTrue(set(catalog.FEATURES).issubset(catalog.PICKS))

    def test_replaced_entry(self):
        keys = ("scene", "actual", "intent", "code", "timing", "fix", "check")
        note = {**{k: f"New {k}\nnote." for k in keys}, "method": "S"}
        for lang in ("zh", "en"):
            text = (ROOT / f"llms.{lang}.md").read_text(encoding="utf-8")
            # 101 has subtitles. 171 cites research and may lack a playback check.
            for key in ("101", "171"):
                args = (lang, key, note, 99, True, "node render.mjs", False)
                once = replace.rewrite(text, *args)
                self.assertEqual(replace.rewrite(once, *args), once)
                before, after = (
                    s.split(f"\n## {key} ")[1].split("\n## ")[0] for s in (text, once)
                )
                self.assertEqual(once.replace(after, before), text)
                self.assertNotIn("WebVTT", after)
                self.assertIn(" 99", after.split("~~~text")[1])
                for k in keys:
                    copies = 2 if k in ("scene", "code", "timing", "check") else 1
                    self.assertEqual(after.count(f"New {k} note."), copies, k)
                links = [s for s in before.split("](") if s.startswith("http")]
                self.assertTrue(all(s.split(")")[0] in after for s in links))

    def test_selections(self):
        self.assertEqual(make.parse("002,5-7,005,8,7"), [2, 5, 6, 7, 8])
        for s in ("", "1,", "0", "-2", "2-1", "10-201", "x", "8-11-12"):
            with self.assertRaises(ValueError):
                make.parse(s)

    def test_no_output_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            clip = next((i for i in range(1, 201) if not film(i)), None)
            if clip is None:
                self.skipTest("make.py has no clips left to draw")
            for proof in (True, False):
                files = make.output_paths(root, [clip], proof)
                self.assertEqual(len(files), 2)
                for f in files:
                    f.parent.mkdir(exist_ok=True)
                    f.write_bytes(b"retain")
                    args = ["make.py", str(clip), "--output", folder] + (
                        ["--proof"] if proof else []
                    )
                    with (
                        patch.object(sys, "argv", args),
                        contextlib.redirect_stderr(io.StringIO()),
                        self.assertRaises(SystemExit) as cm,
                    ):
                        make.main()
                    self.assertEqual(cm.exception.code, 2)
                    self.assertEqual(f.read_bytes(), b"retain")
                    f.unlink()


if __name__ == "__main__":
    unittest.main()
