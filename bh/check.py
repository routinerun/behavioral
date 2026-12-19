"""Checks that the data holds together: every question has its facts and its words in every language, every name points somewhere.

Run: python3 -m bh.check
"""
import sys

from . import kb
from learncore import check_words
try:
    from learncore import marks as MARKS          # the shared rule for key words, in the engine from 2026-12
except ImportError:
    MARKS = None

STAR = "starl"


def problems():
    out, comps, flags = [], kb.table("comps"), kb.table("flags")["order"]
    langs = kb.languages(kb.ROOT, kb.LANGS)
    out += [f"words: {m}" for m in check_words(langs)]
    for c in comps["order"]:
        if c not in comps:
            out.append(f"comps: {c} has no facts")
        for lang in kb.LANGS:
            w = langs[lang].get("comps", {}).get(c, {})
            for key in ("name", "what", "strong", "junior", "senior", "staff"):
                if not w.get(key):
                    out.append(f"{lang}/comps.toml: {c}.{key} is missing")
    for f in flags:
        for lang in kb.LANGS:
            if f not in langs[lang]["page"].get("flag", {}):
                out.append(f"{lang}/page.toml: flag.{f} is missing")
    seen = set()
    for qid in kb.path():
        if qid in seen:
            out.append(f"path: {qid} twice")
        seen.add(qid)
        if not (kb.KB / "questions" / f"{qid}.toml").exists():
            out.append(f"kb/questions/{qid}.toml is missing")
            continue
        q = kb.questions()[qid]
        if q.get("comp") not in comps["order"]:
            out.append(f"{qid}: comp {q.get('comp')} is not a competency")
        if q.get("flag") not in flags:
            out.append(f"{qid}: flag {q.get('flag')} is not a kind of red flag")
        text, marks = kb.marks(q.get("text", ""))
        if sum(m["key"] == "c" for m in marks) < 2:
            out.append(f"{qid}: fewer than 2 words give the competency away")
        if "{" in text or "}" in text:
            out.append(f"{qid}: a brace is left in the text")
        for lang in kb.LANGS:
            path = kb.ROOT / "lang" / lang / "questions" / f"{qid}.toml"
            if not path.exists():
                out.append(f"{path.relative_to(kb.ROOT)} is missing")
                continue
            w = kb.toml(path)
            for key in ("title", "ask", "number"):
                if not w.get(key):
                    out.append(f"{lang}/{qid}: {key} is missing")
            if lang != kb.LANGS[0] and not w.get("tr"):
                out.append(f"{lang}/{qid}: tr (the question in this language) is missing")
            if any(not w.get("star", {}).get(k) for k in STAR):
                out.append(f"{lang}/{qid}: a part of STAR+L is missing")
            if not (w.get("weak", {}).get("text") and w.get("weak", {}).get("why")):
                out.append(f"{lang}/{qid}: the weak sentence or its why is missing")
            for f in w.get("follow", []):
                if bool(f.get("answer")) != bool(f.get("weakanswer")):
                    out.append(f"{lang}/{qid}: a follow-up has a strong answer without a weak one, or the other way")
                if f.get("answer") and "**" not in f["answer"]:
                    out.append(f"{lang}/{qid}: a follow-up answer has no **strong** key word")
                if MARKS:
                    out += MARKS(f.get("answer", ""), f"{lang}/{qid}.follow", lambda kind, name: False)
            if len(w.get("follow", [])) != 4:
                out.append(f"{lang}/{qid}: there should be 4 follow-ups")
            if not any(ch.isdigit() for ch in w.get("star", {}).get("r", "")):
                out.append(f"{lang}/{qid}: the result of the example has no number")
    return out


if __name__ == "__main__":
    found = problems()
    print(*found, sep="\n") if found else print("all good")
    sys.exit(1 if found else 0)
