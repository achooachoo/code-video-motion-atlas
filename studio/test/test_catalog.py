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

ROOT = catalog.ROOT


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
        ids = {"017", "018", "019", "101", "148", "150"}
        cues = json.loads(catalog.captions())
        self.assertEqual(set(cues), ids)
        for key in ids:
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
                self.assertTrue(0 <= n < catalog.INPUTS[f"{clip:03}"]["frames"], name)
                self.assertTrue(w > 0 and x >= 0 and x + w <= 1280, name)
                self.assertTrue(h > 0 and y >= 0 and y + h <= 720, name)
        self.assertEqual(len(set(catalog.PICKS)), 24)
        self.assertTrue(set(catalog.FEATURES).issubset(catalog.PICKS))

    def test_selections(self):
        self.assertEqual(make.parse("002,5-7,005,8,7"), [2, 5, 6, 7, 8])
        for s in ("", "1,", "0", "-2", "2-1", "10-201", "x", "8-11-12"):
            with self.assertRaises(ValueError):
                make.parse(s)

    def test_no_output_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for proof in (True, False):
                files = make.output_paths(root, [62], proof)
                self.assertEqual(len(files), 2)
                for f in files:
                    f.parent.mkdir(exist_ok=True)
                    f.write_bytes(b"retain")
                    args = ["make.py", "62", "--output", folder] + (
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
