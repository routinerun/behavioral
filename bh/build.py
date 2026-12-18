"""Glue everything into dist/index.html: one file that works offline, every language inside.

Run: python3 -m bh.build
"""
import sys

from . import kb  # first: it finds core/
from learncore import check_words, glue, head, say  # noqa: E402

WEB, OUT = kb.ROOT / "web", kb.ROOT / "dist"


def data():
    langs = kb.languages(kb.ROOT, kb.LANGS)
    for lang in kb.LANGS:
        langs[lang]["questions"] = {qid: kb.toml(kb.ROOT / "lang" / lang / "questions" / f"{qid}.toml") for qid in kb.path()}
    questions = {}
    for qid, q in kb.questions().items():
        text, marks = kb.marks(q["text"])
        questions[qid] = {**q, "text": text, "marks": marks}
    site = kb.table("site")
    return {
        "section": {"key": site["key"], "site": site["url"], "sync": site["sync"], "privacy": site.get("privacy"), "vault": site.get("vault", False), "seconds": site.get("seconds", 120)},
        "lang": langs, "path": kb.path(), "steps": kb.table("steps"), "questions": questions,
        "comps": kb.table("comps"), "flags": kb.table("flags")["order"], "lint": kb.table("lint")["rules"],
    }


def build(out=OUT):
    everything = data()
    missing = check_words(everything["lang"])
    if missing:
        print("words missing:", *missing[:20], sep="\n  ", file=sys.stderr)
    page = (WEB / "index.html").read_text(encoding="utf-8")
    page = page.replace("<!--{{head}}-->", head(everything["section"]["site"], kb.LANGS))
    page = say(page, everything["lang"][kb.LANGS[0]]["page"])
    page = glue(page, everything, [WEB / "app.js"], [WEB / "style.css"])
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(page, encoding="utf-8")
    return out / "index.html"


if __name__ == "__main__":
    page = build()
    print(page, page.stat().st_size // 1024, "KB,", len(kb.path()), "questions")
