# Behavioral interviews, step by step

Fifteen questions that behavioral interviews ask, from a problem nobody owned to changing a manager's mind with data. Every question goes through the same ten steps: what it really asks, the words that give the competency away, the competency, your own story, its parts (STAR+L), what makes it strong, what sinks it, the level, the follow-ups, and telling it aloud in two minutes.

Live: https://learn.routinerun.com/behavioral

## Your stories stay yours

The story bank lives in your browser. With sync on, stories leave it only sealed (AES-GCM, the key made in the browser from your sync code), so the server keeps bytes it cannot read. A copy to a file holds stories only if you tick the box. The page warns when a story holds an email, a phone number or a link.

## Run it

```bash
git clone --recurse-submodules https://github.com/routinerun/behavioral
```

```bash
python3 -m bh.check
```

```bash
python3 -m bh.build
```

Open `dist/index.html`. Python 3.11+, nothing to install.

## Where things are

| Path | What |
|---|---|
| `kb/questions/<id>.toml` | a question in English, its competency, its red flag; `{c:…}` marks words that give the competency away, `{x:…}` words that look like another one |
| `kb/comps.toml`, `flags.toml`, `steps.toml`, `path.toml`, `lint.toml` | the competencies and the companies' names for them, kinds of red flags, the ten steps, the order, the hints on a story |
| `lang/<en|ru>/questions/<id>.toml` | the words of a question and Mira's example answer, weak sentence and follow-ups |
| `lang/<en|ru>/comps.toml`, `page.toml` | competencies and the words of the page |
| `bh/` | build and check |
| `web/` | the page; the engine (memory, check, sync, sealed records, hints) is `core/`, [learn-core](https://github.com/routinerun/learn-core) |

Mira is a backend engineer we made up. Amazon's principles are public; Meta's and Google's signals come from public prep guides, not from the companies.

## Licences

Code MIT (`LICENSE`), texts CC BY 4.0 (`LICENSE-CONTENT`), data CC0 (`LICENSE-DATA`).
