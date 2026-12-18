"""Everything the section knows, loaded from data files.

kb/*.toml              facts with no words: the competencies, the steps, the order of the questions, the kinds of red flags, the hints on a story
kb/questions/<id>.toml the facts of one question: its competency, its red flag, the question itself in English with its marked words
lang/<language>/       all the words, one folder per language; questions/<id>.toml = the words of one question and Mira's example answer
"""
import re
import sys
from functools import cache
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "core"))
from learncore import languages, toml  # noqa: E402,F401

KB = ROOT / "kb"
LANGS = ["en", "ru"]                       # the first is built into the markup
MARK = re.compile(r"\{([cx]):([^{}]+)\}")


@cache
def table(name):
    return toml(KB / f"{name}.toml")


def path():
    return table("path")["order"]


@cache
def questions():
    return {qid: toml(KB / "questions" / f"{qid}.toml") for qid in path()}


def marks(text):
    """The text without the braces, and [{key, a, b}] of every marked piece in it: c = gives the competency away, x = looks like another one."""
    out, plain, at = [], [], 0
    for m in MARK.finditer(text):
        plain.append(text[at:m.start()])
        start = sum(map(len, plain))
        plain.append(m[2])
        out.append({"key": m[1], "a": start, "b": start + len(m[2])})
        at = m.end()
    plain.append(text[at:])
    return "".join(plain), out
