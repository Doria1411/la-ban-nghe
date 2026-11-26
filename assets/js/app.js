import {
  RIASEC, RIASEC_ORDER, HOLLAND_ITEMS, HOLLAND_SCALE,
  BIG5, BIG5_ORDER, BIG5_ITEMS, BIG5_SCALE,
  ABILITIES, ABILITY_SCALE, WORK_STYLES, KNOWLEDGE_VI,
} from './data/questions.js';
import { JOBS, GROUPS, PATHS } from './data/jobs.js';
import { SOURCES, MARKET, ACCESSED } from './data/sources.js';
import { scoreHolland, scoreBig5, scoreAbilities, rankJobs, fitJob, jobAbilityAreas } from './scoring.js';

/* ================= tiện ích ================= */
const CDN = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (p, size = 48, alt = '') => `<img class="emoji" src="${CDN}${encodeURI(p)}" width="${size}" height="${size}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const app = $('#app');
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const OUTLOOK = {
  tang: 'Nhu cầu tăng',
  giam: 'Đang thu hẹp',
  tron: 'Tín hiệu trái chiều',
  on: 'Chưa có tín hiệu rõ',
};
const badge = (o) => `<span class="badge ${o}">${OUTLOOK[o]}</span>`;
const letter = (l) => `<span class="letter" style="--c:var(--hl-${l})">${l}</span>`;
const codeChips = (code) => code.split('').map((l) => `<span class="chip">${letter(l)}${RIASEC[l].name}</span>`).join('');
const srcTag = (key, url) => {
  const s = SOURCES[key];
  if (!s) return '';
  return `<a class="src" href="${esc(url || s.url)}" target="_blank" rel="noopener" title="${esc(s.title)}">${esc(s.short)}</a>`;
};
const jobById = Object.fromEntries(JOBS.map((j) => [j.id, j]));

/* ================= lưu trữ (chỉ trên máy người dùng) ================= */
const KEY = 'labannghe:v1';
let state = { holland: {}, big5: {}, abilities: {} };
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (saved && typeof saved === 'object') state = { ...state, ...saved };
} catch (e) { /* bỏ qua: trình duyệt chặn lưu trữ */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* bỏ qua */ }
}
function profile() {
  return {
    holland: scoreHolland(state.holland),
    big5: scoreBig5(state.big5),
    abilities: scoreAbilities(state.abilities),
  };
}
const answeredCount = (kind) => Object.keys(state[kind] || {}).length;

/* ================= giao diện sáng/tối ================= */
function isDark() {
  const t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}
$('#themeBtn').addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('labannghe:theme', next); } catch (e) { /* bỏ qua */ }
});

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

/* ================= điều hướng ================= */
function parseHash() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, query] = h.split('?');
  return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(query || '') };
}

function render() {
  const { parts, params } = parseHash();
  let view;
  const [a, b] = parts;
  if (!a) view = viewHome();
  else if (a === 'test' && b === 'so-thich') view = viewTest('holland');
  else if (a === 'test' && b === 'tinh-cach') view = viewTest('big5');
  else if (a === 'test' && b === 'nang-luc') view = viewAbilities();
  else if (a === 'ket-qua') view = viewResults();
  else if (a === 'nghe' && b) view = viewJob(b);
  else if (a === 'nghe') view = viewCatalog(params);
  else if (a === 'thi-truong') view = viewMarket();
  else if (a === 'doc-so-lieu') view = viewReading();
  else if (a === 'phuong-phap') view = viewMethod();
  else view = viewNotFound();

  document.title = view.title ? `${view.title} · La Bàn Nghề` : 'La Bàn Nghề';
  $$('.nav a').forEach((el) => {
    if (el.dataset.nav === view.nav) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  app.innerHTML = view.html;
  if (view.mount) view.mount();
  if (!view.keepScroll) window.scrollTo({ top: 0, behavior: 'instant' });
}
window.addEventListener('hashchange', render);

/* ================= TRANG ĐẦU ================= */
function testStatus(kind, total) {
  const n = answeredCount(kind);
  if (n >= total) return '<span class="status done">Đã xong</span>';
  if (n === 0) return '<span class="status">Chưa làm</span>';
  return `<span class="status">Đang làm: ${n}/${total}</span><div class="progress-mini" aria-hidden="true"><span style="width:${Math.round((n / total) * 100)}%"></span></div>`;
}

function answerSheet() {
  // Ví dụ một phiếu đã tô: mã I-A-S.
  const demo = { R: 2, I: 5, A: 4, S: 4, E: 2, C: 1 };
  const rows = RIASEC_ORDER.map((t, r) => {
    const bubbles = [1, 2, 3, 4, 5].map((v) => {
      const on = v === demo[t];
      return `<span class="sb${on ? ' on' : ''}" style="--c:var(--hl-${t});--d:${0.25 + r * 0.14}s">${v}</span>`;
    }).join('');
    return `<div class="sheet-row"><b>${t}</b><div class="sheet-bubbles" aria-hidden="true">${bubbles}</div></div>`;
  }).join('');
  return `<figure class="sheet" aria-label="Minh họa phiếu trả lời đã tô, ra mã sở thích I, A, S">
    <div class="sheet-title"><span>Phiếu trả lời</span><span>Không có đáp án sai</span></div>
    ${rows}
    <figcaption class="sheet-foot hand">Ví dụ: tô nhiều nhất ở I, A, S → mã sở thích <b>IAS</b>.</figcaption>
  </figure>`;
}

function viewHome() {
  const tests = [
    { href: '#/test/so-thich', emoji: 'Compass/3D/compass_3d.png', title: 'Bài 1. Sở thích nghề nghiệp', desc: '48 câu, khoảng 6 phút. Bạn thích làm những việc gì, theo 6 nhóm của mô hình Holland.', status: testStatus('holland', HOLLAND_ITEMS.length) },
    { href: '#/test/tinh-cach', emoji: 'Thought balloon/3D/thought_balloon_3d.png', title: 'Bài 2. Tính cách', desc: '50 câu, khoảng 7 phút. Năm đặc điểm tính cách Big Five: điểm mạnh và điều nên để ý.', status: testStatus('big5', BIG5_ITEMS.length) },
    { href: '#/test/nang-luc', emoji: 'Flexed biceps/Default/3D/flexed_biceps_3d_default.png', title: 'Bài 3. Năng lực tự đánh giá', desc: '12 lĩnh vực, khoảng 2 phút. Bạn tự thấy mình mạnh, yếu ở đâu.', status: testStatus('abilities', ABILITIES.length) },
  ];
  const f = MARKET.facts;
  const notes = [f[0], f[2], f[4], f[5]].map((x) => `<div class="mn"><div class="v">${x.value}${x.unit ? `<small>${x.unit}</small>` : ''}</div><div><p>${x.label}</p>${srcTag(x.src)}</div></div>`).join('');
  return {
    nav: 'home', title: '',
    html: `<section class="page"><div class="wrap">
      <div class="hero fade-in">
        <div>
          <span class="eyebrow">dành cho học sinh lớp 10–12</span>
          <h1>Bạn hợp với <span class="hl">nghề gì?</span></h1>
          <p class="lead">Ba bài trắc nghiệm ngắn, không có đáp án sai. Làm xong, bạn xem ${JOBS.length} nghề kèm lương, xu hướng tăng hay giảm, và nguồn số liệu để tự kiểm tra lại.</p>
          <div class="btn-row">
            <a class="btn" href="#/test/so-thich">Bắt đầu bài 1: Sở thích</a>
            <a class="btn ghost" href="#/nghe">Xem danh mục nghề</a>
          </div>
          <p class="hand">Kết quả chỉ lưu trên máy bạn. Không cần đăng nhập.</p>
        </div>
        <div>${answerSheet()}</div>
      </div>

      <section class="section">
        <div class="section-head"><h2>Ba bài, khoảng 15 phút</h2><p>Làm theo thứ tự nào cũng được. Làm càng đủ, gợi ý nghề càng sát với bạn.</p></div>
        <div class="grid g3">${tests.map((t) => `<a class="card test-card" href="${t.href}">${img(t.emoji, 64)}<div><h3>${t.title}</h3><p>${t.desc}</p>${t.status}</div></a>`).join('')}</div>
        <p style="margin-top:16px"><a class="btn small ghost" href="#/ket-qua">Xem kết quả của bạn</a></p>
      </section>

      <section class="section">
        <div class="section-head"><h2>Nói trước cho rõ</h2></div>
        <div class="honest">
          <div class="card"><h3>Trắc nghiệm không chọn nghề thay bạn</h3><p>Bài test chỉ cho biết lúc này bạn thích gì và tự thấy mình mạnh ở đâu. Sở thích ở tuổi 17 vẫn còn đổi. Dùng kết quả để biết nên tìm hiểu kỹ nghề nào, đừng dùng để chốt ngành.</p></div>
          <div class="card"><h3>Con số nào cũng có nguồn</h3><p>Mỗi mức lương, mỗi nhận định tăng hay giảm đều ghi rõ lấy từ đâu. Nghề nào chưa có số liệu đáng tin, app ghi thẳng là chưa có, không tự điền.</p></div>
          <div class="card"><h3>Không lấy MBTI làm gốc</h3><p>MBTI rất phổ biến nhưng là bộ test thương mại và nhiều người làm lại sau vài tuần ra kiểu khác. App dùng Holland và Big Five, hai mô hình được nghiên cứu nhiều hơn. <a href="#/doc-so-lieu">Vì sao?</a></p></div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>Vài con số nên biết trước khi chọn ngành</h2><p>Số liệu chính thức của Cục Thống kê, 9 tháng đầu năm 2026.</p></div>
        <div class="margin-notes">${notes}</div>
        <p style="margin-top:16px"><a class="btn small ghost" href="#/thi-truong">Xem thêm về thị trường lao động</a></p>
      </section>
    </div></section>`,
  };
}

/* ================= BÀI TRẮC NGHIỆM (sở thích, tính cách) ================= */
const TESTS = {
  holland: {
    slug: 'so-thich', title: 'Sở thích nghề nghiệp', items: HOLLAND_ITEMS, scale: HOLLAND_SCALE,
    stem: 'Nếu được làm việc này, bạn thấy thế nào?',
    hint: 'Đừng nghĩ mình có làm được không hay lương cao không. Chỉ hỏi: làm việc này mình có thấy vui không?',
    next: { href: '#/test/tinh-cach', label: 'Làm bài 2: Tính cách' },
  },
  big5: {
    slug: 'tinh-cach', title: 'Tính cách', items: BIG5_ITEMS, scale: BIG5_SCALE,
    stem: 'Câu này đúng với bạn đến mức nào?',
    hint: 'Tả bạn của bây giờ, như bạn thường là, không phải như bạn muốn trở thành.',
    next: { href: '#/test/nang-luc', label: 'Làm bài 3: Năng lực' },
  },
};
const cursor = { holland: null, big5: null };
let keyHandler = null;

function firstUnanswered(kind) {
  const items = TESTS[kind].items;
  for (let i = 0; i < items.length; i++) if (!state[kind][i]) return i;
  return items.length;
}

function viewTest(kind) {
  const T = TESTS[kind];
  if (cursor[kind] === null || cursor[kind] > T.items.length) cursor[kind] = firstUnanswered(kind);
  return {
    nav: 'home', title: T.title,
    html: `<section class="page"><div class="wrap"><div class="test-wrap" id="testRoot"></div></div></section>`,
    mount: () => drawTest(kind),
  };
}

function drawTest(kind) {
  const T = TESTS[kind];
  const root = $('#testRoot');
  if (!root) return;
  const total = T.items.length;
  const done = answeredCount(kind);
  const i = cursor[kind];

  if (i >= total && done >= total) { drawTestDone(kind); return; }
  const idx = Math.min(i, total - 1);
  const item = T.items[idx];
  const val = state[kind][idx];
  root.innerHTML = `
    <div class="test-top">
      <h1>${T.title}</h1>
      <span class="counter" aria-live="polite">Câu ${idx + 1}/${total}</span>
    </div>
    <div class="bar" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span style="width:${(done / total) * 100}%"></span></div>
    <div class="card qcard fade-in">
      <p class="qstem">${T.stem}</p>
      <p class="qtext" id="qtext">${esc(item.q)}</p>
      <div class="options" role="radiogroup" aria-labelledby="qtext">
        ${T.scale.map((s) => `<button type="button" class="opt" role="radio" aria-checked="${val === s.v}" data-v="${s.v}"><span class="bub"><span>${s.v}</span></span>${s.label}</button>`).join('')}
      </div>
    </div>
    <div class="test-nav">
      <button type="button" class="linkbtn" id="prevBtn" ${idx === 0 ? 'disabled style="visibility:hidden"' : ''}>← Câu trước</button>
      <span class="kbd-hint">Phím <kbd>1</kbd>–<kbd>5</kbd> để chọn nhanh</span>
      <button type="button" class="linkbtn" id="nextBtn" ${val ? '' : 'disabled style="visibility:hidden"'}>Câu sau →</button>
    </div>
    <p class="hand" style="margin-top:18px">${T.hint}</p>`;

  const choose = (v) => {
    state[kind][idx] = v;
    save();
    $$('.opt', root).forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.v) === v)));
    const go = () => {
      // Câu tiếp theo chưa trả lời, ưu tiên phía sau câu hiện tại.
      let n = idx + 1;
      while (n < total && state[kind][n]) n++;
      if (n >= total) n = firstUnanswered(kind);
      cursor[kind] = n;
      drawTest(kind);
    };
    if (reduceMotion()) go(); else setTimeout(go, 260);
  };
  $$('.opt', root).forEach((b) => b.addEventListener('click', () => choose(Number(b.dataset.v))));
  $('#prevBtn', root)?.addEventListener('click', () => { cursor[kind] = Math.max(0, idx - 1); drawTest(kind); });
  $('#nextBtn', root)?.addEventListener('click', () => { cursor[kind] = Math.min(total, idx + 1); drawTest(kind); });

  if (keyHandler) document.removeEventListener('keydown', keyHandler);
  keyHandler = (e) => {
    if (!$('#testRoot') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (['1', '2', '3', '4', '5'].includes(e.key)) { e.preventDefault(); choose(Number(e.key)); }
    else if (e.key === 'ArrowLeft' && idx > 0) { cursor[kind] = idx - 1; drawTest(kind); }
    else if (e.key === 'ArrowRight' && state[kind][idx]) { cursor[kind] = Math.min(total, idx + 1); drawTest(kind); }
  };
  document.addEventListener('keydown', keyHandler);
}

function drawTestDone(kind) {
  const T = TESTS[kind];
  const root = $('#testRoot');
  const p = profile();
  let summary = '';
  if (kind === 'holland' && p.holland) {
    summary = `<p>Mã sở thích của bạn:</p><div class="code-big" style="justify-content:center">${p.holland.code.split('').map((l) => `<span class="cb" style="--c:var(--hl-${l})">${l}</span>`).join('')}</div>
      <p class="muted">${p.holland.code.split('').map((l) => RIASEC[l].full).join(' · ')}</p>`;
  } else if (kind === 'big5' && p.big5) {
    const top = BIG5_ORDER.slice().sort((a, b) => Math.abs(p.big5.show[b] - 50) - Math.abs(p.big5.show[a] - 50))[0];
    summary = `<p>Đặc điểm nổi bật nhất: <b>${p.big5.show[top] >= 50 ? BIG5[top].name : BIG5[top].lowName}</b>.</p>`;
  }
  root.innerHTML = `<div class="card done-card fade-in">
      ${img('Party popper/3D/party_popper_3d.png', 96)}
      <h1 style="font-size:clamp(1.7rem,4vw,2.4rem)">Xong bài ${T.title.toLowerCase()}</h1>
      ${summary}
      <div class="btn-row" style="justify-content:center;margin-top:18px">
        <a class="btn" href="#/ket-qua">Xem kết quả đầy đủ</a>
        <a class="btn ghost" href="${T.next.href}">${T.next.label}</a>
      </div>
      <p style="margin-top:18px"><button type="button" class="linkbtn" id="redo">Làm lại bài này</button></p>
    </div>`;
  $('#redo', root).addEventListener('click', () => {
    if (!window.confirm('Xóa câu trả lời của bài này và làm lại từ đầu?')) return;
    state[kind] = {};
    save();
    cursor[kind] = 0;
    drawTest(kind);
  });
}

/* ================= BÀI NĂNG LỰC ================= */
function viewAbilities() {
  const rows = ABILITIES.map((a, i) => {
    const val = state.abilities[i];
    return `<div class="card ab-row" data-i="${i}">
      <div class="ab-head">${img(a.emoji, 44)}</div>
      <div><h3 id="ab-${i}">${a.name}</h3><p>${a.hint}</p></div>
      <div class="ab-opts" role="radiogroup" aria-labelledby="ab-${i}">
        ${ABILITY_SCALE.map((s) => `<button type="button" class="opt" role="radio" aria-checked="${val === s.v}" data-v="${s.v}"><span class="bub"><span>${s.v}</span></span>${s.label}</button>`).join('')}
      </div>
    </div>`;
  }).join('');
  return {
    nav: 'home', title: 'Năng lực tự đánh giá',
    html: `<section class="page"><div class="wrap"><div class="test-wrap" style="max-width:980px">
      <div class="test-top"><h1>Năng lực tự đánh giá</h1><span class="counter" id="abCount"></span></div>
      <p class="lead">So với các bạn cùng lớp, bạn thấy mình ở mức nào trong từng lĩnh vực? Nhớ đến điểm số, nhưng cũng nhớ đến những việc bạn làm tốt ngoài giờ học.</p>
      <div class="ab-list">${rows}</div>
      <div class="btn-row" style="margin-top:22px"><a class="btn" href="#/ket-qua" id="abDone">Xem kết quả</a><button type="button" class="linkbtn" id="abReset">Chọn lại từ đầu</button></div>
      <p class="hand" style="margin-top:14px">Đây là bạn tự chấm, nên dễ chấm quá cao hoặc quá thấp. Thử hỏi thêm thầy cô hoặc bạn thân xem họ có đồng ý không.</p>
    </div></div></section>`,
    mount: () => {
      const upd = () => { $('#abCount').textContent = `Đã chọn ${answeredCount('abilities')}/${ABILITIES.length}`; };
      upd();
      $$('.ab-row').forEach((row) => {
        const i = Number(row.dataset.i);
        $$('.opt', row).forEach((b) => b.addEventListener('click', () => {
          state.abilities[i] = Number(b.dataset.v);
          save();
          $$('.opt', row).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
          upd();
        }));
      });
      $('#abReset').addEventListener('click', () => {
        if (!window.confirm('Xóa các lựa chọn năng lực?')) return;
        state.abilities = {};
        save();
        render();
      });
    },
  };
}

/* ================= KẾT QUẢ ================= */
function hexSVG(pct) {
  const cx = 170, cy = 165, R = 118;
  const ang = { R: -120, I: -60, A: 0, S: 60, E: 120, C: 180 };
  const pt = (t, r) => {
    const a = (ang[t] * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const ring = (f) => RIASEC_ORDER.map((t) => pt(t, R * f).map((n) => n.toFixed(1)).join(',')).join(' ');
  const poly = RIASEC_ORDER.map((t) => pt(t, R * Math.max(0.04, pct[t] / 100)).map((n) => n.toFixed(1)).join(',')).join(' ');
  const axes = RIASEC_ORDER.map((t) => { const [x, y] = pt(t, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="stroke:var(--line);stroke-width:1.2"/>`; }).join('');
  const labels = RIASEC_ORDER.map((t) => {
    const [x, y] = pt(t, R + 26);
    return `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" style="fill:var(--hl-${t});stroke:var(--hl-text);stroke-width:1.5"/>
      <text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" style="font-family:var(--f-display);font-weight:800;font-size:15px;fill:var(--hl-text)">${t}</text></g>`;
  }).join('');
  const dots = RIASEC_ORDER.map((t) => { const [x, y] = pt(t, R * Math.max(0.04, pct[t] / 100)); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" style="fill:var(--hl-${t});stroke:var(--ink);stroke-width:2"/>`; }).join('');
  return `<svg viewBox="0 0 340 330" role="img" aria-label="Lục giác Holland: ${RIASEC_ORDER.map((t) => `${RIASEC[t].name} ${pct[t]}`).join(', ')}">
    ${[0.25, 0.5, 0.75, 1].map((f) => `<polygon points="${ring(f)}" style="fill:none;stroke:var(--line);stroke-width:${f === 1 ? 1.8 : 1}${f < 1 ? ';stroke-dasharray:3 4' : ''}"/>`).join('')}
    ${axes}
    <polygon points="${poly}" style="fill:color-mix(in srgb, var(--ink) 14%, transparent);stroke:var(--ink);stroke-width:2.5;stroke-linejoin:round"/>
    ${dots}${labels}
  </svg>`;
}

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const joinVi = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} và ${arr[arr.length - 1]}`);
function whyText(why) {
  const out = [];
  why.forEach((w) => {
    if (w.kind === 'h') out.push(`hợp sở thích ${joinVi(w.letters.map((l) => RIASEC[l].name))}`);
    if (w.kind === 'a') out.push(`cần ${joinVi(w.ids.slice(0, 3).map((id) => ABILITIES.find((a) => a.id === id).short))}, những mảng bạn tự chấm từ mức khá`);
    if (w.kind === 'w') out.push(`đòi hỏi ${joinVi(w.styles.slice(0, 2).map((s) => WORK_STYLES[s].vi.toLowerCase()))}, khớp tính cách của bạn`);
  });
  return out.length ? out.join(' · ') : '';
}

function matchRow(job, fit) {
  return `<a class="card match" href="#/nghe/${job.id}">
    ${img(job.emoji, 52)}
    <div><h3>${job.name}</h3><div class="chips">${badge(job.outlook)}${codeChips(job.code)}</div>${fit.why.length ? `<p class="why">${cap(whyText(fit.why))}.</p>` : ''}</div>
    <div class="fit">${fit.score}<small>điểm phù hợp</small></div>
  </a>`;
}

function viewResults() {
  const p = profile();
  const has = p.holland || p.big5 || p.abilities;
  if (!has) {
    return {
      nav: 'ket-qua', title: 'Kết quả',
      html: `<section class="page"><div class="wrap"><div class="card empty">
        ${img('Spiral notepad/3D/spiral_notepad_3d.png', 88)}
        <h1 style="font-size:clamp(1.8rem,4vw,2.6rem)">Chưa có kết quả</h1>
        <p class="lead" style="margin:0 auto 20px">Làm ít nhất một bài trắc nghiệm để xem kết quả. Bài sở thích quan trọng nhất cho việc gợi ý nghề.</p>
        <div class="btn-row" style="justify-content:center"><a class="btn" href="#/test/so-thich">Làm bài 1: Sở thích</a><a class="btn ghost" href="#/nghe">Xem danh mục nghề</a></div>
      </div></div></section>`,
    };
  }

  const pending = [];
  if (!p.holland) pending.push(`<a href="#/test/so-thich">bài sở thích</a> (${answeredCount('holland')}/${HOLLAND_ITEMS.length})`);
  if (!p.big5) pending.push(`<a href="#/test/tinh-cach">bài tính cách</a> (${answeredCount('big5')}/${BIG5_ITEMS.length})`);
  if (!p.abilities) pending.push(`<a href="#/test/nang-luc">bài năng lực</a> (${answeredCount('abilities')}/${ABILITIES.length})`);

  /* Nghề phù hợp */
  let jobsHTML = '';
  if (p.holland || p.abilities) {
    const ranked = rankJobs(JOBS, p);
    const top = ranked.slice(0, 12);
    const shrinking = top.filter((x) => x.job.outlook === 'giam').length;
    jobsHTML = `<section class="section">
      <div class="section-head"><h2>Nghề nên tìm hiểu trước</h2><p>12 nghề có điểm phù hợp cao nhất trong ${JOBS.length} nghề. Điểm chỉ để sắp xếp, không phải tỉ lệ thành công.</p></div>
      <div class="match-list">${top.map((x) => matchRow(x.job, x.fit)).join('')}</div>
      ${shrinking ? `<p class="remark"><b>Để ý:</b> ${shrinking} nghề trong danh sách đang có dấu hiệu thu hẹp. Hợp sở thích vẫn là lý do tốt để tìm hiểu, nhưng nên xem kỹ phần bằng chứng và các nghề gần nó.</p>` : ''}
      <p style="margin-top:16px"><a class="btn small ghost" href="#/nghe?sap=phuhop">Xem cả ${JOBS.length} nghề, xếp theo độ phù hợp</a></p>
    </section>`;
  }

  /* Sở thích */
  let hollandHTML = '';
  if (p.holland) {
    const h = p.holland;
    const bars = RIASEC_ORDER.slice().sort((a, b) => h.pct[b] - h.pct[a]).map((t) => `<div class="hbar"><span>${letter(t)} ${RIASEC[t].name}</span><div class="track"><span style="width:${h.pct[t]}%;--c:var(--hl-${t})"></span></div><b>${h.pct[t]}</b></div>`).join('');
    const flat = h.spread < 25;
    const types = h.ranked.slice(0, 3).map((t) => `<div class="card type-card">${img(RIASEC[t].emoji, 52)}<div>
      <h3>${letter(t)} ${RIASEC[t].full}</h3>
      <p>${RIASEC[t].like}</p>
      <p class="muted" style="margin:0 0 8px">Nơi làm việc thường gặp: ${RIASEC[t].place}</p>
      <a class="src" style="border:0" href="#/nghe?ma=${t}">Xem các nghề có chữ ${t} đứng đầu</a>
    </div></div>`).join('');
    hollandHTML = `<section class="section">
      <div class="section-head"><h2>Sở thích nghề nghiệp</h2><p>Theo mô hình Holland (RIASEC). Điểm 0–100 cho biết bạn thích các việc của mỗi nhóm đến đâu, không so với người khác.</p></div>
      <div class="hex-wrap"><div class="hex">${hexSVG(h.pct)}</div><div><div class="hbars">${bars}</div>
        <p class="muted" style="margin-top:14px;font-size:.95rem">Trên lục giác, hai nhóm càng gần nhau thì càng giống nhau. Ví dụ Nghiên cứu (I) gần Kỹ thuật (R) và Nghệ thuật (A), xa Kinh doanh (E).</p></div></div>
      ${flat ? `<p class="remark"><b>Điểm các nhóm khá sát nhau.</b> Chênh lệch giữa nhóm cao nhất và thấp nhất chỉ ${h.spread} điểm. Điều này thường gặp khi bạn chưa có nhiều trải nghiệm thực tế. Mã ba chữ cái của bạn vì vậy chưa chắc chắn; hãy thử tham gia câu lạc bộ, làm thêm, đi tham quan nơi làm việc rồi làm lại bài sau vài tháng.</p>` : ''}
      ${h.tie ? `<p class="remark"><b>Có hai nhóm bằng điểm nhau</b> ở vị trí thứ ba và thứ tư, nên chữ cái thứ ba trong mã có thể đổi. Hãy đọc cả hai nhóm.</p>` : ''}
      <div class="grid g3 types-top">${types}</div>
      <p class="remark"><b>Giới hạn của bài này:</b> nhóm câu Nghiên cứu (I) trong bộ câu hỏi gốc thiên về sinh học, y học. Nếu bạn mê công nghệ, toán, vật lý mà điểm I không cao, hãy xem thêm bài năng lực và các nghề công nghệ trong danh mục.</p>
    </section>`;
  }

  /* Tính cách */
  let big5HTML = '';
  if (p.big5) {
    const b = p.big5;
    const traits = BIG5_ORDER.map((f) => {
      const d = BIG5[f];
      const L = d[b.lv[f]];
      return `<div class="trait">
        <div class="trait-head">${img(d.emoji, 40)}<h3>${b.lv[f] === 'low' ? d.lowName : (b.lv[f] === 'mid' ? `${d.name}: ở giữa` : d.name)}</h3><span class="score">${b.show[f]}</span></div>
        <div class="scale" aria-hidden="true"><i style="left:${b.show[f]}%"></i></div>
        <div class="scale-labels"><span>${d.lowName}</span><span>${d.name}</span></div>
        <p style="margin:6px 0 0">${L.text}</p>
        <div class="pm"><div class="plus"><h4>Điểm mạnh</h4><ul>${L.plus.map((x) => `<li>${x}</li>`).join('')}</ul></div><div class="minus"><h4>Nên để ý</h4><ul>${L.minus.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
      </div>`;
    }).join('');
    const lowStable = b.show.N <= 30;
    big5HTML = `<section class="section">
      <div class="section-head"><h2>Tính cách</h2><p>Theo mô hình Big Five. Điểm 0–100 là vị trí của bạn trên thang đo, chưa so với học sinh khác vì chưa có dữ liệu chuẩn cho học sinh Việt Nam.</p></div>
      ${traits}
      ${lowStable ? `<p class="remark"><b>Một lời nhắn:</b> nếu bạn thường xuyên thấy buồn, lo âu kéo dài hoặc khó ngủ, hãy nói chuyện với người lớn bạn tin hoặc phòng tư vấn tâm lý của trường. Đây không phải chẩn đoán, chỉ là lời nhắc.</p>` : ''}
      <div class="card mbti" style="margin-top:22px">
        <h3>Nếu quy đổi sang 4 chữ cái kiểu MBTI</h3>
        <p class="letters">${b.mbti}</p>
        <p>Quy đổi gần đúng dựa trên nghiên cứu của McCrae và Costa (1989): Hướng ngoại ↔ E/I, Cởi mở ↔ N/S, Dễ hợp tác ↔ F/T, Tận tâm ↔ J/P. Đặc điểm Ổn định cảm xúc không có trong MBTI. Đây không phải kết quả MBTI chính thức; người có điểm gần 50 có thể rơi vào kiểu khác khi làm lại. <a href="#/doc-so-lieu">Vì sao app không dùng MBTI làm gốc?</a></p>
      </div>
    </section>`;
  }

  /* Năng lực */
  let abHTML = '';
  if (p.abilities) {
    const r = p.abilities.ranked;
    const strong = r.filter((a) => p.abilities.vals[a.id] >= 4);
    const weak = r.filter((a) => p.abilities.vals[a.id] <= 2);
    const chip = (a) => `<span class="chip">${img(a.emoji, 22)} ${a.name} · ${p.abilities.vals[a.id]}/5</span>`;
    abHTML = `<section class="section">
      <div class="section-head"><h2>Năng lực bạn tự đánh giá</h2><p>Dùng để so với kiến thức mà mỗi nghề cần, theo dữ liệu O*NET.</p></div>
      <div class="grid g2">
        <div class="card"><h3>Bạn thấy mình mạnh</h3><div class="chips">${strong.length ? strong.map(chip).join('') : '<span class="muted">Bạn chưa chấm lĩnh vực nào từ mức Khá trở lên.</span>'}</div></div>
        <div class="card"><h3>Bạn thấy mình còn yếu</h3><div class="chips">${weak.length ? weak.map(chip).join('') : '<span class="muted">Không có lĩnh vực nào dưới mức Trung bình.</span>'}</div>
        <p class="muted" style="margin:10px 0 0;font-size:.92rem">Yếu ở một lĩnh vực không có nghĩa là phải tránh nghề đó. Phần lớn kỹ năng luyện được, nhất là khi bạn thích việc đó.</p></div>
      </div>
    </section>`;
  }

  return {
    nav: 'ket-qua', title: 'Kết quả',
    html: `<section class="page"><div class="wrap">
      <span class="eyebrow">kết quả của bạn</span>
      <h1 style="font-size:clamp(2rem,5vw,3.2rem)">${p.holland ? `Mã sở thích <span class="hl" style="--c:var(--hl-${p.holland.ranked[0]})">${p.holland.code}</span>` : 'Kết quả của bạn'}</h1>
      ${p.holland ? `<p class="lead">${p.holland.code.split('').map((l) => RIASEC[l].full).join(' · ')}</p>` : ''}
      ${pending.length ? `<p class="remark no-print"><b>Chưa đủ:</b> bạn còn ${pending.join(', ')}. Gợi ý nghề sẽ sát hơn khi làm đủ.</p>` : ''}
      ${jobsHTML}${hollandHTML}${big5HTML}${abHTML}
      <section class="section no-print"><div class="btn-row">
        <button type="button" class="btn ghost" id="printBtn">In hoặc lưu PDF</button>
        <button type="button" class="linkbtn" id="resetAll">Xóa toàn bộ kết quả trên máy này</button>
      </div></section>
    </div></section>`,
    mount: () => {
      $('#printBtn')?.addEventListener('click', () => window.print());
      $('#resetAll')?.addEventListener('click', () => {
        if (!window.confirm('Xóa toàn bộ câu trả lời của cả 3 bài trên máy này? Không khôi phục lại được.')) return;
        state = { holland: {}, big5: {}, abilities: {} };
        cursor.holland = null; cursor.big5 = null;
        save();
        toast('Đã xóa kết quả');
        render();
      });
    },
  };
}

/* ================= DANH MỤC NGHỀ ================= */
const cat = { q: '', ma: [], nhom: '', xu: '', hoc: '', sap: '' };

function firstSalary(job) {
  const s = job.salary?.[0];
  if (!s) return '<p class="sal">Chưa có khảo sát lương công khai đủ tin cậy.</p>';
  const short = s.text.length > 110 ? s.text.slice(0, 108).replace(/\s+\S*$/, '') + '…' : s.text;
  return `<p class="sal"><b>Lương:</b> ${esc(short)}</p>`;
}

function jobCard(job, fit) {
  return `<a class="card job" href="#/nghe/${job.id}">
    <div class="job-top">${img(job.emoji, 52)}<div><h3>${job.name}</h3>${job.alt ? `<p class="alt">${job.alt}</p>` : ''}</div>${fit ? `<span class="fitpill" title="Điểm phù hợp với bạn">${fit.score}</span>` : ''}</div>
    <div class="chips">${badge(job.outlook)}${job.code.split('').map((l) => letter(l)).join('')}</div>
    <p class="what">${job.what}</p>
    ${firstSalary(job)}
  </a>`;
}

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

function filterJobs(prof) {
  const q = norm(cat.q.trim());
  let list = JOBS.filter((j) => {
    if (q && !norm(`${j.name} ${j.alt || ''} ${j.what} ${j.study}`).includes(q)) return false;
    if (cat.ma.length && !cat.ma.includes(j.code[0])) return false;
    if (cat.nhom && j.group !== cat.nhom) return false;
    if (cat.xu && j.outlook !== cat.xu) return false;
    if (cat.hoc && !j.paths.includes(cat.hoc)) return false;
    return true;
  }).map((j) => ({ job: j, fit: (prof.holland || prof.abilities) ? fitJob(j, prof) : null }));
  if (cat.sap === 'phuhop' && (prof.holland || prof.abilities)) list.sort((a, b) => b.fit.score - a.fit.score);
  else if (cat.sap === 'luong') list.sort((a, b) => (b.job.salary.length && !b.job.salary[0].proxy ? 1 : 0) - (a.job.salary.length && !a.job.salary[0].proxy ? 1 : 0));
  else if (cat.sap === 'ten') list.sort((a, b) => a.job.name.localeCompare(b.job.name, 'vi'));
  return list;
}

function syncCatURL() {
  const p = new URLSearchParams();
  if (cat.q) p.set('q', cat.q);
  if (cat.ma.length) p.set('ma', cat.ma.join(''));
  if (cat.nhom) p.set('nhom', cat.nhom);
  if (cat.xu) p.set('xu', cat.xu);
  if (cat.hoc) p.set('hoc', cat.hoc);
  if (cat.sap) p.set('sap', cat.sap);
  const qs = p.toString();
  history.replaceState(null, '', `#/nghe${qs ? '?' + qs : ''}`);
}

function viewCatalog(params) {
  cat.q = params.get('q') || '';
  cat.ma = (params.get('ma') || '').split('').filter((l) => RIASEC[l]);
  cat.nhom = GROUPS[params.get('nhom')] ? params.get('nhom') : '';
  cat.xu = OUTLOOK[params.get('xu')] ? params.get('xu') : '';
  cat.hoc = PATHS[params.get('hoc')] ? params.get('hoc') : '';
  cat.sap = ['phuhop', 'ten', 'luong'].includes(params.get('sap')) ? params.get('sap') : '';
  const prof = profile();
  const canFit = !!(prof.holland || prof.abilities);
  if (!cat.sap && canFit) cat.sap = 'phuhop';

  const counts = { tang: 0, giam: 0, tron: 0, on: 0 };
  JOBS.forEach((j) => { counts[j.outlook]++; });

  return {
    nav: 'nghe', title: 'Danh mục nghề',
    html: `<section class="page"><div class="wrap">
      <span class="eyebrow">${JOBS.length} nghề, mỗi con số đều có nguồn</span>
      <h1 style="font-size:clamp(2rem,5vw,3.2rem)">Danh mục <span class="hl" style="--c:var(--hl-S)">nghề</span></h1>
      <p class="lead">Mỗi nghề có mô tả công việc thật, con đường học, lương ở Việt Nam (nếu có khảo sát đáng tin) và các bằng chứng về xu hướng. Nhãn xu hướng là tóm tắt; hãy bấm vào nghề để đọc bằng chứng.</p>
      <div class="card filters no-print">
        <div class="filter-row">
          <label class="search"><span class="sr" style="position:absolute;left:-999px">Tìm nghề</span>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <input id="q" type="search" placeholder="Ví dụ: điều dưỡng, logistics, thiết kế" value="${esc(cat.q)}" autocomplete="off">
          </label>
          <select id="sap" aria-label="Sắp xếp">
            ${canFit ? `<option value="phuhop" ${cat.sap === 'phuhop' ? 'selected' : ''}>Phù hợp với bạn nhất</option>` : ''}
            <option value="" ${!cat.sap ? 'selected' : ''}>Theo nhóm ngành</option>
            <option value="ten" ${cat.sap === 'ten' ? 'selected' : ''}>Tên A–Z</option>
            <option value="luong" ${cat.sap === 'luong' ? 'selected' : ''}>Có số liệu lương trước</option>
          </select>
        </div>
        <div class="filter-row"><span class="lbl">Sở thích</span>${RIASEC_ORDER.map((l) => `<button type="button" class="toggle" data-ma="${l}" aria-pressed="${cat.ma.includes(l)}">${letter(l)} ${RIASEC[l].name}</button>`).join('')}</div>
        <div class="filter-row"><span class="lbl">Xu hướng</span>${Object.keys(OUTLOOK).map((k) => `<button type="button" class="toggle" data-xu="${k}" aria-pressed="${cat.xu === k}">${OUTLOOK[k]} (${counts[k]})</button>`).join('')}</div>
        <div class="filter-row"><span class="lbl">Con đường học</span>${Object.keys(PATHS).map((k) => `<button type="button" class="toggle" data-hoc="${k}" aria-pressed="${cat.hoc === k}">${PATHS[k]}</button>`).join('')}</div>
        <div class="filter-row"><span class="lbl">Nhóm ngành</span>
          <select id="nhom" aria-label="Nhóm ngành"><option value="">Tất cả nhóm ngành</option>${Object.entries(GROUPS).map(([k, v]) => `<option value="${k}" ${cat.nhom === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <button type="button" class="linkbtn" id="clear">Bỏ lọc</button>
        </div>
      </div>
      <div class="count-line"><span id="count" aria-live="polite"></span>${canFit ? '' : '<a href="#/test/so-thich">Làm bài sở thích để xếp nghề theo độ phù hợp</a>'}</div>
      <div class="jobs" id="jobs"></div>
    </div></section>`,
    mount: () => {
      const draw = () => {
        const list = filterJobs(prof);
        $('#count').textContent = `Đang hiện ${list.length}/${JOBS.length} nghề`;
        if (!list.length) {
          $('#jobs').innerHTML = `<div class="card empty" style="grid-column:1/-1"><p>Không có nghề nào khớp bộ lọc. Thử bỏ bớt điều kiện.</p><button type="button" class="btn small ghost" id="clear2">Bỏ lọc</button></div>`;
          $('#clear2').addEventListener('click', clearAll);
        } else if (!cat.sap) {
          // Nhóm theo ngành
          $('#jobs').innerHTML = Object.keys(GROUPS).map((g) => {
            const items = list.filter((x) => x.job.group === g);
            if (!items.length) return '';
            return `<h2 style="grid-column:1/-1;margin:18px 0 0;font-size:1.35rem">${GROUPS[g]} <span class="muted" style="font-size:1rem;font-weight:500">· ${items.length}</span></h2>${items.map((x) => jobCard(x.job, x.fit)).join('')}`;
          }).join('');
        } else {
          $('#jobs').innerHTML = list.map((x) => jobCard(x.job, x.fit)).join('');
        }
        syncCatURL();
      };
      const clearAll = () => {
        Object.assign(cat, { q: '', ma: [], nhom: '', xu: '', hoc: '' });
        $('#q').value = ''; $('#nhom').value = '';
        $$('.toggle').forEach((t) => t.setAttribute('aria-pressed', 'false'));
        draw();
      };
      $('#q').addEventListener('input', (e) => { cat.q = e.target.value; draw(); });
      $('#sap').addEventListener('change', (e) => { cat.sap = e.target.value; draw(); });
      $('#nhom').addEventListener('change', (e) => { cat.nhom = e.target.value; draw(); });
      $('#clear').addEventListener('click', clearAll);
      $$('[data-ma]').forEach((b) => b.addEventListener('click', () => {
        const l = b.dataset.ma;
        cat.ma = cat.ma.includes(l) ? cat.ma.filter((x) => x !== l) : [...cat.ma, l];
        b.setAttribute('aria-pressed', String(cat.ma.includes(l)));
        draw();
      }));
      [['xu', 'data-xu'], ['hoc', 'data-hoc']].forEach(([key, attr]) => {
        $$(`[${attr}]`).forEach((b) => b.addEventListener('click', () => {
          const v = b.getAttribute(attr);
          cat[key] = cat[key] === v ? '' : v;
          $$(`[${attr}]`).forEach((x) => x.setAttribute('aria-pressed', String(x.getAttribute(attr) === cat[key])));
          draw();
        }));
      });
      draw();
    },
  };
}

/* ================= CHI TIẾT NGHỀ ================= */
function viewJob(id) {
  const job = jobById[id];
  if (!job) return viewNotFound();
  const prof = profile();
  const fit = (prof.holland || prof.abilities) ? fitJob(job, prof) : null;

  const dirIcon = { '+': ['up', '▲', 'Ủng hộ xu hướng tăng'], '-': ['down', '▼', 'Cho thấy xu hướng giảm'], '~': ['flat', '◆', 'Trung tính hoặc cần lưu ý'] };
  const evHTML = job.ev.map((e) => {
    const [cls, sym, label] = dirIcon[e.d];
    return `<li><span class="dir ${cls}" aria-label="${label}">${sym}</span><div><p>${e.text}</p>${srcTag(e.src)}</div></li>`;
  }).join('');

  const salHTML = job.salary.length
    ? job.salary.map((s) => `<div class="sal-item">${s.proxy ? '<span class="proxy">Số liệu gần đúng, từ nhóm nghề gần nhất</span>' : ''}<p>${s.text}</p>${srcTag(s.src, s.url)}</div>`).join('')
    : `<p>Chưa có khảo sát lương công khai đủ tin cậy cho riêng nghề này ở Việt Nam, nên app không ghi con số. Bạn có thể tra mức lương trong tin tuyển dụng tại <a href="https://www.topcv.vn/tra-cuu-muc-luong-tai-viet-nam" target="_blank" rel="noopener">công cụ tra lương của TopCV</a>, nhưng nhớ rằng đó là lương đăng tuyển.</p>`;

  const areas = jobAbilityAreas(job).map((aid) => ABILITIES.find((a) => a.id === aid));
  const knowledge = (job.k || []).map((k) => KNOWLEDGE_VI[k] || k);
  const styles = (job.w || []).filter((w) => WORK_STYLES[w]);

  const related = JOBS.filter((j) => j.id !== job.id && (j.code[0] === job.code[0] || j.group === job.group))
    .map((j) => ({ j, s: (j.code[0] === job.code[0] ? 2 : 0) + (j.group === job.group ? 1 : 0) + (j.code === job.code ? 1 : 0) }))
    .sort((a, b) => b.s - a.s).slice(0, 4).map((x) => x.j);

  return {
    nav: 'nghe', title: job.name,
    html: `<section class="page"><div class="wrap">
      <a class="back no-print" href="#/nghe">← Danh mục nghề</a>
      <div class="jd-head fade-in">
        ${img(job.emoji, 112, '')}
        <div>
          <span class="eyebrow">${GROUPS[job.group]}</span>
          <h1>${job.name}</h1>
          ${job.alt ? `<p class="lead" style="margin:0">${job.alt}</p>` : ''}
          <div class="jd-meta">${badge(job.outlook)}${codeChips(job.code)}</div>
        </div>
      </div>

      <div class="jd-grid">
        <div class="stack">
          <div class="card"><h2 style="font-size:1.4rem">Công việc là gì</h2><p>${job.what}</p>
            <h3 style="margin-top:14px">Một ngày làm việc thường có</h3><ul class="day">${job.day.map((d) => `<li>${d}</li>`).join('')}</ul></div>

          <div class="card"><h2 style="font-size:1.4rem">Lương ở Việt Nam</h2>${salHTML}
            <p class="muted" style="font-size:.88rem;margin:12px 0 0">Đọc kỹ chú thích: "lương đăng tuyển" là con số doanh nghiệp ghi trong tin tuyển dụng; "trung vị" là mức ở giữa; "lương gộp" là trước khi trừ bảo hiểm, thuế. <a href="#/doc-so-lieu">Cách đọc số lương</a></p></div>

          <div class="card"><h2 style="font-size:1.4rem">Xu hướng: bằng chứng</h2>
            <p style="margin:0">Nhãn: ${badge(job.outlook)}</p>
            <ul class="ev">${evHTML}</ul>
            ${job.note ? `<div class="remark"><b>Nhận xét của La Bàn Nghề:</b> ${job.note}</div>` : ''}
          </div>
        </div>

        <div class="stack">
          ${fit ? `<div class="card fitbox"><h3>Mức phù hợp với bạn</h3><div class="big">${fit.score}<span class="muted" style="font-size:1rem;font-weight:500"> /100</span></div>${fit.why.length ? `<p style="margin:8px 0 0">Nghề này ${whyText(fit.why)}.</p>` : '<p style="margin:8px 0 0" class="muted">Không có điểm trùng nổi bật với kết quả của bạn.</p>'}</div>` : `<div class="card"><h3>Nghề này có hợp với bạn?</h3><p class="muted">Làm bài sở thích để xem điểm phù hợp.</p><a class="btn small" href="#/test/so-thich">Làm bài sở thích</a></div>`}

          <div class="card"><h3>Học gì để vào nghề</h3><div class="chips" style="margin-bottom:8px">${job.paths.map((p) => `<span class="chip plain">${PATHS[p]}</span>`).join('')}</div><p style="margin:0">${job.study}</p></div>

          ${knowledge.length ? `<div class="card"><h3>Kiến thức quan trọng</h3><div class="chips">${knowledge.map((k) => `<span class="chip plain">${k}</span>`).join('')}</div>
            ${areas.length ? `<p class="muted" style="margin:10px 0 0;font-size:.92rem">Ứng với các năng lực: ${joinVi(areas.map((a) => a.short))}.</p>` : ''}</div>` : ''}

          ${styles.length ? `<div class="card"><h3>Phẩm chất công việc đòi hỏi</h3><div class="chips">${styles.map((w) => {
            const hit = prof.big5 && prof.big5.show[WORK_STYLES[w].b] >= 60;
            return `<span class="chip plain" ${hit ? 'style="border-color:var(--ok);color:var(--ok)" title="Khớp tính cách của bạn"' : ''}>${hit ? '✓ ' : ''}${WORK_STYLES[w].vi}</span>`;
          }).join('')}</div></div>` : ''}

          <div class="card"><h3>Dữ liệu gốc</h3><p class="muted" style="font-size:.92rem">Mã sở thích, kiến thức, phẩm chất và dự báo tại Mỹ lấy từ O*NET:</p>
            <div class="kv">${job.onet.map(([c, t]) => `<a class="src" href="https://www.onetonline.org/link/summary/${c}" target="_blank" rel="noopener">${c} · ${esc(t)}</a>`).join('')}</div></div>
        </div>
      </div>

      ${related.length ? `<section class="section"><div class="section-head"><h2>Nghề gần với nghề này</h2></div><div class="jobs">${related.map((j) => jobCard(j, (prof.holland || prof.abilities) ? fitJob(j, prof) : null)).join('')}</div></section>` : ''}
    </div></section>`,
  };
}

/* ================= THỊ TRƯỜNG ================= */
function viewMarket() {
  const m = MARKET;
  const max = Math.max(...m.shift.bars.map((b) => b.v));
  const aiMax = Math.max(...m.aiFields.bars.map((b) => b.v));
  return {
    nav: 'thi-truong', title: 'Thị trường lao động',
    html: `<section class="page"><div class="wrap">
      <span class="eyebrow">bức tranh chung, có nguồn</span>
      <h1 style="font-size:clamp(2rem,5vw,3.2rem)">Thị trường lao động <span class="hl" style="--c:var(--hl-I)">Việt Nam</span></h1>
      <p class="lead">Trước khi xem từng nghề, nên biết người đi làm ở Việt Nam đang kiếm bao nhiêu, làm ở đâu và việc gì đang tăng, giảm.</p>

      <section class="section">
        <div class="section-head"><h2>Những con số chính thức</h2><p>Cục Thống kê, Bộ Tài chính: quý III và 9 tháng năm 2026.</p></div>
        <div class="margin-notes">${m.facts.map((x) => `<div class="mn"><div class="v">${x.value}${x.unit ? `<small>${x.unit}</small>` : ''}</div><div><p>${x.label}</p>${srcTag(x.src)}</div></div>`).join('')}</div>
      </section>

      <section class="section">
        <div class="section-head"><h2>Lao động đang chuyển khỏi nông nghiệp</h2><p>Số người có việc làm theo khu vực, 9 tháng 2026 (triệu người) và thay đổi so với cùng kỳ 2025.</p></div>
        <div class="card"><div class="sector-bars">${m.shift.bars.map((b) => `<div class="row"><span>${b.name}</span><div class="track" role="img" aria-label="${b.name}: ${String(b.v).replace('.', ',')} triệu người"><span style="width:${(b.v / max) * 100}%"></span></div><span class="d ${b.d.startsWith('+') ? 'up' : 'down'}">${String(b.v).replace('.', ',')} tr · ${b.d}</span></div>`).join('')}</div>
        <p style="margin:12px 0 0">${srcTag(m.shift.src)}</p></div>
      </section>

      <section class="section">
        <div class="section-head"><h2>Hai mốc lương theo luật</h2></div>
        <div class="grid g2">${m.wage.map((w) => `<div class="card wage"><span class="muted">${w.label}</span><span class="v">${w.value}</span><p style="margin:0">${w.note}</p>${srcTag(w.src)}</div>`).join('')}</div>
      </section>

      <section class="section">
        <div class="section-head"><h2>Những lực đẩy riêng của Việt Nam</h2><p>Chính sách và số liệu trong nước cho thấy nhu cầu nhân lực ở các lĩnh vực này.</p></div>
        <div class="grid g2">${m.vnDrivers.map((d) => `<div class="card driver">${img(d.emoji, 48)}<div><h3>${d.title}</h3><p>${d.text}</p>${srcTag(d.src)}</div></div>`).join('')}</div>
      </section>

      <section class="section">
        <div class="section-head"><h2>Thế giới 2025–2030: nghề nào lên, nghề nào xuống</h2><p>WEF khảo sát hơn 1.000 doanh nghiệp toàn cầu. Đây là dự báo của doanh nghiệp, cho cả thế giới, không riêng Việt Nam.</p></div>
        <div class="grid g3">
          ${[m.wefUp, m.wefDown, m.wefBig].map((L, i) => `<div class="card"><h3>${i === 0 ? '<span class="badge tang">' : i === 1 ? '<span class="badge giam">' : '<span class="badge on">'}${L.title}</span></h3><ul class="wef-list">${L.items.map((x) => `<li>${x}</li>`).join('')}</ul><p class="muted" style="font-size:.9rem">${L.note}</p>${srcTag(L.src)}</div>`).join('')}
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>AI chạm tới lĩnh vực nào nhiều nhất</h2><p>Theo báo cáo thị trường tuyển dụng 2025–2026 của TopCV.</p></div>
        <div class="card"><div class="sector-bars">${m.aiFields.bars.map((b) => `<div class="row"><span>${b.name}</span><div class="track" role="img" aria-label="${b.name}: ${String(b.v).replace('.', ',')}%"><span style="width:${(b.v / aiMax) * 100}%;background:var(--bad)"></span></div><span class="d">${String(b.v).replace('.', ',')}%</span></div>`).join('')}</div>
          <p style="margin:12px 0 6px">${m.aiFields.text}</p>${srcTag(m.aiFields.src)}
          <p class="remark"><b>Đọc thế nào:</b> "chịu ảnh hưởng" không có nghĩa là nghề biến mất. ILO ước tính phần lớn công việc sẽ thay đổi cách làm chứ không bị thay thế hoàn toàn. Người làm được phần việc AI chưa làm tốt (chịu trách nhiệm, thuyết phục, chăm sóc, giải quyết vấn đề mới) sẽ ít bị ảnh hưởng hơn. ${srcTag('ilo')}</p>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><h2>Doanh nghiệp tuyển người trẻ thế nào</h2></div>
        <div class="card"><p>${m.hiring.text}</p>${srcTag(m.hiring.src)}</div>
      </section>
    </div></section>`,
  };
}

/* ================= ĐỌC SỐ LIỆU CHO TỈNH ================= */
function viewReading() {
  return {
    nav: 'doc-so-lieu', title: 'Đọc số liệu cho tỉnh',
    html: `<section class="page"><div class="wrap">
      <span class="eyebrow">trước khi tin một con số</span>
      <h1 style="font-size:clamp(2rem,5vw,3.2rem)">Đọc số liệu <span class="hl" style="--c:var(--hl-A)">cho tỉnh</span></h1>
      <p class="lead">Trên mạng có rất nhiều bài "ngành hot lương nghìn đô". Phần này chỉ cách nhìn ra một con số đáng tin đến đâu, bằng chính các số liệu trong app.</p>

      <div class="card" style="margin-top:28px;border-color:var(--ink)">
        <h2 style="font-size:1.4rem">Ba câu nên hỏi trước mọi con số</h2>
        <ol style="margin:0;padding-left:1.3em;font-size:1.08rem">
          <li><b>Ai đo?</b> Cơ quan thống kê, trường học, hay công ty tuyển dụng đang bán dịch vụ?</li>
          <li><b>Đo ai, ở đâu, lúc nào?</b> Cả nước hay vài thành phố lớn? Người mới ra trường hay cả người 10 năm kinh nghiệm? Năm nào?</li>
          <li><b>Con số kiểu gì?</b> Trung bình, trung vị hay một khoảng? Lương trước hay sau thuế, bảo hiểm?</li>
        </ol>
      </div>

      <div class="grid g2" style="margin-top:18px">
        <div class="card read-card">
          <h3>${img('Money bag/3D/money_bag_3d.png', 40)} Lương đăng tuyển không phải lương thực nhận</h3>
          <p>Công cụ tra lương của TopCV lấy số từ tin tuyển dụng. ITviec thì hỏi trực tiếp người đang làm IT. Hai cách đo cho ra hai con số rất khác:</p>
          <div class="compare"><div><span class="muted">AI Engineer, TopCV (tin tuyển dụng)</span><div class="n">20,5 triệu</div><span class="muted">trung bình</span></div><div><span class="muted">Data Analyst/Scientist, ITviec (khảo sát)</span><div class="n">40,65 triệu</div><span class="muted">trung vị, mọi mức kinh nghiệm</span></div></div>
          <p>Không con số nào sai. Tin tuyển dụng có nhiều vị trí mới vào nghề; khảo sát thì gồm cả người nhiều năm kinh nghiệm. Hãy luôn xem con số ứng với kinh nghiệm bao nhiêu năm.</p>
          <p>${srcTag('topcvluong')} ${srcTag('itviec')}</p>
        </div>

        <div class="card read-card">
          <h3>${img('Balance scale/3D/balance_scale_3d.png', 40)} Trung bình hay trung vị?</h3>
          <p>Trung vị là mức ở giữa: một nửa số người kiếm nhiều hơn, một nửa ít hơn. Trung bình thì dễ bị kéo lên bởi vài người lương rất cao. Ví dụ trong khảo sát ITviec, giám đốc công nghệ có trung vị 101,25 triệu/tháng, trong khi back-end dưới 1 năm kinh nghiệm là 12,4 triệu. Gộp chung lại mà tính trung bình, con số sẽ đẹp hơn thực tế của người mới.</p>
          <p>${srcTag('itviec')}</p>
        </div>

        <div class="card read-card">
          <h3>${img('Chart increasing/3D/chart_increasing_3d.png', 40)} Đặt báo cáo tuyển dụng cạnh số liệu chính thức</h3>
          <p>Navigos ghi kiến trúc, thiết kế ngành bất động sản trả người dưới 2 năm kinh nghiệm 18–55 triệu/tháng. Trong khi đó, thu nhập bình quân của toàn bộ lao động làm công hưởng lương ở Việt Nam là 10,1 triệu/tháng.</p>
          <div class="compare"><div><span class="muted">Báo cáo của công ty tuyển dụng</span><div class="n">18–55 tr</div></div><div><span class="muted">Bình quân cả nước (Cục Thống kê)</span><div class="n">10,1 tr</div></div></div>
          <p>Báo cáo tuyển dụng cho biết doanh nghiệp được khảo sát trả bao nhiêu, không cho biết phần đông người đi làm nhận bao nhiêu.</p>
          <p>${srcTag('navigos')} ${srcTag('gso')}</p>
        </div>

        <div class="card read-card">
          <h3>${img('School/3D/school_3d.png', 40)} "98% sinh viên có việc làm"</h3>
          <p>Tỷ lệ này do từng trường tự khảo sát và tự công bố theo hướng dẫn của Bộ Giáo dục và Đào tạo; các trường thường công bố mức trên 90%. Trước khi tin, hãy hỏi trường: bao nhiêu phần trăm sinh viên đã trả lời khảo sát? "Có việc làm" có tính cả việc trái ngành, việc làm thêm không? Lương khởi điểm trung vị là bao nhiêu?</p>
          <p class="muted" style="font-size:.92rem">Đặt cạnh số liệu chung: 9 tháng 2026, tỷ lệ thất nghiệp của thanh niên 15–24 tuổi là 8,87%, ở thành thị 10,97%. ${srcTag('gso')}</p>
        </div>

        <div class="card read-card">
          <h3>${img('Crystal ball/3D/crystal_ball_3d.png', 40)} Khi hai nguồn lớn nói ngược nhau</h3>
          <p><b>Kế toán:</b> WEF xếp kế toán viên, kiểm toán viên vào nhóm giảm nhanh trên thế giới; số liệu Mỹ lại dự báo nghề này tăng nhanh hơn mức trung bình. <b>Nông nghiệp:</b> WEF nói lao động nông nghiệp tăng thêm khoảng 35 triệu trên thế giới; Việt Nam thì 9 tháng 2026 giảm 147.700 lao động nông, lâm, thủy sản.</p>
          <p>Thường cả hai đều đúng ở phạm vi của mình. Hãy hỏi: đo ở nước nào, đo nhóm việc nào, và phần nào của nghề đang thay đổi. Trong danh mục, những nghề như vậy được gắn nhãn "Tín hiệu trái chiều".</p>
          <p>${srcTag('wef')} ${srcTag('onet')} ${srcTag('gso')}</p>
        </div>

        <div class="card read-card">
          <h3>${img('World map/3D/world_map_3d.png', 40)} Số liệu Mỹ không phải số liệu Việt Nam</h3>
          <p>App dùng dự báo việc làm 2025–2035 của Mỹ (qua O*NET) vì đó là bộ dự báo chi tiết theo từng nghề, công khai và cập nhật đều. Nhưng thị trường Mỹ khác Việt Nam rất nhiều. Vì vậy dự báo Mỹ chỉ là một dòng bằng chứng, luôn ghi rõ "Tại Mỹ", và không bao giờ là lý do duy nhất để gắn nhãn cho một nghề.</p>
          <p>${srcTag('onet')}</p>
        </div>

        <div class="card read-card">
          <h3>${img('Thought balloon/3D/thought_balloon_3d.png', 40)} MBTI, Big Five và các bài test trên mạng</h3>
          <p><b>MBTI</b> chia người thành 16 kiểu, rất dễ nhớ. Nhưng đây là bộ test thương mại, và nghiên cứu ghi nhận khoảng một nửa số người làm lại sau vài tuần ra kiểu khác (Pittenger, 2005). Lý do: MBTI chia đôi từng đặc điểm, nên người ở giữa thang đo dễ nhảy sang bên kia.</p>
          <p><b>Big Five</b> đo 5 đặc điểm theo mức độ, không chia hộp, và là mô hình tính cách được dùng nhiều nhất trong nghiên cứu tâm lý. Bốn chữ cái MBTI tương ứng khá sát với bốn trong năm đặc điểm Big Five (McCrae và Costa, 1989), nên app vẫn cho bạn xem 4 chữ cái quy đổi.</p>
          <p><b>Đa trí tuệ (MI)</b> nghe rất hay nhưng có ít bằng chứng thực nghiệm ủng hộ (Waterhouse, 2006). App không dùng.</p>
          <p><b>Holland (RIASEC)</b> là mô hình sở thích nghề nghiệp được dùng rộng rãi nhất trong hướng nghiệp, và có sẵn dữ liệu nối với hàng trăm nghề (O*NET).</p>
        </div>

        <div class="card read-card">
          <h3>${img('Warning/3D/warning_3d.png', 40)} Bài test của app này cũng có giới hạn</h3>
          <ul style="margin:0;padding-left:1.1em">
            <li>Câu hỏi được dịch từ bộ câu hỏi tiếng Anh và chưa được kiểm định trên học sinh Việt Nam.</li>
            <li>Bạn tự đánh giá mình, nên tâm trạng hôm đó, hay mong muốn "trông đẹp" có thể làm lệch kết quả.</li>
            <li>Nhóm câu Nghiên cứu (I) trong bộ sở thích thiên về sinh học, y học; người mê công nghệ có thể bị tính thấp ở nhóm này.</li>
            <li>Điểm phù hợp với từng nghề là công thức đơn giản do app đặt ra (xem <a href="#/phuong-phap">phương pháp</a>), không phải dự đoán bạn sẽ thành công.</li>
          </ul>
        </div>
      </div>
    </div></section>`,
  };
}

/* ================= NGUỒN & PHƯƠNG PHÁP ================= */
function viewMethod() {
  const list = Object.values(SOURCES).map((s) => `<li><span class="k">${s.kind}</span><br><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('');
  return {
    nav: '', title: 'Nguồn và phương pháp',
    html: `<section class="page"><div class="wrap"><div class="prose">
      <span class="eyebrow">để bạn tự kiểm tra</span>
      <h1 style="font-size:clamp(2rem,5vw,3rem)">Nguồn và phương pháp</h1>
      <p class="lead">Trang này ghi lại app lấy dữ liệu từ đâu, tính điểm thế nào và có những giới hạn gì. Số liệu truy cập ngày ${ACCESSED}.</p>

      <h2>Ba bài trắc nghiệm</h2>
      <p><b>Sở thích nghề nghiệp (48 câu).</b> Dùng bộ RIASEC Markers của Armstrong, Allison và Rounds (2008), bộ câu hỏi công khai (public domain) thuộc Interest Item Pool, dựa trên lý thuyết sáu nhóm sở thích của John Holland. Mỗi nhóm 8 câu, trả lời từ 1 (Không thích) đến 5 (Thích). Điểm mỗi nhóm = (tổng − 8) ÷ 32 × 100. Mã sở thích là ba nhóm điểm cao nhất.</p>
      <p><b>Tính cách (50 câu).</b> Dùng bộ IPIP Big-Five Factor Markers 50 câu (Goldberg, 1992) thuộc International Personality Item Pool, công khai (public domain). Câu đảo chiều được đổi điểm (6 − điểm). Điểm mỗi đặc điểm = (trung bình − 1) ÷ 4 × 100. Đặc điểm thứ năm được hiển thị là "Ổn định cảm xúc" = 100 − điểm Nhạy cảm. Mức "cao" từ 60, "thấp" từ 40 trở xuống. Chưa có chuẩn so sánh cho học sinh Việt Nam nên đây là vị trí trên thang đo, không phải thứ hạng.</p>
      <p><b>Năng lực tự đánh giá (12 lĩnh vực).</b> Do La Bàn Nghề soạn. Mỗi lĩnh vực ứng với một số nhóm kiến thức (Knowledge) trong O*NET, ví dụ "Toán và tư duy logic" ↔ Mathematics.</p>
      <p>Các bản dịch tiếng Việt do La Bàn Nghề thực hiện và chưa được kiểm định tâm trắc trên học sinh Việt Nam.</p>

      <h2>Điểm phù hợp với từng nghề</h2>
      <ul>
        <li><b>Sở thích (60%)</b>: điểm của bạn ở các chữ cái trong mã nghề, chữ cái đầu nặng nhất (trọng số 1; 0,6; 0,35).</li>
        <li><b>Năng lực (25%)</b>: trung bình điểm tự đánh giá của bạn ở các lĩnh vực ứng với kiến thức quan trọng nhất của nghề theo O*NET.</li>
        <li><b>Tính cách (15%)</b>: trung bình điểm của bạn ở các đặc điểm Big Five liên quan đến phẩm chất làm việc (Work Styles) của nghề theo O*NET, ví dụ "Tỉ mỉ" ↔ Tận tâm.</li>
      </ul>
      <p>Bài nào chưa làm thì phần đó được bỏ ra và chia lại trọng số. Sở thích được đặt nặng nhất vì đây là phần có nhiều nghiên cứu nhất về sự phù hợp nghề nghiệp. Công thức là lựa chọn của La Bàn Nghề để sắp xếp, không phải mô hình dự đoán đã được kiểm chứng.</p>

      <h2>Nhãn xu hướng</h2>
      <div class="legend">
        <div>${badge('tang')}<span>Có số liệu hoặc chính sách ở Việt Nam cho thấy thiếu người, tăng tuyển; hoặc ít nhất hai nguồn quốc tế độc lập cùng dự báo tăng, không có nguồn nào nói ngược.</span></div>
        <div>${badge('giam')}<span>Nhiều nguồn cùng cho thấy nghề đang thu hẹp (ví dụ WEF xếp vào nhóm giảm nhanh và dự báo Mỹ cũng giảm), không có nguồn nào nói ngược.</span></div>
        <div>${badge('tron')}<span>Có nguồn nói tăng và có nguồn nói giảm hoặc chịu ảnh hưởng lớn của AI. Cần đọc kỹ phần bằng chứng.</span></div>
        <div>${badge('on')}<span>Chỉ có một dòng bằng chứng, thường là dự báo tại Mỹ, hoặc các nguồn chỉ dự báo ở mức trung bình. Không có nghĩa là nghề kém.</span></div>
      </div>
      <p>Nhãn là phần tóm tắt do La Bàn Nghề gán sau khi cân nhắc bằng chứng của từng nghề. Mỗi nghề đều liệt kê đầy đủ bằng chứng kèm nguồn để bạn tự đánh giá lại.</p>

      <h2>Lương</h2>
      <p>App chỉ ghi lương khi có nguồn công khai: báo cáo của ITviec (khảo sát, trung vị), Navigos Group (khảo sát doanh nghiệp, lương gộp của người dưới 2 năm kinh nghiệm), công cụ tra lương của TopCV (lương trong tin tuyển dụng), văn bản pháp luật về lương tối thiểu, lương cơ sở và phụ cấp. Khi chỉ có số của nhóm nghề gần nhất, app ghi rõ là "số liệu gần đúng". Nghề không có nguồn đáng tin thì để trống.</p>

      <h2>Danh sách nguồn</h2>
      <ul class="src-list">${list}</ul>
      <p class="muted" style="font-size:.95rem">Tài liệu tham khảo về trắc nghiệm: Armstrong, P. I., Allison, W., & Rounds, J. (2008). Development and initial validation of brief public domain RIASEC marker scales. <i>Journal of Vocational Behavior, 73</i>, 287–299. · Goldberg, L. R. (1992). The development of markers for the Big-Five factor structure. <i>Psychological Assessment, 4</i>, 26–42. · McCrae, R. R., & Costa, P. T. (1989). Reinterpreting the Myers-Briggs Type Indicator from the perspective of the five-factor model of personality. <i>Journal of Personality, 57</i>, 17–40. · Pittenger, D. J. (2005). Cautionary comments regarding the Myers-Briggs Type Indicator. <i>Consulting Psychology Journal, 57</i>, 210–221. · Waterhouse, L. (2006). Multiple intelligences, the Mozart effect, and emotional intelligence: A critical review. <i>Educational Psychologist, 41</i>, 207–225.</p>

      <h2>Giấy phép và ghi công</h2>
      <p>This site includes information from O*NET OnLine by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. La Bàn Nghề has modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.</p>
      <p>Hình minh họa: Fluent Emoji của Microsoft, giấy phép MIT. Phông chữ: Bricolage Grotesque, Be Vietnam Pro, Patrick Hand qua Google Fonts, giấy phép SIL Open Font License. Mã nguồn của app: giấy phép MIT.</p>

      <h2>Quyền riêng tư</h2>
      <p>Câu trả lời chỉ được lưu trong trình duyệt trên máy của bạn (localStorage) và không được gửi về đâu cả. App không có tài khoản, không có quảng cáo, không dùng công cụ theo dõi. Như mọi trang web, khi tải phông chữ từ Google Fonts và hình minh họa từ jsDelivr, các dịch vụ này nhận được địa chỉ IP của bạn. Bạn có thể xóa toàn bộ kết quả ở cuối trang Kết quả.</p>
    </div></div></section>`,
  };
}

function viewNotFound() {
  return {
    nav: '', title: 'Không tìm thấy',
    html: `<section class="page"><div class="wrap"><div class="card empty">${img('Compass/3D/compass_3d.png', 88)}<h1 style="font-size:2rem">Không tìm thấy trang này</h1><p>Đường dẫn có thể đã đổi.</p><a class="btn" href="#/">Về trang đầu</a></div></div></section>`,
  };
}

render();
