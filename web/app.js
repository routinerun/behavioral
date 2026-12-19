/* Behavioral interviews: fifteen questions, ten steps each, and the reader's own stories. The engine (what is known, the check, the copy,
   sync, the sealed records, the hints on free text) is core/; here is what is special: the steps of a question, the story bank, the questions of the check. */
const STEPS = D.steps.order;
const OWN = STEPS.filter((s) => D.steps[s].own);
const QS = D.questions;
const COMPS = D.comps.order;
const PARTS = ["s", "t", "a", "r", "l"];
const LEVELS = ["junior", "senior", "staff"];
const SCOPES = ["solo", "team", "teams", "org"];
const LPS = [...new Set(COMPS.flatMap((c) => D.comps[c].amazon))];
const W = () => X.questions;                                     // the words of the questions in the language of the page
const cname = (c) => X.comps[c].name;
const sname = (s) => txt(`step.${s}.name`);
const title = (qid) => W()[qid].title;
const num = (qid) => D.path.indexOf(qid) + 1;
const listOf = (items) => `<ul class="plain">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const para = (text) => `<p>${esc(text)}</p>`;
// Key words, the rule of every section: **strong** carries the answer, *light* adds weight. The engine's say() and plain() draw and drop them;
// until this section's engine has them (core/web/marks.js), the same marks are drawn here.
const keyed = (t) => (typeof say === "function" ? say(t) : esc(t).replace(/\*\*([^*]+)\*\*/g, '<u class="k1">$1</u>').replace(/\*([^*]+)\*/g, '<u class="k2">$1</u>'));
const unkeyed = (t) => (typeof plain === "function" ? plain(t) : t.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1"));

/* ---------- the reader's stories: records of their own (core/web/vault.js) ----------
   story-<id> = { title, when, scope, comps: [], s, t, a, r, l, number, notes }; fit = { <question>: <story id> } */
const stories = () => Object.entries(vaultAll()).filter(([id, v]) => id.startsWith("story-") && v).map(([id, v]) => ({ id, ...v })).sort((x, y) => (x.title || "").localeCompare(y.title || ""));
const storyOf = (id) => { const v = id && id.startsWith("story-") ? vaultGet(id) : null; return v && { id, ...v }; };
const fits = () => vaultGet("fit") ?? {};
const fitOf = (qid) => storyOf(fits()[qid]);
const usedFor = (id) => D.path.filter((qid) => fits()[qid] === id);
// Mira's example, in the shape of a story.
const example = (qid) => ({ id: "", title: title(qid), ...W()[qid].star, number: W()[qid].number, notes: "", mira: true });
const notesOf = (st) => `<dl class="star">${PARTS.filter((k) => st[k]).map((k) => `<div><dt>${esc(txt("part." + k))}</dt><dd>${esc(st[k])}</dd></div>`).join("")}</dl>${st.notes ? `<p class="small soft">${esc(txt("own.mynotes"))}:</p><p class="notes">${esc(st.notes)}</p>` : ""}`;

/* ---------- what there is to know ---------- */
const SHARED = {
  comp: (qid) => ["c-" + QS[qid].comp],
  strong: (qid) => ["strong-" + QS[qid].comp],
  level: (qid) => ["level-" + QS[qid].comp],
  star: () => ["how-star"],
  flags: () => ["how-flags"],
};
// An address: c-<comp>, strong-<comp>, level-<comp>, how-star, how-flags, story-<id> (the reader's), or <question>-<step>.
const KINDS = ["c", "strong", "level", "how", "story"];
function spot(id) {
  const own = id.match(new RegExp(`^(.+)-(${OWN.join("|")})$`));
  if (own && QS[own[1]]) return { kind: "own", qid: own[1], step: own[2] };
  const cut = id.indexOf("-"), kind = id.slice(0, cut), name = id.slice(cut + 1);
  return KINDS.includes(kind) ? { kind, name } : null;
}
const Sec = {
  path: D.path,
  steps: () => STEPS,
  items: (qid, step) => [...(SHARED[step]?.(qid) ?? []), ...(D.steps[step].own ? [`${qid}-${step}`] : [])],
  group: (id) => { const s = spot(id); return s?.kind === "own" ? s.qid : s?.kind === "story" ? id : s ? s.kind + (s.kind === "how" ? "" : "-" + s.name) : id; },
  face, question, home,
  summary: () => [`## ${txt("learn.met", { n: D.path.filter(passed).length, all: D.path.length })}`, D.path.filter((qid) => doneIn(qid).length).map((qid) => `- ${title(qid)}: ${passed(qid) ? txt("learn.passed") : txt("learn.steps", { n: doneIn(qid).length, all: STEPS.length })}`).join("\n")],
  redraw: () => route(),
};
redraw = () => route();

/* ---------- the parts of a step: shared ones and the question's own ---------- */
function compBody(c) {
  const f = D.comps[c], sig = (who) => f[who].map((s) => txt(`company.signal.${s}`)).join(", ");
  return `${para(X.comps[c].what)}<dl class="values">${f.amazon.length ? `<div><dt>${esc(txt("company.amazon"))}</dt><dd>${esc(f.amazon.join(" · "))}</dd></div>` : ""}${f.meta.length ? `<div><dt>${esc(txt("company.meta"))}</dt><dd>${esc(sig("meta"))}</dd></div>` : ""}${f.google.length ? `<div><dt>${esc(txt("company.google"))}</dt><dd>${esc(sig("google"))}</dd></div>` : ""}</dl>
    <p class="small soft">${esc(txt("company.note"))}</p><p class="small soft">${esc(txt("own.questions"))}: ${D.path.filter((qid) => QS[qid].comp === c).map((qid) => `<a href="#${qid}">${esc(title(qid))}</a>`).join(", ")}</p>`;
}
const strongBody = (c) => listOf(X.comps[c].strong.map((x) => "✓ " + esc(x)));
const levelBody = (c) => `<dl class="values">${LEVELS.map((l) => `<div><dt>${esc(txt("level." + l))}</dt><dd>${esc(X.comps[c][l])}</dd></div>`).join("")}</dl><p class="small soft">${esc(txt("level.note"))}</p>`;
const starHow = () => para(txt("how.star"));
const flagsHow = () => `${para(txt("how.flags"))}<dl class="values">${D.flags.map((f) => `<div><dt>${esc(txt(`flag.${f}.name`))}</dt><dd>${esc(txt(`flag.${f}.what`))}</dd></div>`).join("")}</dl>`;

const P = { left: 0, timer: 0, qid: "" };                       // practising aloud on the page of a question, not a check
function storyChoice(qid) {
  const all = stories(), mine = fits()[qid], comp = QS[qid].comp, tagged = all.filter((st) => st.comps?.includes(comp)), rest = all.filter((st) => !tagged.includes(st));
  const row = (st) => `<li class="pick-story${st.id === mine ? " on" : ""}"><div><b>${esc(st.title)}</b>${st.when ? `<span class="small soft"> · ${esc(st.when)}</span>` : ""}${usedFor(st.id).length ? `<span class="small soft"> · ${esc(txt("stories.usedin"))} ${esc(usedFor(st.id).map(title).join(", "))}</span>` : ""}</div>
    <button class="btn${st.id === mine ? " main" : ""}" data-fit="${st.id}">${esc(st.id === mine ? txt("own.using") : txt("own.use"))}</button></li>`;
  const ex = W()[qid].star;
  return (all.length ? `${tagged.length ? `<h3>${esc(txt("own.suggest"))}</h3><ul class="plain">${tagged.map(row).join("")}</ul>` : ""}${rest.length ? `<h3>${esc(txt("own.others"))}</h3><ul class="plain">${rest.map(row).join("")}</ul>` : ""}`
    : `<p>${esc(txt("own.nostories"))}</p>`) + `<p class="tools"><a class="btn" href="#stories">${esc(txt("own.write"))}</a></p><details><summary>${esc(txt("own.mira"))}</summary><p class="small">${esc(ex.s)} ${esc(ex.t)}</p></details>`;
}
function ownBody(qid, step) {
  const w = W()[qid], q = QS[qid];
  if (step === "ask") return `<p class="big">${esc(w.ask)}</p>`;
  if (step === "markers") return `${listOf(q.marks.filter((m) => m.key === "c").map((m) => `<mark class="w">${esc(q.text.slice(m.a, m.b))}</mark> → ${esc(cname(q.comp))}`))}${q.marks.some((m) => m.key === "x") ? `<p class="small soft">${esc(txt("own.near"))}</p>${listOf(q.marks.filter((m) => m.key === "x").map((m) => `<span class="near">${esc(q.text.slice(m.a, m.b))}</span>`))}` : ""}`;
  if (step === "story") return storyChoice(qid);
  if (step === "star") return `<h3>${esc(txt("own.example"))}</h3>${notesOf(w.star)}`;
  if (step === "flags") return `<h3>${esc(txt("own.weak"))}</h3><p class="weak">${esc(w.weak.text)}</p><p><b>${esc(txt("own.flagkind"))}:</b> ${esc(txt(`flag.${q.flag}.name`))}. ${esc(w.weak.why)}</p>`;
  if (step === "follow") {
    const st = fitOf(qid), any = w.follow.some((f) => f.answer);
    const answers = (f) => `<p class="answer-good"><span class="small soft">${esc(txt("own.answer"))}</span><br>${keyed(f.answer)}</p><p class="answer-weak"><span class="small soft">${esc(txt("own.weakanswer"))}</span><br>${esc(f.weakanswer)}</p>`;
    // Asked first: which answer is stronger. The strong one, with its key words, after a pick.
    const pick = (f, i) => ({ right: "good", options: mixUp([{ v: "good", label: unkeyed(f.answer) }, { v: "weak", label: f.weakanswer }], qid + i) });
    const one = (f, i) => `<b>${esc(f.q)}</b><br><span class="small soft">${esc(txt("own.follows"))}: ${esc(f.why)}</span>${!f.answer ? "" : typeof tryFirst === "function" ? `<p class="small">${esc(txt("own.whichstrong"))}</p>${tryFirst(`${qid}-f${i}`, pick(f, i), answers(f))}` : answers(f)}`;
    return (any ? `<p class="small soft legend"><u class="k1">${esc(txt("own.keymain"))}</u> <u class="k2">${esc(txt("own.keyminor"))}</u></p>` : "") + `<ul class="plain follows">${w.follow.map((f, i) => `<li>${one(f, i)}</li>`).join("")}</ul>` + (st?.notes ? `<p class="small soft">${esc(txt("own.mynotes"))}:</p><p class="notes">${esc(st.notes)}</p>` : "");
  }
  if (step === "aloud") {
    const st = fitOf(qid) ?? example(qid), on = P.qid === qid && P.timer;
    return `${st.mira ? `<p class="small soft">${esc(txt("own.nostory"))}</p>` : `<p><b>${esc(txt("own.yours", { title: st.title }))}</b></p>`}
      <div class="practice">${on ? `<p class="talk" id="p-left">${clock(P.left)}</p><p class="tools"><button class="btn main" data-practice="stop">${esc(txt("own.practicestop"))}</button></p>`
        : `${P.qid === qid && P.left <= 0 ? `<div class="note"><p>${esc(txt("own.practicedone"))}</p></div>` : ""}<p class="tools"><button class="btn main" data-practice="go">${esc(txt("own.practice"))} · ${clock(D.section.seconds)}</button></p>`}</div>
      <details${on ? "" : " open"}><summary>${esc(txt("own.mynotes"))}</summary>${notesOf(st)}</details>`;
  }
  return "";
}
// One part of a step, folded when known.
function part(id) {
  const s = spot(id);
  if (s.kind === "c") return block(id, cname(s.name), compBody(s.name));
  if (s.kind === "strong") return block(id, `${cname(s.name)}: ${sname("strong")}`, strongBody(s.name));
  if (s.kind === "level") return block(id, `${cname(s.name)}: ${sname("level")}`, levelBody(s.name));
  if (s.name === "star") return block(id, txt("how.startitle"), starHow());
  if (s.name === "flags") return block(id, txt("how.flagstitle"), flagsHow());
  return block(id, `${title(s.qid)}: ${sname(s.step)}`, ownBody(s.qid, s.step));
}

/* ---------- the page of one question ---------- */
const O = { qid: D.path[0], step: STEPS[0] };
const MARKED = ["markers", "comp"];
const nextOf = (qid, step) => { const i = STEPS.indexOf(step); if (i < STEPS.length - 1) return `${qid}-${STEPS[i + 1]}`; return D.path[D.path.indexOf(qid) + 1] ?? ""; };
// The question with its words: the ones that give it away marked, the ones that look like another competency dashed.
const sheet = (qid, show) => { const q = QS[qid]; let out = "", from = 0; for (const m of show ? q.marks : []) { out += esc(q.text.slice(from, m.a)) + (m.key === "c" ? `<mark class="w">${esc(q.text.slice(m.a, m.b))}</mark>` : `<span class="near">${esc(q.text.slice(m.a, m.b))}</span>`); from = m.b; } return `<p class="sheet" lang="en">${out + esc(q.text.slice(from))}</p>`; };
function drawOne() {
  const { qid, step } = O, next = nextOf(qid, step), w = W()[qid];
  const tabs = STEPS.map((s, i) => `<a href="#${qid}-${s}" class="tab${s === step ? " now" : ""}${!openIn(qid, s).length ? " done" : ""}${lostIn(qid).includes(s) ? " lost" : ""}"${s === step ? ' aria-current="step"' : ""}><span>${i + 1}</span>${esc(sname(s))}</a>`).join("");
  $("one").innerHTML = `<div class="phead"><p class="small soft">${num(qid)} / ${D.path.length} · ${esc(cname(QS[qid].comp))}</p><h1>${esc(title(qid))}</h1></div>
    <nav class="tabs" aria-label="${esc(txt("nav.label"))}">${tabs}</nav>
    <div class="two"><div class="left"><h3>${esc(txt("own.question"))}</h3>${sheet(qid, MARKED.includes(step))}${w.tr ? `<p class="small soft">${esc(txt("own.tr"))}: ${esc(w.tr)}</p>` : ""}
      ${MARKED.includes(step) ? `<p class="small soft">${esc(txt("own.marked"))}</p>` : ""}</div>
    <div class="right"><h2>${esc(txt(`step.${step}.ask`))}</h2><div class="shares">${Sec.items(qid, step).map(part).join("")}</div>
      ${passed(qid) && step === STEPS[STEPS.length - 1] ? `<div class="note"><p>${esc(txt("learn.done"))}</p></div>` : ""}
      ${next ? `<p class="tools gap"><a class="btn main" href="#${next}">${esc(next.startsWith(qid + "-") ? txt("learn.next") + ": " + sname(next.slice(qid.length + 1)) : txt("learn.nextq") + ": " + title(next))}</a></p>` : ""}</div></div>`;
  const now = document.querySelector(".tab.now"), bar = now?.parentElement;
  if (bar) bar.scrollLeft = now.offsetLeft - (bar.clientWidth - now.offsetWidth) / 2;   // the step stands in view on a phone
}
function practice(what) {
  clearInterval(P.timer); P.timer = 0;
  if (what === "go") {
    Object.assign(P, { qid: O.qid, left: D.section.seconds });
    P.timer = setInterval(() => {
      if (document.hidden) return;
      P.left--;
      if ($("p-left")) $("p-left").textContent = clock(Math.max(0, P.left));
      if (P.left <= 0) { clearInterval(P.timer); P.timer = 0; drawOne(); }
    }, 1000);
  } else P.left = 0;
  drawOne();
  $("one").querySelector("[data-practice]")?.focus({ preventScroll: true });
}
$("one").addEventListener("click", (e) => {
  const fit = e.target.closest("[data-fit]"), go = e.target.closest("[data-practice]");
  if (go) return practice(go.dataset.practice);
  if (!fit) return;
  const id = fit.dataset.fit, was = fits()[O.qid];
  vaultPut("fit", { ...fits(), [O.qid]: was === id ? "" : id });
  if (was !== id) restartKnown([`${O.qid}-story`, `${O.qid}-aloud`]);        // what these are checked against changed
  drawOne();
  $("one").querySelector(`[data-fit="${id}"]`)?.focus({ preventScroll: true });
});

/* ---------- learning: the path ---------- */
function drawLearn() {
  const first = firstOpen(), due = dueNow(Object.fromEntries(Object.entries(knownNow()).filter(([id]) => exists(id))), today()).length, n = stories().length;
  $("today").innerHTML = `<p class="tools gap">${first ? `<a class="btn main" href="#${first}-${openStep(first)}">${esc(Object.keys(knownNow()).length ? txt("learn.go") : txt("learn.start"))}</a>` : ""}${due ? `<a class="btn" href="#check">${esc(txt("check.due", { n: due }))}</a>` : ""}<a class="btn" href="#stories">${esc(txt("learn.stories", { n }))}</a></p>`;
  $("path").innerHTML = D.path.map((qid) => `<li><a href="#${qid}"><span class="small soft">${num(qid)} · ${esc(cname(QS[qid].comp))}</span><b>${esc(title(qid))}</b>${dashes(STEPS.length, passed(qid) ? STEPS.length : STEPS.indexOf(openStep(qid)), txt("learn.steps", { n: doneIn(qid).length, all: STEPS.length }))}</a></li>`).join("");
  drawCopy();
  drawSync();
}

/* ---------- the competencies ---------- */
function drawComps() {
  $("comps").innerHTML = `<h1>${esc(txt("comps.title"))}</h1><p class="lead">${esc(txt("comps.lead"))}</p><div class="shares">${part("how-star")}${part("how-flags")}</div>`
    + COMPS.map((c) => `<h2 class="gap">${esc(cname(c))}</h2><div class="grid">${part("c-" + c)}${part("strong-" + c)}${part("level-" + c)}</div>`).join("");
}

/* ---------- the story bank ---------- */
const E = { id: null, say: "", sure: "" };                      // the story being written (null = none, "" = a new one), what was just said, a delete to confirm
const newId = () => "story-" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => "0123456789abcdefghjkmnpqrstvwxyz"[b & 31]).join("");
function hintsOf(st) {
  return lint(Object.fromEntries(PARTS.map((k) => [k, st[k] ?? ""])), D.lint).map(({ key, args }) => txt("lint." + key, key === "private" ? { ...args, what: txt("lint.what." + args.what) } : args));
}
const hintsView = (st) => { const h = hintsOf(st); return `<h3>${esc(txt("stories.hints"))}</h3>${h.length ? listOf(h.map((x) => "• " + esc(x))) : `<p class="small soft">${esc(txt("stories.clean"))}</p>`}`; };
function storyForm(st) {
  const field = (k, rows = 3) => `<label class="field"><span>${esc(txt("stories.f_" + k))}</span><textarea name="${k}" rows="${rows}" placeholder="${esc(txt(`stories.f_${k}ph`))}">${esc(st[k] ?? "")}</textarea></label>`;
  const line = (k) => `<label class="field"><span>${esc(txt("stories.f_" + k))}</span><input name="${k}" value="${esc(st[k] ?? "")}" placeholder="${esc(txt(`stories.f_${k}ph`))}" autocomplete="off"></label>`;
  return `<form class="story-form" id="s-form">${line("title")}${line("when")}
    <label class="field"><span>${esc(txt("stories.f_scope"))}</span><select name="scope">${SCOPES.map((s) => `<option value="${s}"${st.scope === s ? " selected" : ""}>${esc(txt("stories.scope." + s))}</option>`).join("")}</select></label>
    <fieldset class="field"><legend>${esc(txt("stories.f_comps"))}</legend><div class="chips">${COMPS.map((c) => `<label class="chipbox"><input type="checkbox" name="comps" value="${c}"${st.comps?.includes(c) ? " checked" : ""}> ${esc(cname(c))}</label>`).join("")}</div></fieldset>
    ${PARTS.map((k) => field(k, k === "a" ? 5 : 2)).join("")}${line("number")}${field("notes", 4)}
    <div id="s-hints" aria-live="polite">${hintsView(st)}</div>
    <p class="tools"><button class="btn main" type="submit">${esc(txt("stories.save"))}</button><button class="btn" type="button" data-s-cancel>${esc(txt("stories.cancel"))}</button></p></form>`;
}
const formValue = () => { const f = $("s-form"), v = Object.fromEntries(["title", "when", "scope", ...PARTS, "number", "notes"].map((k) => [k, f.elements[k].value.trim()])); v.comps = [...f.querySelectorAll("[name=comps]:checked")].map((b) => b.value); return v; };
function storyCard(st) {
  const many = (st.comps?.length ?? 0) >= 4, used = usedFor(st.id);
  return block(st.id, st.title, `${st.when ? `<p class="small soft">${esc(st.when)}${st.scope ? " · " + esc(txt("stories.scope." + st.scope)) : ""}</p>` : ""}
    ${st.comps?.length ? `<p class="chips">${st.comps.map((c) => `<span class="chip">${esc(cname(c))}</span>`).join("")}</p>` : ""}${many ? `<p class="small soft">${esc(txt("stories.many", { n: st.comps.length }))}</p>` : ""}
    ${notesOf(st)}${used.length ? `<p class="small soft">${esc(txt("stories.usedin"))} ${used.map((qid) => `<a href="#${qid}-story">${esc(title(qid))}</a>`).join(", ")}</p>` : ""}
    <p class="tools"><button class="btn" data-s-edit="${st.id}">${esc(txt("stories.edit"))}</button><button class="btn" data-ai-open="${st.id}">${esc(txt("ai.better"))}</button><button class="btn" data-s-drop="${st.id}">${esc(E.sure === st.id ? txt("stories.sure") : txt("stories.delete"))}</button></p>`);
}
/* ---------- writing a story together with an AI the reader picks: the page copies a prompt and reads the answer back; it sends nothing itself ---------- */
const AI = { open: false, id: "", say: "", text: "" };          // the panel is open, the story being improved ("" = a new one), what was just said, the prompt shown when copying failed
const KEYS = ["title", "when", "scope", "comps", ...PARTS, "number", "notes"];
function aiPrompt(id) {
  const st = storyOf(id), comps = COMPS.map((c) => `${c} (${cname(c)})`).join(", ");
  const now = st ? JSON.stringify([Object.fromEntries([["id", st.id], ...KEYS.map((k) => [k, st[k] ?? (k === "comps" ? [] : "")])])], null, 1) : "";
  return txt(st ? "ai.improve" : "ai.write", { comps, scopes: SCOPES.join("|"), story: now });
}
// The stories in an answer: the first block in square or curly brackets that reads as JSON. Anything else in the answer is ignored.
function aiStories(text) {
  const from = text.search(/[\[{]/), to = Math.max(text.lastIndexOf("]"), text.lastIndexOf("}"));
  if (from < 0 || to < from) return [];
  let got; try { got = JSON.parse(text.slice(from, to + 1)); } catch { return []; }
  const str = (v) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
  return (Array.isArray(got) ? got : [got]).filter((x) => x && typeof x === "object" && str(x.title)).map((x) => ({
    id: str(x.id), title: str(x.title), when: str(x.when), scope: SCOPES.includes(x.scope) ? x.scope : "solo",
    comps: (Array.isArray(x.comps) ? x.comps : []).filter((c) => COMPS.includes(c)),
    ...Object.fromEntries([...PARTS, "number", "notes"].map((k) => [k, str(x[k])])),
  }));
}
function aiTake(text) {
  const got = aiStories(text);
  if (!got.length) { AI.say = txt("ai.nothing"); return drawStories(); }
  let fresh = 0;
  for (const { id: given, ...v } of got) {
    const same = storyOf(AI.id && got.length === 1 ? AI.id : given) ?? stories().find((x) => x.title === v.title);
    const id = same?.id || newId();
    if (!same) fresh++;
    if (same && (same.number !== v.number || same.a !== v.a)) restartKnown([id, ...usedFor(id).map((qid) => `${qid}-aloud`)]);
    vaultPut(id, v);
  }
  Object.assign(AI, { open: false, id: "", text: "", say: "" });
  E.say = fresh ? txt("ai.added", { n: fresh }) : txt("stories.saved");
  drawStories();
}
const aiPanel = () => `<div class="ai-panel" id="ai-panel"><h2>${esc(txt(AI.id ? "ai.improvetitle" : "ai.title"))}</h2>
  <ol class="ai-steps"><li><p>${esc(txt("ai.step1"))}</p><p class="tools"><button class="btn main" data-ai-copy>${esc(txt("ai.copy"))}</button></p>
    ${AI.text ? `<label class="field"><span>${esc(txt("ai.manual"))}</span><textarea rows="6" readonly id="ai-prompt">${esc(AI.text)}</textarea></label>` : ""}</li>
  <li><p>${esc(txt("ai.step2"))}</p></li>
  <li><label class="field"><span>${esc(txt("ai.step3"))}</span><textarea rows="6" id="ai-answer" placeholder="${esc(txt("ai.pasteph"))}"></textarea></label>
    <p class="tools"><button class="btn main" data-ai-take>${esc(txt("ai.take"))}</button><button class="btn" data-ai-close>${esc(txt("stories.cancel"))}</button></p></li></ol>
  ${AI.say ? `<div class="note" role="status"><p>${esc(AI.say)}</p></div>` : ""}<p class="small soft">${esc(txt("ai.private"))}</p></div>`;

function drawStories() {
  const all = stories(), editing = E.id !== null, st = E.id ? storyOf(E.id) ?? {} : { scope: "solo" };
  const matrix = `<table class="matrix"><tbody>${COMPS.map((c) => { const has = all.filter((x) => x.comps?.includes(c)); return `<tr${has.length ? "" : ' class="gapline"'}><th scope="row">${esc(cname(c))}</th><td>${has.length ? has.map((x) => `<a href="#${x.id}">${esc(x.title)}</a>`).join(", ") : `<span class="soft">${esc(txt("stories.none"))}</span>`}</td></tr>`; }).join("")}</tbody></table>`;
  $("stories").innerHTML = `<h1>${esc(txt("stories.title"))}</h1><p class="lead">${esc(txt("stories.lead"))}</p><p class="small soft">${esc(txt("stories.private"))}</p>
    ${E.say ? `<div class="note" role="status"><p>${esc(E.say)}</p></div>` : ""}
    ${editing ? storyForm(st) : AI.open ? aiPanel() : `<p class="tools"><button class="btn main" data-ai-open>${esc(txt("ai.open"))}</button><button class="btn" data-s-new>${esc(txt("stories.add"))}</button></p>`}
    ${all.length ? `<h2 class="gap">${esc(txt("stories.matrix"))}</h2>${matrix}<p class="small soft">${esc(txt("stories.known"))}</p><div class="shares gap">${all.map(storyCard).join("")}</div>` : ""}`;
}
function saveStory() {
  const v = formValue();
  if (!v.title) { E.say = txt("stories.empty"); return drawStories(); }
  const id = E.id || newId(), was = storyOf(E.id), changed = was && (was.number !== v.number || was.a !== v.a);
  vaultPut(id, v);
  if (changed) restartKnown([id, ...usedFor(id).map((qid) => `${qid}-aloud`)]);
  Object.assign(E, { id: null, sure: "", say: changed && knownNow()[id] ? txt("stories.restarted") : txt("stories.saved") });
  drawStories();
  $(`b-${id}`)?.scrollIntoView({ block: "nearest" });
}
$("stories").addEventListener("click", (e) => {
  const on = (name) => e.target.closest(`[data-${name}]`);
  if (on("ai-copy")) {
    const text = aiPrompt(AI.id);
    return navigator.clipboard.writeText(text).then(() => { Object.assign(AI, { say: txt("ai.copied"), text: "" }); drawStories(); },
      () => { Object.assign(AI, { say: txt("ai.nocopy"), text }); drawStories(); $("ai-prompt")?.select(); });
  }
  if (on("ai-take")) return aiTake($("ai-answer").value);
  if (on("ai-open")) { Object.assign(AI, { open: true, id: on("ai-open").dataset.aiOpen || "", say: "", text: "" }); Object.assign(E, { id: null, say: "", sure: "" }); drawStories(); return $("ai-panel").scrollIntoView({ block: "start" }); }
  if (on("ai-close")) { Object.assign(AI, { open: false, id: "", say: "", text: "" }); return drawStories(); }
  if (on("s-new")) Object.assign(E, { id: "", say: "", sure: "" });
  else if (on("s-edit")) Object.assign(E, { id: on("s-edit").dataset.sEdit, say: "", sure: "" });
  else if (on("s-cancel")) Object.assign(E, { id: null, say: "" });
  else if (on("s-drop")) {
    const id = on("s-drop").dataset.sDrop;
    if (E.sure !== id) Object.assign(E, { sure: id, say: "" });
    else {
      vaultDrop(id);
      vaultPut("fit", Object.fromEntries(Object.entries(fits()).filter(([, x]) => x !== id)));
      Object.assign(E, { sure: "", say: txt("stories.deleted") });
    }
  } else return;
  drawStories();
  (E.id !== null ? $("s-form")?.elements.title : null)?.focus();
});
$("stories").addEventListener("submit", (e) => { if (e.target.id === "s-form") { e.preventDefault(); saveStory(); } });
$("stories").addEventListener("input", (e) => { if (e.target.closest("#s-form")) $("s-hints").innerHTML = hintsView(formValue()); });

/* ---------- faces and questions: what the check asks about every address ---------- */
function face(id) {
  const s = spot(id);
  if (!s) return null;
  const n = s.name;
  if (s.kind === "c") return D.comps[n] && { name: cname(n), ask: txt("ask.compface"), back: () => compBody(n) };
  if (s.kind === "strong") return D.comps[n] && { name: `${cname(n)}: ${sname("strong")}`, ask: txt("ask.strong", { name: cname(n) }), back: () => strongBody(n) };
  if (s.kind === "level") return D.comps[n] && { name: `${cname(n)}: ${sname("level")}`, ask: txt("ask.level"), back: () => levelBody(n) };
  if (s.kind === "how") return n === "star" ? { name: txt("how.startitle"), ask: txt("ask.starpart"), back: starHow } : n === "flags" ? { name: txt("how.flagstitle"), ask: txt("ask.flagkind"), back: flagsHow } : null;
  if (s.kind === "story") { const st = storyOf(id); return st && { name: st.title, ask: txt("ask.storyface"), back: () => notesOf(st) }; }
  return { name: `${title(s.qid)}: ${sname(s.step)}`, ask: txt(`step.${s.step}.ask`), back: () => (s.step === "aloud" ? notesOf(fitOf(s.qid) ?? example(s.qid)) : ownBody(s.qid, s.step)) };
}
function home(id) {
  const s = spot(id);
  if (!s) return "learn";
  if (s.kind === "own" || s.kind === "story") return id;
  if (s.kind === "how") return `${D.path[0]}-${s.name}`;
  return id;                                                     // a competency, what makes it strong, its levels: on the page of competencies
}
const textPick = (title, right, all, text, seed) => ({ kind: "pick", title, right, options: amongFour(right, all.filter((x) => x !== right), seed).map((v) => ({ v, label: text(v), long: true })) });
const namePick = (title, right, all, name, seed) => ({ kind: "pick", title, right, options: amongFour(right, all.filter((x) => x !== right), seed).map((v) => ({ v, label: name(v) })) });
const daily = (list, salt = "") => list[[...salt].reduce((h, c) => h + c.charCodeAt(0), today()) % list.length];
// Telling a story: first its number, when it has one and the page can check it, then aloud, against the notes.
function tell(st) {
  const steps = [];
  if (st.number && /\d/.test(st.number)) steps.push({ kind: "type", title: txt("ask.number", { title: st.title }), right: st.number });
  steps.push({ kind: "aloud", title: txt("ask.aloud", { title: st.title }), seconds: D.section.seconds, reveal: notesOf(st), items: ["s", "a", "r", "l"].map((k) => txt("aloud." + k)) });
  return steps;
}
function question(id) {
  const s = spot(id), f = face(id), seed = id + today(), q = { name: f.name, ask: f.ask, back: f.back }, n = s.name;
  if (s.kind === "c") {
    const lps = D.comps[n].amazon, right = lps[0];
    return { ...q, lead: X.comps[n].what, steps: [namePick(txt("ask.compname"), n, COMPS, cname, seed), ...(right ? [namePick(txt("ask.amazon"), right, LPS.filter((x) => !lps.includes(x) || x === right), (x) => x, seed + "a")] : [])] };
  }
  if (s.kind === "strong") return { ...q, steps: [textPick(txt("ask.strong", { name: cname(n) }), n, COMPS, (c) => X.comps[c].strong.join("; "), seed)] };
  if (s.kind === "level") { const l = daily(LEVELS, id); return { ...q, lead: `${cname(n)}: ${X.comps[n][l]}`, steps: [{ kind: "pick", title: txt("ask.level"), right: l, options: LEVELS.map((v) => ({ v, label: txt("level." + v) })) }] }; }
  if (s.kind === "how" && n === "star") { const qid = daily(D.path, id), k = daily(PARTS, id + "k"); return { ...q, lead: W()[qid].star[k], steps: [{ kind: "pick", title: txt("ask.starpart"), right: k, options: PARTS.map((v) => ({ v, label: txt("part." + v) })) }] }; }
  if (s.kind === "how") { const qid = daily(D.path, id); return { ...q, lead: W()[qid].weak.text, steps: [{ ...namePick(txt("ask.flagkind"), QS[qid].flag, D.flags, (x) => txt(`flag.${x}.name`), seed), why: W()[qid].weak.why }] }; }
  if (s.kind === "story") return { ...q, steps: tell(storyOf(id)) };
  return { ...q, ...ownQuestion(s.qid, s.step, seed) };
}
function ownQuestion(qid, step, seed) {
  const w = W()[qid], text = QS[qid].text, c = QS[qid].marks.filter((m) => m.key === "c"), others = D.path.filter((x) => x !== qid);
  if (step === "ask") return { text, steps: [textPick(txt("ask.ask"), qid, D.path, (x) => W()[x].ask, seed)] };
  if (step === "markers") return { text, steps: [{ kind: "words", title: txt("step.markers.ask"), marks: c, near: QS[qid].marks.filter((m) => m.key === "x"), need: Math.min(2, c.length) }, namePick(txt("ask.comp"), QS[qid].comp, COMPS, cname, seed)] };
  if (step === "story") {
    const mine = fitOf(qid), all = stories();
    if (mine && all.length > 1) return { text, steps: [{ kind: "pick", title: txt("ask.mystory"), right: mine.id, options: amongFour(mine.id, all.map((x) => x.id).filter((x) => x !== mine.id), seed).map((v) => ({ v, label: storyOf(v).title })) }] };
    return { text, steps: [textPick(txt("ask.example"), qid, D.path, (x) => W()[x].star.s, seed)] };
  }
  if (step === "star") { const right = PARTS.map((k) => w.star[k]); return { lead: `“${text}”`, steps: [{ kind: "order", title: txt("ask.star"), right, options: mixUp([...right, w.weak.text], seed) }] }; }
  if (step === "flags") return { lead: `“${text}”`, steps: [{ kind: "pick", title: txt("ask.flags"), right: "weak", why: w.weak.why, options: mixUp([{ v: "weak", label: w.weak.text, long: true }, ...mixUp(PARTS, seed).slice(0, 3).map((k) => ({ v: k, label: w.star[k], long: true }))], seed + "f") }] };
  if (step === "follow") {
    const i = daily([0, 1, 2, 3], qid), f = w.follow[i], other = w.follow[(i + 1) % w.follow.length];
    const steps = [textPick(txt("ask.follow"), qid, D.path, (x) => W()[x].follow[i].q, seed)];
    // Then the answer to it: the strong one, the weak one, and a strong one to another follow-up.
    if (f.answer && f.weakanswer) steps.push({ kind: "pick", title: txt("ask.followanswer", { q: f.q }), right: "good", why: unkeyed(f.answer),
      options: mixUp([{ v: "good", label: unkeyed(f.answer), long: true }, { v: "weak", label: f.weakanswer, long: true }, ...(other.answer ? [{ v: "other", label: unkeyed(other.answer), long: true }] : [])], seed + "a") });
    return { text, steps };
  }
  return { text, steps: tell(fitOf(qid) ?? example(qid)) };
}

/* ---------- routing: every view has an address ---------- */
const VIEWS = { learn: drawLearn, one: drawOne, check: drawCheck, stories: drawStories, comps: drawComps };
const PAGES = { c: "comps", strong: "comps", level: "comps", story: "stories" };
let shown = "";
function route() {
  const id = decodeURIComponent(location.hash.slice(1)) || "learn", s = spot(id), at = id.match(new RegExp(`^(.+)-(${STEPS.join("|")})$`));
  let view = VIEWS[id] ? id : "learn", focus = "";
  if (id.startsWith("sync-")) { offerCode(readCode(id.slice(5))); view = "learn"; }
  else if (QS[id]) { Object.assign(O, { qid: id, step: openStep(id) ?? STEPS[0] }); view = "one"; }
  else if (at && QS[at[1]]) { Object.assign(O, { qid: at[1], step: at[2] }); view = "one"; }      // any step of a question, its own or a shared one
  else if (s && PAGES[s.kind]) { view = PAGES[s.kind]; focus = "b-" + id; }
  else if (s) { location.replace("#" + home(id)); return; }
  if (view !== "one" || P.qid !== O.qid) { clearInterval(P.timer); Object.assign(P, { timer: 0, qid: "", left: 0 }); }
  if (view === "check" && shown !== "check" && (!Q.q || Q.over)) startCheck();
  for (const el of document.querySelectorAll("main>section")) el.classList.toggle("on", el.id === "v-" + view);
  for (const a of document.querySelectorAll("nav a")) a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + (view === "one" ? "learn" : view));
  VIEWS[view]();
  if (focus && $(focus)) { $(focus).querySelector("details").open = true; $(focus).scrollIntoView({ block: "start" }); }
  else if (shown !== view + O.qid + O.step) scrollTo(0, 0);
  shown = view === "one" ? view + O.qid + O.step : view;
  document.title = view === "one" ? `${title(O.qid)}: ${sname(O.step)} | Behavioral` : txt("page.title");
}
addEventListener("hashchange", route);
// Records that came from another device or a copy: the page of stories draws them again.
addEventListener("storage", (e) => { if (e.key === SECTION + ".vault" && $("v-stories").classList.contains("on") && E.id === null) drawStories(); });
route();
