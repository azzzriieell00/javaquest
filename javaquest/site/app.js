{
'use strict';
const DATA = window.JQ_DATA || [];
const ITEMS = DATA.flatMap(m => m.items.map(it => Object.assign(it, { mod: m })));
const BY_ID = Object.fromEntries(ITEMS.map(it => [it.id, it]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').replace(/\r\n/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
const DIFF = { e: 'Easy', m: 'Medium', h: 'Hard' };
const SAMPLES = 2;            // first N tests are visible
const RUN_TIMEOUT_MS = 6000;  // per test, enforced inside the JVM

/* ---------------- progress (localStorage, optional) ---------------- */
const KEY = 'javaquest-progress-v1';
let P = { solved: {}, quiz: {}, drafts: {}, attempts: {}, stdin: {} };
try { Object.assign(P, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage unavailable */ }
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }, 250); };
const isDone = it => it.type === 'code' ? !!P.solved[it.id] : P.quiz[it.id] === it.answer;

/* ---------------- Java syntax highlight (read-only blocks) ---------------- */
const KW = 'abstract|assert|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|private|protected|public|record|return|short|static|super|switch|this|throw|throws|try|var|void|while|true|false|null';
const TOK = new RegExp(String.raw`(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(\d[\d_]*(?:\.\d+)?[LlDdFf]?)\b|\b(` + KW + String.raw`)\b|\b([A-Z]\w*)\b`, 'g');
function hl(code) {
  let out = '', last = 0, m;
  TOK.lastIndex = 0;
  while ((m = TOK.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 'k' : 't';
    out += `<span class="tk-${cls}">${esc(m[0])}</span>`;
    last = TOK.lastIndex;
  }
  return out + esc(code.slice(last));
}
const highlightIn = root => root.querySelectorAll('pre.lc code, pre.cb code').forEach(el => { el.innerHTML = hl(el.textContent); });

/* ---------------- script loader ---------------- */
const loadScript = (src, hideAMD) => new Promise((res, rej) => {
  const s = document.createElement('script');
  const saved = window.define;
  if (hideAMD) window.define = undefined;          // keep Monaco's AMD loader from capturing the script
  s.src = src;
  s.onload = () => { if (hideAMD) window.define = saved; res(); };
  s.onerror = () => { if (hideAMD) window.define = saved; rej(new Error('Could not load ' + src)); };
  document.head.appendChild(s);
});

/* ---------------- Java runtime: CheerpJ 5 (real javac + JVM in WebAssembly) ---------------- */
const RT = { p: null, q: Promise.resolve(), n: 0 };
const TOOL_SRC = window.JQ_TOOL || '';
const TOOL_DIR = '/files/jq/t' + [...TOOL_SRC].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
function pill(state, text) { const p = $('#rtPill'); p.dataset.s = state; p.textContent = text; }
RT.load = () => RT.p || (RT.p = (async () => {
  const t0 = Date.now();
  const tick = setInterval(() => pill('loading', `Java: loading… ${Math.round((Date.now() - t0) / 1000)}s`), 1000);
  pill('loading', 'Java: loading…');
  try {
    if (!window.cheerpjInit) await loadScript('https://cjrtnc.leaningtech.com/5.0/loader.js', true);
    await cheerpjInit({ version: 17, status: 'none' });
    let have = false;
    try { have = (await cjFileBlob(TOOL_DIR + '/Tool.class')).size > 0; } catch (e) {}
    if (!have) {
      pill('loading', 'Java: preparing compiler…');
      cheerpOSAddStringFile('/str/Tool.java', TOOL_SRC);
      const rc = await cheerpjRunMain('com.sun.tools.javac.Main', '', '-d', TOOL_DIR, '/str/Tool.java');
      if (rc !== 0) throw new Error('Bootstrap compile failed (exit ' + rc + ')');
    }
    pill('ready', 'Java 17 ready');
  } catch (e) {
    RT.p = null;
    pill('error', 'Java: unavailable');
    throw e;
  } finally { clearInterval(tick); }
})());

RT.run = (code, cls, inputs) => {
  const job = RT.q.then(async () => {
    await RT.load();
    // /str only supports flat paths: fixed names, overwritten every run
    const id = 'r' + Date.now().toString(36) + (++RT.n);
    cheerpOSAddStringFile('/str/jq_src.txt', code);
    inputs.forEach((inp, i) => cheerpOSAddStringFile(`/str/jq_in${i}.txt`, inp));
    await cheerpjRunMain('Tool', TOOL_DIR, '/str/jq', `/files/${id}`, cls, String(inputs.length), String(RUN_TIMEOUT_MS));
    const blob = await cjFileBlob(`/files/${id}/result.json`);
    return JSON.parse(await blob.text());
  });
  RT.q = job.catch(() => {});
  return job;
};
const mainClass = code => (code.match(/public\s+(?:final\s+)?class\s+([A-Za-z_]\w*)/) || [, 'Main'])[1];

/* ---------------- editor: lightweight Java editor (line numbers, colours, error marks) ---------------- */
// A transparent <textarea> for typing sits over a highlighted <pre>; a gutter shows line numbers.
let ED = null;
const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
function makeEditor(host, value, onChange) {
  if (ED) ED.dispose();
  host.innerHTML = `<div class="ed"><div class="gut" aria-hidden="true"></div><div class="area"><pre class="hlpre" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Java code editor"></textarea></div></div>`;
  const ta = host.querySelector('textarea'), pre = host.querySelector('.hlpre'), gut = host.querySelector('.gut');
  let errors = new Map(), raf = 0;
  ta.value = value;

  const curLine = () => ta.value.slice(0, ta.selectionStart).split('\n').length;
  function render() {
    raf = 0;
    const lines = ta.value.split('\n'), cur = curLine();
    pre.innerHTML = lines.map((l, i) => {
      const n = i + 1, e = errors.get(n);
      return `<div class="ln${e ? ' bad' : ''}${n === cur ? ' cur' : ''}">${hl(l) || ' '}</div>`;
    }).join('') + '<div class="ln pad"> </div>';
    gut.innerHTML = lines.map((_, i) => {
      const n = i + 1, e = errors.get(n);
      return `<div class="${e ? 'bad' : ''}${n === cur ? ' cur' : ''}"${e ? ` title="${esc(e)}"` : ''}>${e ? '●' : ''}${n}</div>`;
    }).join('') + '<div> </div>';
    sync();
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(render); };
  function sync() { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; gut.scrollTop = ta.scrollTop; }

  // insertText keeps the browser's undo stack (Ctrl+Z) working
  function insert(text, selStart, selEnd) {
    if (selStart != null) ta.setSelectionRange(selStart, selEnd);
    if (!document.execCommand || !document.execCommand('insertText', false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  }
  function lineBounds(pos) {
    const v = ta.value, s = v.lastIndexOf('\n', pos - 1) + 1;
    let e = v.indexOf('\n', pos); if (e < 0) e = v.length;
    return [s, e];
  }
  function mapLines(fn) {          // apply fn to every selected line (indent, outdent, comment)
    const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
    const s = lineBounds(a)[0], e = lineBounds(b > a && v[b - 1] === '\n' ? b - 1 : b)[1];
    const block = v.slice(s, e).split('\n');
    const out = fn(block).join('\n');
    insert(out, s, e);
    ta.setSelectionRange(s, s + out.length);
  }

  ta.addEventListener('keydown', e => {
    const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
    const [ls] = lineBounds(a), line = v.slice(ls, a), indent = line.match(/^\s*/)[0];
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) mapLines(ls2 => ls2.map(l => l.replace(/^ {1,4}/, '')));
      else if (a !== b && v.slice(a, b).includes('\n')) mapLines(ls2 => ls2.map(l => '    ' + l));
      else insert('    ');
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const before = v[a - 1], after = v[b];
      if (before === '{' && after === '}') { insert('\n' + indent + '    \n' + indent); ta.setSelectionRange(a + indent.length + 5, a + indent.length + 5); }
      else insert('\n' + indent + (before === '{' ? '    ' : ''));
    } else if (e.key === '}' && /^\s+$/.test(line) && a === b) {
      e.preventDefault();
      insert(line.slice(Math.min(4, line.length)) + '}', ls, a);
    } else if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      mapLines(ls2 => ls2.every(l => /^\s*\/\//.test(l) || !l.trim())
        ? ls2.map(l => l.replace(/^(\s*)\/\/ ?/, '$1'))
        : ls2.map(l => l.replace(/^(\s*)/, '$1// ')));
    } else if (PAIRS[e.key] && !e.ctrlKey && !e.metaKey) {
      const quote = e.key === '"' || e.key === "'";
      if (quote && v[a] === e.key && a === b) { e.preventDefault(); ta.setSelectionRange(a + 1, a + 1); return; }
      if (quote && /\w/.test(v[a - 1] || '')) return;            // don't auto-close it's / don't
      e.preventDefault();
      const sel = v.slice(a, b);
      insert(e.key + sel + PAIRS[e.key]);
      ta.setSelectionRange(a + 1, a + 1 + sel.length);
    } else if ((e.key === ')' || e.key === ']' || e.key === '}') && v[a] === e.key && a === b) {
      e.preventDefault(); ta.setSelectionRange(a + 1, a + 1);     // type over the auto-inserted closer
    } else if (e.key === 'Backspace' && a === b && PAIRS[v[a - 1]] === v[a] && v[a]) {
      e.preventDefault(); insert('', a - 1, a + 1);                // delete an empty pair
    }
  });
  ta.addEventListener('input', () => { if (errors.size) errors = new Map(); onChange(ta.value); schedule(); });
  ta.addEventListener('scroll', sync);
  ['click', 'keyup', 'focus'].forEach(ev => ta.addEventListener(ev, schedule));
  render();

  const ed = {
    get: () => ta.value,
    set: v => { ta.focus(); ta.select(); insert(v); ta.setSelectionRange(0, 0); ta.scrollTop = 0; errors = new Map(); render(); },
    setErrors: list => { errors = new Map(list.map(x => [x.line, x.msg])); render(); },
    goto: n => {
      const lines = ta.value.split('\n'); n = Math.max(1, Math.min(n, lines.length));
      const pos = lines.slice(0, n - 1).reduce((s, l) => s + l.length + 1, 0);
      ta.focus(); ta.setSelectionRange(pos, pos + lines[n - 1].length);
      ta.scrollTop = Math.max(0, (n - 4) * parseFloat(getComputedStyle(ta).lineHeight));
      render();
    },
    dispose: () => { cancelAnimationFrame(raf); host.innerHTML = ''; },
  };
  ED = ed;
  return ed;
}
// "Main.java:5: error: ';' expected" and "at Main.main(Main.java:5)" -> [{line, msg}]
function parseErrors(text, fname) {
  const out = [], re = new RegExp(String.raw`(?:^|\()(?:\S*[\\/])?` + fname.replace('.', '\\.') + String.raw`:(\d+)(?:\)|: (?:error|warning): (.*))`, 'gm');
  let m;
  while ((m = re.exec(text))) if (!out.some(o => o.line === +m[1])) out.push({ line: +m[1], msg: m[2] || 'Exception thrown here' });
  return out;
}
const linkify = (htmlText, fname) => htmlText.replace(new RegExp(fname.replace('.', '\\.') + ':(\\d+)', 'g'), (s, n) => `<a href="#" class="jump" data-line="${n}">${s}</a>`);

/* ---------------- sidebar ---------------- */
const F = { d: 'all', t: 'all', q: '' };
function passes(it) {
  if (F.d !== 'all' && it.diff !== F.d) return false;
  if (F.t === 'code' && it.type !== 'code') return false;
  if (F.t === 'quiz' && it.type !== 'quiz') return false;
  if (F.t === 'todo' && isDone(it)) return false;
  if (F.q && !(it.title + ' ' + it.mod.title).toLowerCase().includes(F.q)) return false;
  return true;
}
function renderNav() {
  const cur = location.hash.slice(1);
  const filtering = F.d !== 'all' || F.t !== 'all' || F.q;
  $('#nav').innerHTML = DATA.map((m, mi) => {
    const items = m.items.filter(passes);
    if (filtering && !items.length) return '';
    const done = m.items.filter(isDone).length;
    const open = filtering || cur === m.id || m.items.some(i => i.id === cur);
    return `<details class="mod"${open ? ' open' : ''}><summary><span class="num">${String(mi + 1).padStart(2, '0')}</span>${esc(m.title)}<span class="cnt${done === m.items.length ? ' done' : ''}">${done}/${m.items.length}</span></summary><ul>
      <li><a class="lessonlink${cur === m.id ? ' cur' : ''}" href="#${m.id}"><span class="ic">DOC</span><span class="t">Lesson</span></a></li>
      ${items.map(it => `<li><a href="#${it.id}"${cur === it.id ? ' class="cur"' : ''}><span class="ic">${it.type === 'code' ? '{ }' : 'QUIZ'}</span><span class="t">${esc(it.title)}</span><span class="dot ${it.diff}" title="${DIFF[it.diff]}"></span><span class="chk">${isDone(it) ? '✓' : ''}</span></a></li>`).join('')}
    </ul></details>`;
  }).join('') || '<p class="loading">No challenges match.</p>';
  const solved = ITEMS.filter(isDone).length;
  $('#progMini').innerHTML = `<span>${solved} / ${ITEMS.length}</span><span class="bar"><i style="width:${(solved / ITEMS.length * 100).toFixed(1)}%"></i></span>`;
}
function bindFilters() {
  const chip = (sel, key, attr) => $(sel).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $(sel).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    F[key] = b.dataset[attr]; renderNav();
  });
  chip('#diffChips', 'd', 'd'); chip('#typeChips', 't', 't');
  $('#search').addEventListener('input', e => { F.q = e.target.value.trim().toLowerCase(); renderNav(); });
  $('#menuBtn').addEventListener('click', () => $('#side').classList.toggle('open'));
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) $('#side').classList.remove('open'); });
}

/* ---------------- pages ---------------- */
const nextOf = it => ITEMS[ITEMS.indexOf(it) + 1];
const prevOf = it => ITEMS[ITEMS.indexOf(it) - 1];
const firstTodo = () => ITEMS.find(i => !isDone(i)) || ITEMS[0];

function ring(stats) {
  const rings = stats.map((s, i) => {
    const r = 92 - i * 22, c = 2 * Math.PI * r, f = s.total ? s.done / s.total : 0;
    return `<circle cx="120" cy="120" r="${r}" fill="none" stroke="var(--panel2)" stroke-width="15"/>
      ${f > 0 ? `<circle cx="120" cy="120" r="${r}" fill="none" stroke="${s.color}" stroke-width="15" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 120 120)"/>` : ''}`;
  }).join('');
  const all = stats.reduce((a, s) => a + s.done, 0), tot = stats.reduce((a, s) => a + s.total, 0);
  return `<svg class="ring" viewBox="0 0 240 240" role="img" aria-label="${all} of ${tot} solved">${rings}
    <text x="120" y="116" text-anchor="middle" font-size="34" font-weight="700" fill="var(--ink)" font-family="IBM Plex Sans, system-ui, sans-serif">${all}</text>
    <text x="120" y="140" text-anchor="middle" font-size="13" fill="var(--mute)" font-family="IBM Plex Sans, system-ui, sans-serif">of ${tot} solved</text></svg>`;
}

function pageHome() {
  const st = ['e', 'm', 'h'].map((d, i) => ({ d, done: ITEMS.filter(x => x.diff === d && isDone(x)).length, total: ITEMS.filter(x => x.diff === d).length, color: ['var(--ok)', 'var(--warn)', 'var(--bad)'][i] }));
  const nCode = ITEMS.filter(i => i.type === 'code').length, nQuiz = ITEMS.length - nCode;
  const next = firstTodo();
  return `<div class="page">
    <div class="hero"><div>
      <h1>Learn Java by writing Java.</h1>
      <p class="lede">${DATA.length} modules, ${nCode} coding challenges and ${nQuiz} quizzes, from <code>Hello</code> to streams and CTF-style crypto. Your code compiles with the real <b>javac</b> and runs on a JVM inside your browser.</p>
      <p><a class="cta" href="#${next.id}">${ITEMS.some(isDone) ? 'Continue' : 'Start'}: ${esc(next.title)} →</a> <a class="cta ghost" href="#playground">Open playground</a></p>
    </div>${ring(st)}</div>
    <div class="statgrid">${st.map(s => `<div class="stat"><b style="color:${s.color}">${s.done}/${s.total}</b><span>${DIFF[s.d]}</span></div>`).join('')}</div>
    <h2>Modules</h2>
    <div class="modgrid">${DATA.map((m, i) => { const d = m.items.filter(isDone).length; return `<a class="modcard" href="#${m.id}"><small>${String(i + 1).padStart(2, '0')} · ${esc(m.level)}</small><div><b>${esc(m.title)}</b></div><small>${d}/${m.items.length} done</small><div class="meter"><i style="width:${d / m.items.length * 100}%"></i></div></a>`; }).join('')}</div>
    <h2>How it works</h2>
    <ul>
      <li><b>Run</b> (Ctrl+Enter) compiles your code and runs it with whatever you type in the <b>Input</b> tab.</li>
      <li><b>Submit</b> (Ctrl+Shift+Enter) runs every test case. The first ${SAMPLES} are visible samples and the rest are hidden.</li>
      <li>Output is compared line by line. Trailing spaces and the final newline are ignored, and everything else must match exactly.</li>
      <li>The reference solution unlocks after you solve a challenge or submit twice. Try the hint first.</li>
      <li>Progress and code drafts are saved in this browser.</li>
    </ul>
    <p class="note">The first Run downloads the Java runtime (a WebAssembly JVM with JDK 17) and caches it, which can take a minute. Runtime: <a href="https://cheerpj.com/">CheerpJ</a> by Leaning Technologies. Every challenge's tests were generated and checked against a reference solution compiled with <code>javac --release 17</code>.</p>
  </div>`;
}

function pageLesson(m) {
  const i = DATA.indexOf(m);
  return `<div class="page"><div class="badges"><span class="badge">Module ${i + 1}</span><span class="badge">${esc(m.level)}</span></div>
    <h1>${esc(m.title)}</h1>${m.lesson}
    <h2>Challenges</h2><div class="modgrid">${m.items.map(it => `<a class="modcard" href="#${it.id}"><small>${it.type === 'code' ? 'Coding' : 'Quiz'} · <span class="badge ${it.diff}">${DIFF[it.diff]}</span></small><div><b>${isDone(it) ? '✓ ' : ''}${esc(it.title)}</b></div></a>`).join('')}</div>
    <div class="navrow">${i > 0 ? `<a class="cta ghost" href="#${DATA[i - 1].id}">← ${esc(DATA[i - 1].title)}</a>` : '<span></span>'}<a class="cta" href="#${m.items[0].id}">Start the challenges →</a></div></div>`;
}

function navRow(it) {
  const p = prevOf(it), n = nextOf(it);
  return `<div class="navrow">${p ? `<a class="cta ghost" href="#${p.id}">← Previous</a>` : '<span></span>'}${n ? `<a class="cta" href="#${n.id}">Next: ${esc(n.title)} →</a>` : ''}</div>`;
}

function pageQuiz(it) {
  const chosen = P.quiz[it.id];
  const answered = chosen != null;
  return `<div class="page"><div class="badges"><span class="badge">${esc(it.mod.title)}</span><span class="badge">Quiz</span><span class="badge ${it.diff}">${DIFF[it.diff]}</span></div>
    <h1>${esc(it.title)}</h1><p>${it.q}</p>
    ${it.code ? `<pre class="cb"><code>${esc(it.code)}</code></pre>` : ''}
    <div class="opts">${it.options.map((o, k) => `<button class="opt${answered && k === it.answer ? ' right' : ''}${answered && k === chosen && k !== it.answer ? ' wrong' : ''}" data-k="${k}"${answered ? ' disabled' : ''}><span class="l">${'ABCD'[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
    <div id="qres">${answered ? quizResult(it, chosen) : ''}</div>
    ${navRow(it)}</div>`;
}
const quizResult = (it, k) => `<p class="verdict ${k === it.answer ? 'pass' : 'fail'}">${k === it.answer ? 'Correct.' : 'Not quite.'}</p><div class="explain">${it.explain}</div>${k !== it.answer ? '<p><button class="btn" id="retry">Try again</button></p>' : ''}`;
function bindQuiz(it) {
  $('#main').querySelector('.opts').addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b || b.disabled) return;
    P.quiz[it.id] = +b.dataset.k; save(); route(); renderNav();
  });
  $('#main').addEventListener('click', e => { if (e.target.id === 'retry') { delete P.quiz[it.id]; save(); route(); renderNav(); } });
}

function pageCode(it) {
  const tries = P.attempts[it.id] || 0, unlocked = P.solved[it.id] || tries >= 2;
  return `<div class="work">
    <section class="prob">
      <div class="badges"><span class="badge">${esc(it.mod.title)}</span><span class="badge ${it.diff}">${DIFF[it.diff]}</span>${P.solved[it.id] ? '<span class="badge e">✓ Solved</span>' : ''}</div>
      <h1>${esc(it.title)}</h1>${it.desc}
      <h2>Samples</h2>
      ${it.tests.slice(0, SAMPLES).map((t, i) => `<div class="tcase"><div><b>Sample ${i + 1}</b></div><div class="cmp" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><b>Input</b><pre>${esc(t.in) || '<span style="color:var(--mute)">(none)</span>'}</pre></div><div><b>Expected output</b><pre>${esc(t.out)}</pre></div></div></div>`).join('')}
      <p class="note">${it.tests.length} tests in total (${Math.max(0, it.tests.length - SAMPLES)} hidden). Your class should be <code>public class Main</code>.</p>
      <details class="box"><summary>Hint</summary><p>${it.hint}</p></details>
      <details class="box" id="solBox"><summary>Reference solution</summary>${unlocked ? `<pre class="cb"><code>${esc(it.sol)}</code></pre><p><button class="btn" id="loadSol">Load into editor</button></p>` : `<p class="lockmsg">Unlocks after you solve this or submit twice (${tries}/2 so far). Read the hint, form a hypothesis, test it with Run.</p>`}</details>
      ${navRow(it)}
    </section>
    ${ideHTML('Main.java', true)}
  </div>`;
}
const ideHTML = (fname, withSubmit) => `<section class="ide">
  <div class="tabbar"><span class="ftab" id="fname">${fname}</span><span class="sp"></span><button class="btn" id="copyBtn">Copy</button><button class="btn" id="resetBtn">Reset</button></div>
  <div id="editor"></div>
  <div class="actions"><button class="btn run" id="runBtn">▶ Run</button>${withSubmit ? '<button class="btn sub" id="subBtn">Submit</button>' : ''}<span class="kbd">Ctrl+Enter run${withSubmit ? ' · Ctrl+Shift+Enter submit' : ''}</span></div>
  <div class="panel"><div class="ptabs" role="tablist"><button data-p="in">Input</button><button data-p="out" class="on">Output</button>${withSubmit ? '<button data-p="tests">Tests</button>' : ''}</div>
    <div class="pbody" id="pIn" hidden><textarea id="stdin" spellcheck="false" placeholder="Type stdin for Run here: one value or line per line, like the console."></textarea></div>
    <div class="pbody" id="pOut"><pre class="out" id="outText"><span class="dim">Press Run to compile and execute your code.</span></pre></div>
    ${withSubmit ? '<div class="pbody" id="pTests" hidden><p class="out dim">Press Submit to run all test cases.</p></div>' : ''}
  </div></section>`;

function showPanel(p) {
  document.querySelectorAll('.ptabs button').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  $('#pIn').hidden = p !== 'in'; $('#pOut').hidden = p !== 'out';
  if ($('#pTests')) $('#pTests').hidden = p !== 'tests';
}

function rtFailMsg(e) {
  return `<span class="err">The Java runtime couldn't start here.</span>\n<span class="dim">${esc(e && e.message || e)}\n\nJavaQuest needs to load the CheerpJ JVM from cjrtnc.leaningtech.com. That works on the deployed site (Vercel) or a local server (python3 -m http.server). It is blocked in some sandboxed previews.\nYou can still copy your code and run it with javac/java on your machine.</span>`;
}

function renderRun(r) {
  if (!r.compiled) return `<span class="err">Compilation failed</span>\n\n${esc(r.compileOutput)}`;
  const t = r.tests[0];
  let s = t.stdout ? esc(t.stdout) : '<span class="dim">(no output)</span>';
  if (t.stderr) s += `\n<span class="err">${esc(t.stderr)}</span>`;
  if (t.status !== 'ok') s += `\n<span class="err">${esc(t.error)}</span>`;
  if (/NoSuchElementException/.test(t.error)) s += `\n<span class="dim">Your program asked for more input than the Input tab has. Add it there and Run again.</span>`;
  return s + `\n\n<span class="dim">Finished in ${t.ms} ms</span>`;
}

function renderTests(it, r) {
  if (!r.compiled) return `<p class="verdict fail">Compilation failed</p><pre class="out err">${esc(r.compileOutput)}</pre>`;
  let pass = 0;
  const rows = r.tests.map((t, i) => {
    const exp = it.tests[i].out, ok = t.status === 'ok' && norm(t.stdout) === norm(exp);
    if (ok) pass++;
    const why = t.status !== 'ok' ? (t.status === 'exception' ? t.error.split('\n')[0] : t.error) : ok ? '' : 'Wrong output';
    const visible = i < SAMPLES;
    return `<div class="tcase"><div><b>${visible ? 'Sample' : 'Hidden test'} ${i + 1}</b><span class="${ok ? 'ok' : 'err'}" style="color:var(--${ok ? 'ok' : 'bad'})">${ok ? 'Passed' : 'Failed'} · ${t.ms} ms</span></div>
      ${!ok && visible ? (d => `<div class="cmp"><div><b>Input</b><pre>${esc(it.tests[i].in)}</pre></div><div><b>Expected</b><pre>${d.exp}</pre></div><div><b>Your output</b><pre>${d.got}</pre></div></div>${d.note && t.status === 'ok' ? `<div class="diffnote">${esc(d.note)}</div>` : ''}`)(diffHTML(exp, t.stdout)) : ''}
      ${!ok ? `<div style="padding:6px 10px" class="out err">${esc(why)}</div>` : ''}</div>`;
  }).join('');
  const all = pass === r.tests.length;
  return `<p class="verdict ${all ? 'pass' : 'fail'}">${all ? 'All tests passed. Challenge solved!' : `${pass} / ${r.tests.length} tests passed`}</p>${rows}`;
}

function bindIDE(key, starter, it) {
  const host = $('#editor');
  const onChange = v => { P.drafts[key] = v; save(); };
  const stdin = $('#stdin');
  stdin.value = P.stdin[key] ?? (it ? it.tests[0].in : '');
  stdin.addEventListener('input', () => { P.stdin[key] = stdin.value; save(); });
  let busy = false;
  const setBusy = b => { busy = b; ['#runBtn', '#subBtn'].forEach(s => { const x = $(s); if (x) x.disabled = b; }); };

  const doRun = async () => {
    if (busy) return; setBusy(true); showPanel('out');
    const out = $('#outText');
    out.innerHTML = `<span class="dim">${RT.p ? 'Compiling and running…' : 'Loading the Java runtime (first time only, may take a minute)…'}</span>`;
    try {
      const code = ED.get(), fname = mainClass(code) + '.java';
      const r = await RT.run(code, mainClass(code), [stdin.value]);
      out.innerHTML = linkify(renderRun(r), fname);
      markErrors(r, fname);
    } catch (e) { out.innerHTML = rtFailMsg(e); }
    setBusy(false);
  };
  const doSubmit = async () => {
    if (busy || !it) return; setBusy(true); showPanel('tests');
    const box = $('#pTests');
    box.innerHTML = `<p class="out dim">${RT.p ? `Running ${it.tests.length} tests…` : 'Loading the Java runtime (first time only)…'}</p>`;
    try {
      const code = ED.get(), fname = mainClass(code) + '.java';
      const r = await RT.run(code, mainClass(code), it.tests.map(t => t.in));
      box.innerHTML = linkify(renderTests(it, r), fname);
      markErrors(r, fname);
      const solved = r.compiled && r.tests.every((t, i) => t.status === 'ok' && norm(t.stdout) === norm(it.tests[i].out));
      P.attempts[it.id] = (P.attempts[it.id] || 0) + 1;
      if (solved) P.solved[it.id] = true;
      save(); renderNav();
      if (solved || P.attempts[it.id] === 2) refreshSolution(it);
    } catch (e) { box.innerHTML = `<pre class="out">${rtFailMsg(e)}</pre>`; }
    setBusy(false);
  };
  makeEditor(host, P.drafts[key] ?? starter, onChange);
  $('#runBtn').onclick = doRun;
  if ($('#subBtn')) $('#subBtn').onclick = doSubmit;
  $('#resetBtn').onclick = () => { if ($('#resetBtn').dataset.armed) { ED.set(starter); delete P.drafts[key]; save(); $('#resetBtn').textContent = 'Reset'; delete $('#resetBtn').dataset.armed; } else { $('#resetBtn').textContent = 'Click again to reset'; $('#resetBtn').dataset.armed = 1; setTimeout(() => { const b = $('#resetBtn'); if (b) { b.textContent = 'Reset'; delete b.dataset.armed; } }, 3000); } };
  $('#copyBtn').onclick = async () => { try { await navigator.clipboard.writeText(ED.get()); $('#copyBtn').textContent = 'Copied'; } catch (e) { $('#copyBtn').textContent = 'Copy failed'; } setTimeout(() => { const b = $('#copyBtn'); if (b) b.textContent = 'Copy'; }, 1500); };
  document.querySelector('.ptabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showPanel(b.dataset.p); });
  KEYS.run = doRun; KEYS.submit = doSubmit;
  RT.load().catch(() => {});   // warm up the JVM in the background
}
function markErrors(r, fname) {
  if (!ED) return;
  const text = !r.compiled ? r.compileOutput : (r.tests.find(t => t.status === 'exception') || {}).error || '';
  ED.setErrors(parseErrors(text, fname));
}
// Line-by-line comparison: green = matches, red = wrong, grey = missing
function diffHTML(exp, got) {
  const E = norm(exp).split('\n'), G = norm(got).split('\n');
  const n = Math.max(E.length, G.length);
  let first = -1;
  const e = [], g = [];
  for (let i = 0; i < n; i++) {
    const ok = E[i] === G[i];
    if (!ok && first < 0) first = i;
    e.push(i < E.length ? `<span class="dl ${ok ? 'same' : 'want'}">${esc(E[i]) || ' '}</span>` : '');
    g.push(i < G.length ? `<span class="dl ${ok ? 'same' : 'wrong'}">${esc(G[i]) || ' '}</span>` : `<span class="dl miss">(missing line)</span>`);
  }
  const show = s => s === undefined ? '(nothing)' : JSON.stringify(s);
  const note = first < 0 ? '' : `Line ${first + 1}: expected ${show(E[first])} but got ${show(G[first])}`;
  return { exp: e.join(''), got: g.join(''), note };
}
function refreshSolution(it) {
  const box = $('#solBox'); if (!box) return;
  box.innerHTML = `<summary>Reference solution</summary><pre class="cb"><code>${esc(it.sol)}</code></pre><p><button class="btn" id="loadSol">Load into editor</button></p>`;
  highlightIn(box); bindSol(it);
}
function bindSol(it) { const b = $('#loadSol'); if (b) b.onclick = () => { ED.set(it.sol); P.drafts[it.id] = it.sol; save(); }; }

const PLAYGROUND = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter your name: ");
        String name = sc.nextLine();
        System.out.println("Hello, " + name + "! Welcome to the JavaQuest playground.");
    }
}`;
function pagePlay() {
  return `<div class="work"><section class="prob"><h1>Playground</h1>
    <p class="lede">A scratchpad for experiments: any Java 17 code, one file. Put stdin in the <b>Input</b> tab and press Run.</p>
    <p>Ideas to try:</p><ul><li>Break things on purpose and read the compiler errors.</li><li>Print <code>Integer.MAX_VALUE + 1</code>, <code>0.1 + 0.2</code>, <code>(int) 3.99</code>, <code>'a' + 'b'</code>.</li><li>Paste an old lab exercise and add input validation.</li></ul>
    <p class="note">The public class can have any name. JavaQuest saves the file with the matching name.</p></section>
    ${ideHTML('Main.java', false)}</div>`;
}

/* ---------------- router ---------------- */
const KEYS = { run: null, submit: null };
function route() {
  const id = location.hash.slice(1);
  const main = $('#main');
  KEYS.run = KEYS.submit = null;
  if (ED) { ED.dispose(); ED = null; }
  let it = BY_ID[id], mod = DATA.find(m => m.id === id);
  if (id === 'playground') {
    main.innerHTML = pagePlay();
    bindIDE('playground', PLAYGROUND, null);
    $('#stdin').value = P.stdin.playground ?? 'Rance';
    const watchName = () => { const f = $('#fname'); if (f && ED) f.textContent = mainClass(ED.get()) + '.java'; };
    $('#editor').addEventListener('keyup', watchName);
  } else if (it && it.type === 'code') {
    main.innerHTML = pageCode(it); bindIDE(it.id, it.starter, it); bindSol(it);
  } else if (it) { main.innerHTML = pageQuiz(it); bindQuiz(it); }
  else if (mod) main.innerHTML = pageLesson(mod);
  else main.innerHTML = pageHome();
  highlightIn(main);
  main.scrollTop = 0; window.scrollTo(0, 0);
  const cur = document.querySelector('#nav a.cur'); document.querySelectorAll('#nav a.cur').forEach(a => a.classList.remove('cur'));
  document.querySelectorAll('#nav a').forEach(a => { if (a.getAttribute('href') === '#' + id) a.classList.add('cur'); });
  if (cur && !document.querySelector('#nav a.cur')) renderNav();
  const name = it ? it.title : mod ? mod.title : id === 'playground' ? 'Playground' : '';
  document.title = name ? name + ' · JavaQuest' : 'JavaQuest';
}
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.key !== 'Enter') return;
  const f = e.shiftKey ? KEYS.submit : KEYS.run;
  if (f) { e.preventDefault(); f(); }
});
document.addEventListener('click', e => {
  const j = e.target.closest('a.jump'); if (!j) return;
  e.preventDefault(); if (ED) ED.goto(+j.dataset.line);
});
window.addEventListener('hashchange', () => { route(); renderNav(); });
bindFilters(); renderNav(); route();
}
