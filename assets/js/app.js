import {
  RIASEC, RIASEC_ORDER, HOLLAND_ITEMS, HOLLAND_SCALE,
  BIG5, BIG5_ORDER, BIG5_ITEMS, BIG5_SCALE,
  ABILITIES, ABILITY_SCALE, WORK_STYLES, KNOWLEDGE_VI,
} from './data/questions.js';
import { JOBS, GROUPS, PATHS } from './data/jobs.js';
import { SOURCES, MARKET, ACCESSED } from './data/sources.js';
import { HCM_DEMAND, SIGNALS, PAY_POSTED, PAY_IT, PAY_ENTRY, PAY_REF, SKILLS, AI_SKILLS, VERIFY, COUNTER } from './data/market.js';
import { scoreHolland, scoreBig5, scoreAbilities, rankJobs, fitJob, fitTier, jobAbilityAreas } from './scoring.js';
import { fmt, shape, toneLegend, tableView, hbar, rangeChart, barDot, diverging, segmented, fitMap, initTooltips } from './charts.js';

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
const srcLine = (...keys) => `<p class="c-src">Nguồn: ${keys.map((k) => srcTag(k)).join(' ')}</p>`;
// Kết quả đối chiếu chéo: con số đã được so với nguồn thứ hai hay chưa.
const VF = { khop: ['✓', 'Đã đối chiếu, khớp'], goc: ['✓', 'Đã so với bản gốc'], lech: ['!', 'Các nguồn nói khác nhau'], mot: ['1', 'Mới có một nguồn'] };
const vfLine = (v, mini = false) => (v ? `<p class="vf vf-${v.s}${mini ? ' mini' : ''}"><span class="vf-i" aria-hidden="true">${VF[v.s][0]}</span><span><b>${VF[v.s][1]}.</b>${v.text && (!mini || v.s === 'lech') ? ` ${v.text}` : ''} ${(v.with || []).map((k) => srcTag(k)).join(' ')}</span></p>` : '');
const jobById = Object.fromEntries(JOBS.map((j) => [j.id, j]));
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const joinVi = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} và ${arr[arr.length - 1]}`);

/* Lương rút gọn cho từng nghề, lấy từ đúng các bộ số liệu của biểu đồ. */
const PAY = {};
const putPay = (id, v) => { if (id && jobById[id] && !PAY[id]) PAY[id] = v; };
putPay('ke-toan', { text: '~12,5 tr', note: 'tin tuyển dụng' });
putPay('kiem-thu', { text: '28,8 tr', note: 'trung vị IT' });
PAY_IT.rows.forEach((r) => putPay(r.job, { text: `${fmt(r.med)} tr`, note: 'trung vị IT' }));
PAY_POSTED.rows.forEach((r) => putPay(r.job, { text: `~${fmt(r.avg)} tr`, note: 'tin tuyển dụng' }));
PAY_ENTRY.rows.forEach((r) => putPay(r.job, { text: `${fmt(r.lo)}–${fmt(r.hi)} tr`, note: 'khởi điểm' }));
putPay('giao-vien', { text: '~8,3 tr', note: 'công lập, mới vào nghề' });
putPay('bac-si', { text: '5,92 tr + phụ cấp', note: 'công lập, mới vào nghề' });
const payChip = (job) => {
  const p = PAY[job.id];
  return p ? `<span class="pay" title="${esc(p.note)}"><b>${p.text}</b>/tháng <small>${p.note}</small></span>` : '<span class="pay none">Chưa có số lương riêng</span>';
};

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
const canFit = (p) => !!(p.holland || p.abilities);
const topIds = (p, n = 12) => (canFit(p) ? rankJobs(JOBS, p).slice(0, n).map((x) => x.job.id) : []);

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
  $$('[data-jump]').forEach((el) => el.addEventListener('click', () => {
    document.getElementById(el.dataset.jump)?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  }));
  if (!view.keepScroll) window.scrollTo({ top: 0, behavior: 'instant' });
}
window.addEventListener('hashchange', render);
initTooltips();

/* ================= TRANG ĐẦU ================= */
function testStatus(kind, total) {
  const n = answeredCount(kind);
  if (n >= total) return '<span class="status done">Đã xong</span>';
  if (n === 0) return '';
  return `<span class="status">Đã làm ${n}/${total} câu</span><div class="progress-mini" aria-hidden="true"><span style="width:${Math.round((n / total) * 100)}%"></span></div>`;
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
    <div class="sheet-title"><span>Phiếu trả lời</span><span>Bài 1 · Sở thích</span></div>
    ${rows}
    <figcaption class="sheet-foot hand">Tô đậm nhất ở I, A, S thì mã sở thích của bạn là <b>IAS</b>.</figcaption>
  </figure>`;
}

function viewHome() {
  const tests = [
    { href: '#/test/so-thich', emoji: 'Compass/3D/compass_3d.png', title: 'Sở thích nghề nghiệp', meta: '48 câu · 6 phút', desc: 'Bạn thích làm những việc gì, xếp theo sáu nhóm sở thích của Holland.', status: testStatus('holland', HOLLAND_ITEMS.length) },
    { href: '#/test/tinh-cach', emoji: 'Thought balloon/3D/thought_balloon_3d.png', title: 'Tính cách', meta: '50 câu · 7 phút', desc: 'Bạn thường nghĩ và làm việc theo cách nào, đo bằng năm đặc điểm Big Five.', status: testStatus('big5', BIG5_ITEMS.length) },
    { href: '#/test/nang-luc', emoji: 'Flexed biceps/Default/3D/flexed_biceps_3d_default.png', title: 'Năng lực tự đánh giá', meta: '12 mục · 2 phút', desc: 'Bạn tự chấm mình ở 12 lĩnh vực, từ toán, ngoại ngữ đến khéo tay.', status: testStatus('abilities', ABILITIES.length) },
  ];
  const promises = [
    { emoji: 'Compass/3D/compass_3d.png', h: 'Gợi ý, không chọn thay bạn', p: 'Kết quả cho biết nên tìm hiểu nghề nào trước. Sở thích ở tuổi 17 vẫn còn thay đổi, nên đừng dùng nó để chốt ngành.' },
    { emoji: 'Magnifying glass tilted left/3D/magnifying_glass_tilted_left_3d.png', h: 'Con số nào cũng có nguồn', p: 'Mức lương và xu hướng đều ghi rõ lấy từ đâu. Nghề nào chưa có số liệu đáng tin thì app để trống chứ không tự điền.' },
    { emoji: 'Thinking face/3D/thinking_face_3d.png', h: 'Vì sao không dùng MBTI?', p: 'MBTI dễ nhớ nhưng nhiều người làm lại sau vài tuần đã ra kiểu khác. App dùng Holland và Big Five, hai mô hình được kiểm chứng kỹ hơn.', link: '#/doc-so-lieu' },
  ];
  const demand = HCM_DEMAND.rows.slice(0, 5).map((r) => ({ name: r.name, v: r.v }));
  return {
    nav: 'home', title: '',
    html: `<section class="page"><div class="wrap">
      <div class="hero fade-in">
        <div>
          <span class="eyebrow">hướng nghiệp cho học sinh THPT</span>
          <h1>Bạn hợp với <span class="hl">nghề gì?</span></h1>
          <p class="lead">Dành khoảng 15 phút làm ba bài trắc nghiệm, bạn sẽ biết mình thích kiểu công việc nào, mạnh ở đâu, và nhận gợi ý trong ${JOBS.length} nghề kèm mức lương, xu hướng tuyển dụng ở Việt Nam.</p>
          <div class="btn-row">
            <a class="btn" href="#/test/so-thich">Bắt đầu bài sở thích</a>
            <a class="btn ghost" href="#/thi-truong">Xem biểu đồ thị trường</a>
          </div>
          <p class="hand">Kết quả chỉ nằm trên máy của bạn, không ai khác xem được.</p>
        </div>
        <div>${answerSheet()}</div>
      </div>

      <section class="section">
        <div class="section-head"><h2>Ba bài trắc nghiệm</h2><p>Làm bài nào trước cũng được, nhưng làm đủ cả ba thì gợi ý nghề sẽ sát với bạn hơn.</p></div>
        <div class="grid g3">${tests.map((t, i) => `<a class="card test-card" href="${t.href}">${img(t.emoji, 64)}<div><span class="meta">Bài ${i + 1} · ${t.meta}</span><h3>${t.title}</h3><p>${t.desc}</p>${t.status}</div></a>`).join('')}</div>
        <p style="margin-top:16px"><a class="btn small ghost" href="#/ket-qua">Xem kết quả của bạn</a></p>
      </section>

      <section class="section">
        <div class="promise">${promises.map((x) => `<div class="pr">${img(x.emoji, 44)}<div><h3>${x.h}</h3><p>${x.p}${x.link ? ` <a href="${x.link}">Đọc thêm</a>` : ''}</p></div></div>`).join('')}</div>
      </section>

      <section class="section">
        <div class="section-head"><h2>Năm 2026, doanh nghiệp cần tuyển ai?</h2><p>Năm nhóm nghề chiếm nhiều chỗ trống nhất trong dự báo tuyển dụng đầu năm 2026 của TP.HCM.</p></div>
        <div class="grid g2 teaser">
          <div class="card">${hbar(demand, { max: 40, unit: '%', label: 'Nhu cầu tuyển dụng TP.HCM 2026 theo nhóm nghề' })}${srcLine('tphcm26')}<p class="vf mini vf-lech"><span class="vf-i" aria-hidden="true">!</span><span><b>Các nguồn nói khác nhau</b> về phạm vi của các tỉ lệ này. <a href="#/thi-truong">Xem chi tiết</a></span></p></div>
          <div class="sig-mini">${SIGNALS.slice(0, 4).map((s) => `<div class="card sig">${img(s.emoji, 36)}<div><span class="sig-f">${s.field}</span><b class="sig-n">${s.big}</b></div></div>`).join('')}</div>
        </div>
        <p style="margin-top:16px"><a class="btn small ghost" href="#/thi-truong">Xem đủ các biểu đồ lương, xu hướng, kỹ năng</a></p>
      </section>
    </div></section>`,
  };
}

/* ================= BÀI TRẮC NGHIỆM (sở thích, tính cách) ================= */
const TESTS = {
  holland: {
    slug: 'so-thich', title: 'Sở thích nghề nghiệp', items: HOLLAND_ITEMS, scale: HOLLAND_SCALE,
    stem: 'Nếu được làm việc này, bạn thấy thế nào?',
    hint: 'Đừng bận tâm chuyện lương hay mình có làm được không, chỉ cần nghĩ xem làm việc này bạn có thấy vui không.',
    next: { href: '#/test/tinh-cach', label: 'Làm tiếp bài tính cách' },
  },
  big5: {
    slug: 'tinh-cach', title: 'Tính cách', items: BIG5_ITEMS, scale: BIG5_SCALE,
    stem: 'Câu này đúng với bạn đến mức nào?',
    hint: 'Hãy trả lời theo con người bạn lúc này, không phải con người bạn muốn trở thành.',
    next: { href: '#/test/nang-luc', label: 'Làm tiếp bài năng lực' },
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
      <span class="kbd-hint">Bấm phím <kbd>1</kbd>–<kbd>5</kbd> để chọn nhanh</span>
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
    summary = `<div class="code-big" style="justify-content:center">${p.holland.code.split('').map((l) => `<span class="cb" style="--c:var(--hl-${l})">${l}</span>`).join('')}</div>
      <p>Bạn nghiêng về kiểu <b>${RIASEC[p.holland.ranked[0]].nick}</b> và <b>${RIASEC[p.holland.ranked[1]].nick}</b>.</p>`;
  } else if (kind === 'big5' && p.big5) {
    const top = BIG5_ORDER.slice().sort((a, b) => Math.abs(p.big5.show[b] - 50) - Math.abs(p.big5.show[a] - 50))[0];
    summary = `<p>Nét nổi bật nhất trong tính cách của bạn là <b>${(p.big5.show[top] >= 50 ? BIG5[top].name : BIG5[top].lowName).toLowerCase()}</b>.</p>`;
  }
  root.innerHTML = `<div class="card done-card fade-in">
      ${img('Party popper/3D/party_popper_3d.png', 96)}
      <h1 style="font-size:clamp(1.7rem,4vw,2.4rem)">Bạn đã làm xong bài ${T.title.toLowerCase()}</h1>
      ${summary}
      <div class="btn-row" style="justify-content:center;margin-top:18px">
        <a class="btn" href="#/ket-qua">Xem kết quả</a>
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
      <p class="lead">So với các bạn cùng lớp, bạn thấy mình ở mức nào trong từng lĩnh vực? Hãy nghĩ cả đến điểm số lẫn những việc bạn làm tốt ngoài giờ học.</p>
      <div class="ab-list">${rows}</div>
      <div class="btn-row" style="margin-top:22px"><a class="btn" href="#/ket-qua" id="abDone">Xem kết quả</a><button type="button" class="linkbtn" id="abReset">Chọn lại từ đầu</button></div>
      <p class="hand" style="margin-top:14px">Tự chấm thì dễ chấm quá cao hoặc quá thấp, nên bạn thử hỏi thêm thầy cô hay bạn thân xem họ có đồng ý không.</p>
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
  return `<svg viewBox="0 0 340 330" role="img" aria-label="Lục giác sở thích: ${RIASEC_ORDER.map((t) => `${RIASEC[t].name} ${pct[t]}`).join(', ')}">
    ${[0.25, 0.5, 0.75, 1].map((f) => `<polygon points="${ring(f)}" style="fill:none;stroke:var(--line);stroke-width:${f === 1 ? 1.8 : 1}"/>`).join('')}
    ${axes}
    <polygon points="${poly}" style="fill:color-mix(in srgb, var(--ink) 14%, transparent);stroke:var(--ink);stroke-width:2.5;stroke-linejoin:round"/>
    ${dots}${labels}
  </svg>`;
}

function whyText(why) {
  const out = [];
  why.forEach((w) => {
    if (w.kind === 'h') out.push(`hợp sở thích ${joinVi(w.letters.map((l) => RIASEC[l].name))}`);
    if (w.kind === 'a') out.push(`cần ${joinVi(w.ids.slice(0, 3).map((id) => ABILITIES.find((a) => a.id === id).short))}, những mảng bạn tự thấy mình khá`);
    if (w.kind === 'w') out.push(`đòi hỏi ${joinVi(w.styles.slice(0, 2).map((s) => WORK_STYLES[s].vi.toLowerCase()))}, khớp với tính cách của bạn`);
  });
  return out.join(', ');
}

// Lý do phù hợp dạng nhãn ngắn, dễ quét mắt.
function whyChips(why) {
  const out = [];
  why.forEach((w) => {
    if (w.kind === 'h') out.push(['Sở thích', w.letters.map((l) => RIASEC[l].name).join(', ')]);
    if (w.kind === 'a') out.push(['Năng lực', w.ids.slice(0, 3).map((id) => ABILITIES.find((a) => a.id === id).short).join(', ')]);
    if (w.kind === 'w') out.push(['Tính cách', w.styles.slice(0, 2).map((x) => WORK_STYLES[x].vi.toLowerCase()).join(', ')]);
  });
  return out.length ? `<div class="why">${out.map(([k, v]) => `<span class="why-c"><b>${k}</b> ${v}</span>`).join('')}</div>` : '';
}

function fitMeter(score) {
  const t = fitTier(score);
  return `<div class="fitm t-${t.key}" title="${score} điểm phù hợp"><span class="fitm-l">${t.label}</span><span class="fitm-bar" aria-hidden="true"><i style="width:${score}%"></i></span><span class="fitm-n">${score}</span></div>`;
}

function matchRow(job, fit, rank) {
  return `<a class="card match" href="#/nghe/${job.id}">
    <span class="rank">${rank}</span>
    ${img(job.emoji, 52)}
    <div class="m-body"><h3>${job.name}</h3>
      <div class="chips">${badge(job.outlook)}${payChip(job)}</div>
      ${whyChips(fit.why)}
    </div>
    ${fitMeter(fit.score)}
  </a>`;
}

function profileCard(p) {
  const h = p.holland;
  const strengths = [];
  if (p.big5) {
    BIG5_ORDER.forEach((f) => {
      if (p.big5.lv[f] === 'high') strengths.push(BIG5[f].name);
      else if (p.big5.lv[f] === 'low' && f !== 'N') strengths.push(BIG5[f].lowName);
    });
  }
  if (p.abilities) p.abilities.ranked.filter((a) => p.abilities.vals[a.id] >= 4).slice(0, 3).forEach((a) => strengths.push(cap(a.short)));
  const sentence = h
    ? `Bạn thấy hứng thú nhất khi được ${RIASEC[h.ranked[0]].verb}, và cũng thích ${RIASEC[h.ranked[1]].verb}.`
    : 'Làm bài sở thích để biết bạn thuộc kiểu nào trong sáu nhóm sở thích nghề nghiệp.';
  return `<div class="card idcard fade-in">
    <div class="id-main">
      <span class="eyebrow">thẻ hướng nghiệp của bạn</span>
      ${h ? `<div class="code-big">${h.code.split('').map((l) => `<span class="cb" style="--c:var(--hl-${l})">${l}</span>`).join('')}</div>
        <p class="id-nick">${h.ranked.slice(0, 3).map((t) => `<span>${img(RIASEC[t].emoji, 26)}${RIASEC[t].nick}</span>`).join('')}</p>` : ''}
      <p class="id-say">${sentence}</p>
      ${h && h.spread < 25 ? '<p class="id-warn">Điểm các nhóm của bạn khá sát nhau, nên đây mới là bản phác thảo. Thử trải nghiệm thêm rồi làm lại sau vài tháng.</p>' : ''}
      ${strengths.length ? `<div class="id-tags"><span class="muted">Nét nổi bật</span>${strengths.slice(0, 6).map((s) => `<span class="chip plain">${s}</span>`).join('')}</div>` : ''}
      ${p.big5 ? `<p class="id-mbti">Quy đổi gần đúng kiểu MBTI: <b>${p.big5.mbti}</b></p>` : ''}
    </div>
    ${h ? `<div class="id-hex">${hexSVG(h.pct)}</div>` : ''}
  </div>`;
}

function viewResults() {
  const p = profile();
  const has = p.holland || p.big5 || p.abilities;
  if (!has) {
    return {
      nav: 'ket-qua', title: 'Kết quả',
      html: `<section class="page"><div class="wrap"><div class="card empty">
        ${img('Spiral notepad/3D/spiral_notepad_3d.png', 88)}
        <h1 style="font-size:clamp(1.8rem,4vw,2.6rem)">Bạn chưa có kết quả</h1>
        <p class="lead" style="margin:0 auto 20px">Làm ít nhất một bài trắc nghiệm để xem kết quả. Bài sở thích là bài quan trọng nhất khi gợi ý nghề.</p>
        <div class="btn-row" style="justify-content:center"><a class="btn" href="#/test/so-thich">Làm bài sở thích</a><a class="btn ghost" href="#/nghe">Xem danh mục nghề</a></div>
      </div></div></section>`,
    };
  }

  const pending = [];
  if (!p.holland) pending.push(`<a href="#/test/so-thich">sở thích</a> (${answeredCount('holland')}/${HOLLAND_ITEMS.length})`);
  if (!p.big5) pending.push(`<a href="#/test/tinh-cach">tính cách</a> (${answeredCount('big5')}/${BIG5_ITEMS.length})`);
  if (!p.abilities) pending.push(`<a href="#/test/nang-luc">năng lực</a> (${answeredCount('abilities')}/${ABILITIES.length})`);

  /* Nghề phù hợp */
  let jobsHTML = '';
  let ranked = [];
  if (canFit(p)) {
    ranked = rankJobs(JOBS, p);
    const top5 = ranked.slice(0, 5).map((x) => x.job.id);
    const topSet = new Set(ranked.slice(0, 12).map((x) => x.job.id));
    const mapItems = ranked.map((x) => ({ id: x.job.id, name: x.job.name, v: x.fit.score, tone: x.job.outlook, href: `#/nghe/${x.job.id}`, top: topSet.has(x.job.id) }));
    const minV = Math.max(0, Math.floor((Math.min(...mapItems.map((m) => m.v)) - 5) / 10) * 10);
    jobsHTML = `<section class="section">
      <div class="section-head"><h2>Nghề đáng tìm hiểu trước</h2><p>Chọn con đường học bạn đang nghĩ tới để xem nghề phù hợp theo hướng đó.</p></div>
      <div class="seg-toggle no-print" role="group" aria-label="Lọc theo con đường học">
        <button type="button" class="toggle" data-path="" aria-pressed="true">Tất cả</button>
        ${Object.keys(PATHS).filter((k) => k !== 'dacthu').map((k) => `<button type="button" class="toggle" data-path="${k}" aria-pressed="false">${PATHS[k]}</button>`).join('')}
      </div>
      <div class="match-list" id="matchList"></div>
      <p style="margin-top:16px"><a class="btn small ghost" href="#/nghe?sap=phuhop">Xem cả ${JOBS.length} nghề theo độ phù hợp</a></p>
    </section>
    <section class="section">
      <div class="section-head"><h2>Bản đồ nghề của bạn</h2><p>Mỗi chấm là một nghề. Càng sang phải càng hợp với bạn; hàng trên cùng là các nghề đang có nhu cầu tăng. Số 1 đến 5 là năm nghề hợp nhất.</p></div>
      <div class="card">${fitMap(mapItems, { min: minV, numbered: top5 })}
        <ol class="fm-key">${top5.map((id) => `<li><a href="#/nghe/${id}">${jobById[id].name}</a></li>`).join('')}</ol>
      </div>
    </section>`;
  }

  /* Sở thích */
  let hollandHTML = '';
  if (p.holland) {
    const h = p.holland;
    const bars = RIASEC_ORDER.slice().sort((a, b) => h.pct[b] - h.pct[a]).map((t) => `<div class="hbar"><span>${letter(t)} ${RIASEC[t].name}</span><div class="track"><span style="width:${h.pct[t]}%;--c:var(--hl-${t})"></span></div><b>${h.pct[t]}</b></div>`).join('');
    const types = h.ranked.slice(0, 3).map((t) => `<div class="card type-card">${img(RIASEC[t].emoji, 52)}<div>
      <span class="meta">${letter(t)} ${RIASEC[t].full}</span>
      <h3>${RIASEC[t].nick}</h3>
      <p>${RIASEC[t].like}</p>
      <p class="muted" style="margin:0 0 8px;font-size:.93rem">Hay làm ở: ${RIASEC[t].place.replace(/\.$/, '').toLowerCase()}.</p>
      <a class="src" style="border:0" href="#/nghe?ma=${t}">Xem các nghề nhóm ${t}</a>
    </div></div>`).join('');
    hollandHTML = `<section class="section">
      <div class="section-head"><h2>Sở thích nghề nghiệp</h2><p>Điểm từ 0 đến 100 cho biết bạn thích các việc của từng nhóm đến đâu. Hai nhóm nằm cạnh nhau trên lục giác thì giống nhau hơn hai nhóm nằm đối diện.</p></div>
      <div class="card"><div class="hbars">${bars}</div></div>
      ${h.tie ? '<p class="remark">Nhóm thứ ba và thứ tư của bạn bằng điểm nhau, nên chữ cái thứ ba trong mã có thể đổi. Bạn nên đọc cả hai nhóm.</p>' : ''}
      <div class="grid g3 types-top">${types}</div>
      <p class="remark">Nhóm câu Nghiên cứu (I) trong bộ câu hỏi gốc thiên về sinh học, y học. Nếu bạn mê công nghệ, toán, vật lý mà điểm I không cao, hãy xem thêm phần năng lực và các nghề công nghệ.</p>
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
        <div class="trait-head">${img(d.emoji, 36)}<h3>${b.lv[f] === 'low' ? d.lowName : (b.lv[f] === 'mid' ? `Ở giữa ${d.lowName.toLowerCase()} và ${d.name.toLowerCase()}` : d.name)}</h3><span class="score">${b.show[f]}</span></div>
        <div class="scale" aria-hidden="true"><i style="left:${b.show[f]}%"></i></div>
        <div class="scale-labels"><span>${d.lowName}</span><span>${d.name}</span></div>
        <p class="t-say">${L.text}</p>
        <details class="pm-more"><summary>Điểm mạnh và điều nên để ý</summary>
          <div class="pm"><div class="plus"><h4>Điểm mạnh</h4><ul>${L.plus.map((x) => `<li>${x}</li>`).join('')}</ul></div><div class="minus"><h4>Nên để ý</h4><ul>${L.minus.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
        </details>
      </div>`;
    }).join('');
    big5HTML = `<section class="section">
      <div class="section-head"><h2>Tính cách</h2><p>Mỗi thang đo có hai đầu, và không đầu nào tốt hơn đầu nào. Điểm cho biết bạn đứng ở đâu trên thang, chưa so với học sinh khác.</p></div>
      <div class="card traits">${traits}</div>
      ${b.show.N <= 30 ? '<p class="remark">Nếu bạn thường xuyên thấy buồn, lo âu kéo dài hay khó ngủ, hãy nói chuyện với người lớn bạn tin tưởng hoặc phòng tư vấn tâm lý của trường. Đây không phải chẩn đoán, chỉ là lời nhắc.</p>' : ''}
      <div class="card mbti" style="margin-top:18px">
        <p class="letters">${b.mbti}</p>
        <div><h3>Bốn chữ cái kiểu MBTI</h3><p>Đây là quy đổi gần đúng từ Big Five theo nghiên cứu của McCrae và Costa (1989), không phải kết quả MBTI chính thức. Nếu điểm của bạn gần 50 ở thang nào, chữ cái đó dễ đổi khi làm lại. <a href="#/doc-so-lieu">Vì sao app không dùng MBTI làm gốc?</a></p></div>
      </div>
    </section>`;
  }

  /* Năng lực */
  let abHTML = '';
  if (p.abilities) {
    const rows = p.abilities.ranked.map((a) => ({ name: a.name, v: p.abilities.vals[a.id], muted: p.abilities.vals[a.id] < 4 }));
    abHTML = `<section class="section">
      <div class="section-head"><h2>Năng lực bạn tự chấm</h2><p>Thang từ 1 đến 5. Thanh đậm là những mảng bạn thấy mình khá trở lên; app dùng chúng để so với kiến thức mỗi nghề cần.</p></div>
      <div class="card">${hbar(rows, { max: 5, digits: 0, label: 'Năng lực tự đánh giá, thang 1 đến 5' })}
        <p class="muted" style="margin:12px 0 0;font-size:.93rem">Yếu ở một mảng không có nghĩa là phải tránh nghề cần mảng đó. Phần lớn kỹ năng đều luyện được, nhất là khi bạn thích việc ấy.</p></div>
    </section>`;
  }

  return {
    nav: 'ket-qua', title: 'Kết quả',
    html: `<section class="page"><div class="wrap">
      ${profileCard(p)}
      ${pending.length ? `<p class="remark no-print">Bạn còn bài ${pending.join(', ')} chưa làm xong. Làm đủ thì gợi ý nghề sẽ sát hơn.</p>` : ''}
      ${jobsHTML}${hollandHTML}${big5HTML}${abHTML}
      <section class="section no-print"><div class="btn-row">
        <button type="button" class="btn ghost" id="printBtn">In hoặc lưu PDF</button>
        <button type="button" class="linkbtn" id="resetAll">Xóa toàn bộ kết quả trên máy này</button>
      </div></section>
    </div></section>`,
    mount: () => {
      const list = $('#matchList');
      if (list) {
        const draw = (path) => {
          const items = ranked.filter((x) => !path || x.job.paths.includes(path)).slice(0, 10);
          list.innerHTML = items.map((x, i) => matchRow(x.job, x.fit, i + 1)).join('');
        };
        draw('');
        $$('[data-path]').forEach((b) => b.addEventListener('click', () => {
          $$('[data-path]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          draw(b.dataset.path);
        }));
      }
      $('#printBtn')?.addEventListener('click', () => window.print());
      $('#resetAll')?.addEventListener('click', () => {
        if (!window.confirm('Xóa toàn bộ câu trả lời của cả ba bài trên máy này? Bạn sẽ không khôi phục lại được.')) return;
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

function jobCard(job, fit) {
  return `<a class="card job" href="#/nghe/${job.id}">
    <div class="job-top">${img(job.emoji, 52)}<div><h3>${job.name}</h3>${job.alt ? `<p class="alt">${job.alt}</p>` : ''}</div>${fit ? `<span class="fitpill t-${fitTier(fit.score).key}" title="Điểm phù hợp với bạn: ${fitTier(fit.score).label}">${fit.score}</span>` : ''}</div>
    <div class="chips">${badge(job.outlook)}${job.code.split('').map((l) => letter(l)).join('')}</div>
    <p class="what">${job.what}</p>
    ${payChip(job)}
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
  }).map((j) => ({ job: j, fit: canFit(prof) ? fitJob(j, prof) : null }));
  if (cat.sap === 'phuhop' && canFit(prof)) list.sort((a, b) => b.fit.score - a.fit.score);
  else if (cat.sap === 'luong') list.sort((a, b) => (PAY[b.job.id] ? 1 : 0) - (PAY[a.job.id] ? 1 : 0));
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
  const fitOK = canFit(prof);
  if (!cat.sap && fitOK) cat.sap = 'phuhop';

  const counts = { tang: 0, giam: 0, tron: 0, on: 0 };
  JOBS.forEach((j) => { counts[j.outlook]++; });

  return {
    nav: 'nghe', title: 'Danh mục nghề',
    html: `<section class="page"><div class="wrap">
      <span class="eyebrow">${JOBS.length} nghề, số liệu có nguồn</span>
      <h1 style="font-size:clamp(2rem,5vw,3.2rem)">Danh mục <span class="hl" style="--c:var(--hl-S)">nghề</span></h1>
      <p class="lead">Mỗi nghề có mô tả công việc, con đường học, mức lương ở Việt Nam và các bằng chứng về xu hướng tuyển dụng. Bấm vào một nghề để xem chi tiết.</p>
      <div class="card filters no-print">
        <div class="filter-row">
          <label class="search"><span class="sr" style="position:absolute;left:-999px">Tìm nghề</span>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <input id="q" type="search" placeholder="Ví dụ: điều dưỡng, logistics, thiết kế" value="${esc(cat.q)}" autocomplete="off">
          </label>
          <select id="sap" aria-label="Sắp xếp">
            ${fitOK ? `<option value="phuhop" ${cat.sap === 'phuhop' ? 'selected' : ''}>Hợp với bạn nhất</option>` : ''}
            <option value="" ${!cat.sap ? 'selected' : ''}>Theo nhóm ngành</option>
            <option value="ten" ${cat.sap === 'ten' ? 'selected' : ''}>Tên A–Z</option>
            <option value="luong" ${cat.sap === 'luong' ? 'selected' : ''}>Có số liệu lương trước</option>
          </select>
        </div>
        <div class="filter-row"><span class="lbl">Sở thích</span>${RIASEC_ORDER.map((l) => `<button type="button" class="toggle" data-ma="${l}" aria-pressed="${cat.ma.includes(l)}">${letter(l)} ${RIASEC[l].name}</button>`).join('')}</div>
        <div class="filter-row"><span class="lbl">Xu hướng</span>${Object.keys(OUTLOOK).map((k) => `<button type="button" class="toggle" data-xu="${k}" aria-pressed="${cat.xu === k}">${shape(k, 12)} ${OUTLOOK[k]} (${counts[k]})</button>`).join('')}</div>
        <div class="filter-row"><span class="lbl">Con đường học</span>${Object.keys(PATHS).map((k) => `<button type="button" class="toggle" data-hoc="${k}" aria-pressed="${cat.hoc === k}">${PATHS[k]}</button>`).join('')}</div>
        <div class="filter-row"><span class="lbl">Nhóm ngành</span>
          <select id="nhom" aria-label="Nhóm ngành"><option value="">Tất cả nhóm ngành</option>${Object.entries(GROUPS).map(([k, v]) => `<option value="${k}" ${cat.nhom === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <button type="button" class="linkbtn" id="clear">Bỏ lọc</button>
        </div>
      </div>
      <div class="count-line"><span id="count" aria-live="polite"></span>${fitOK ? '' : '<a href="#/test/so-thich">Làm bài sở thích để xếp nghề theo độ phù hợp</a>'}</div>
      <div class="jobs" id="jobs"></div>
    </div></section>`,
    mount: () => {
      const draw = () => {
        const list = filterJobs(prof);
        $('#count').textContent = `Đang hiện ${list.length}/${JOBS.length} nghề`;
        if (!list.length) {
          $('#jobs').innerHTML = `<div class="card empty" style="grid-column:1/-1"><p>Không có nghề nào khớp với bộ lọc này. Bạn thử bỏ bớt điều kiện xem.</p><button type="button" class="btn small ghost" id="clear2">Bỏ lọc</button></div>`;
          $('#clear2').addEventListener('click', clearAll);
        } else if (!cat.sap) {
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
function jobPayChart(job) {
  const rows = [];
  PAY_POSTED.rows.filter((r) => r.job === job.id).forEach((r) => rows.push({ name: `${r.name} · tin tuyển dụng`, lo: r.lo, hi: r.hi, avg: r.avg, tone: job.outlook }));
  PAY_IT.rows.filter((r) => r.job === job.id).forEach((r) => rows.push({ name: `${r.name} · trung vị IT`, lo: r.entry ?? null, hi: r.entry ? r.med : null, avg: r.med, tone: job.outlook }));
  PAY_ENTRY.rows.filter((r) => r.job === job.id).forEach((r) => rows.push({ name: `${r.name} · khởi điểm`, lo: r.lo, hi: r.hi, avg: null }));
  if (!rows.length) return '';
  const M = Math.max(25, ...rows.map((r) => r.hi ?? r.avg)) + 3;
  const ticks = M > 45 ? [0, 10, 20, 30, 40, 50] : [0, 5, 10, 15, 20, 25, 30, 35, 40].filter((t) => t <= M);
  const hasIT = rows.some((r) => r.name.includes('trung vị IT'));
  return `<div class="jd-pay">${rangeChart(rows, { max: M, ticks, refs: PAY_REF, label: `Lương ${job.name}` })}<p class="note">Mỗi dòng ghi rõ loại số liệu. Thanh ngang là khoảng lương${hasIT ? ' (với số IT: từ mức của người dưới 1 năm kinh nghiệm đến trung vị)' : ''}; ký hiệu là mức trung bình hoặc trung vị.</p></div>`;
}

function viewJob(id) {
  const job = jobById[id];
  if (!job) return viewNotFound();
  const prof = profile();
  const fit = canFit(prof) ? fitJob(job, prof) : null;

  const dirIcon = { '+': ['up', '▲', 'Ủng hộ xu hướng tăng'], '-': ['down', '▼', 'Cho thấy xu hướng giảm'], '~': ['flat', '◆', 'Trung tính hoặc cần lưu ý'] };
  const evHTML = job.ev.map((e) => {
    const [cls, sym, label] = dirIcon[e.d];
    return `<li><span class="dir ${cls}" aria-label="${label}">${sym}</span><div><p>${e.text}</p>${srcTag(e.src)}</div></li>`;
  }).join('');

  const salHTML = job.salary.length
    ? job.salary.map((s) => `<div class="sal-item">${s.proxy ? '<span class="proxy">Số gần đúng, lấy từ nhóm nghề gần nhất</span>' : ''}<p>${s.text}</p>${srcTag(s.src, s.url)}</div>`).join('')
    : `<p>Chưa có khảo sát lương công khai đủ tin cậy cho riêng nghề này ở Việt Nam, nên app không ghi con số. Bạn có thể tham khảo <a href="https://www.topcv.vn/tra-cuu-muc-luong-tai-viet-nam" target="_blank" rel="noopener">công cụ tra lương của TopCV</a>, nhưng nhớ rằng đó là lương ghi trong tin tuyển dụng.</p>`;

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
          <div class="card"><h2 style="font-size:1.4rem">Nghề này làm gì</h2><p>${job.what}</p>
            <h3 style="margin-top:14px">Một ngày làm việc thường có</h3><ul class="day">${job.day.map((d) => `<li>${d}</li>`).join('')}</ul></div>

          <div class="card"><h2 style="font-size:1.4rem">Lương ở Việt Nam</h2>${jobPayChart(job)}${salHTML}
            <p class="muted" style="font-size:.88rem;margin:12px 0 0">Lương đăng tuyển là con số ghi trong tin tuyển dụng; trung vị là mức ở giữa; lương gộp là trước khi trừ bảo hiểm và thuế. <a href="#/doc-so-lieu">Cách đọc số lương</a></p></div>

          <div class="card"><h2 style="font-size:1.4rem">Xu hướng và bằng chứng</h2>
            <p style="margin:0">${badge(job.outlook)}</p>
            <ul class="ev">${evHTML}</ul>
            ${job.note ? `<div class="remark"><b>Nhận xét của La Bàn Nghề:</b> ${job.note}</div>` : ''}
          </div>
        </div>

        <div class="stack">
          ${fit ? `<div class="card fitbox"><h3>Mức hợp với bạn</h3>${fitMeter(fit.score)}${fit.why.length ? `<p style="margin:10px 0 0">Nghề này ${whyText(fit.why)}.</p>` : '<p style="margin:10px 0 0" class="muted">Nghề này không có điểm trùng nổi bật với kết quả của bạn.</p>'}</div>` : `<div class="card"><h3>Nghề này có hợp với bạn không?</h3><p class="muted">Làm bài sở thích để xem điểm phù hợp.</p><a class="btn small" href="#/test/so-thich">Làm bài sở thích</a></div>`}

          <div class="card"><h3>Học gì để vào nghề</h3><div class="chips" style="margin-bottom:8px">${job.paths.map((p) => `<span class="chip plain">${PATHS[p]}</span>`).join('')}</div><p style="margin:0">${job.study}</p></div>

          ${knowledge.length ? `<div class="card"><h3>Kiến thức quan trọng</h3><div class="chips">${knowledge.map((k) => `<span class="chip plain">${k}</span>`).join('')}</div>
            ${areas.length ? `<p class="muted" style="margin:10px 0 0;font-size:.92rem">Tương ứng với các năng lực: ${joinVi(areas.map((a) => a.short))}.</p>` : ''}</div>` : ''}

          ${styles.length ? `<div class="card"><h3>Phẩm chất công việc cần</h3><div class="chips">${styles.map((w) => {
            const hit = prof.big5 && prof.big5.show[WORK_STYLES[w].b] >= 60;
            return `<span class="chip plain" ${hit ? 'style="border-color:var(--ok);color:var(--ok)" title="Khớp với tính cách của bạn"' : ''}>${hit ? '✓ ' : ''}${WORK_STYLES[w].vi}</span>`;
          }).join('')}</div></div>` : ''}

          <div class="card"><h3>Dữ liệu gốc</h3><p class="muted" style="font-size:.92rem">Mã sở thích, kiến thức, phẩm chất và dự báo tại Mỹ lấy từ O*NET:</p>
            <div class="kv">${job.onet.map(([c, t]) => `<a class="src" href="https://www.onetonline.org/link/summary/${c}" target="_blank" rel="noopener">${c} · ${esc(t)}</a>`).join('')}</div></div>
        </div>
      </div>

      ${related.length ? `<section class="section"><div class="section-head"><h2>Nghề gần với nghề này</h2></div><div class="jobs">${related.map((j) => jobCard(j, canFit(prof) ? fitJob(j, prof) : null)).join('')}</div></section>` : ''}
    </div></section>`,
  };
}

/* ================= THỊ TRƯỜNG (biểu đồ) ================= */
function qBlock(id, q, a, body) {
  return `<article class="qb" id="${id}"><h3 class="qb-q">${q}</h3><p class="qb-a">${a}</p>${body}</article>`;
}

function viewMarket() {
  const prof = profile();
  const mine = new Set(topIds(prof));
  const star = (job) => !!job && mine.has(job);
  const hasMine = mine.size > 0;

  // 1. Nhu cầu tuyển dụng TP.HCM
  const demandRows = [...HCM_DEMAND.rows.map((r) => ({ name: r.name, v: r.v })), { name: 'Nhóm khác (nguồn không nêu chi tiết)', v: HCM_DEMAND.rest, muted: true }];
  const q1 = qBlock('q-tuyen', 'Năm 2026, TP.HCM cần tuyển những ai?',
    'Theo dự báo đầu năm 2026 của thành phố, gần 4 trong 10 chỗ trống là việc phổ thông. Nhóm cần chuyên môn chiếm phần nhỏ hơn, nhưng người giỏi về IT, dữ liệu, logistics và tài chính lại ngày càng khó tuyển.',
    `<div class="card">
      ${hbar(demandRows, { max: 40, unit: '%', label: 'Cơ cấu nhu cầu tuyển dụng TP.HCM năm 2026 theo nhóm nghề' })}
      ${srcLine('tphcm26')}
      ${vfLine(VERIFY.hcm)}
      <h4 class="c-sub">Năm 2025, thành phố cần tuyển 313.681 người. Chia theo khu vực:</h4>
      ${segmented(HCM_DEMAND.parts.map((x) => ({ name: x.id, v: (x.v / HCM_DEMAND.area2025.total) * 100 })), { label: 'Nhu cầu tuyển dụng năm 2025 theo khu vực' })}
      ${vfLine(VERIFY.hcmArea)}
      <p class="note">Bệnh viện, trường công thường tuyển qua thi viên chức, nên phần y tế và giáo dục ở đây có thể thấp hơn nhu cầu thật.</p>
      ${tableView(['Nhóm nghề', 'Tỉ lệ (%)'], demandRows.map((r) => [r.name, fmt(r.v)]).concat(HCM_DEMAND.parts.map((x) => [`Khu vực ${x.id}`, `${x.v.toLocaleString('vi-VN')} chỗ`])))}
    </div>`);

  // 2. Tín hiệu tăng trưởng
  const q2 = qBlock('q-luc-day', 'Ngành nào đang có lực đẩy?',
    'Mỗi ô dưới đây là một con số từ chính sách hoặc thống kê trong nước. Chúng đo những thứ khác nhau nên không xếp hạng được với nhau, nhưng đều cho thấy nhu cầu người làm đang lớn lên.',
    `<div class="sig-grid">${SIGNALS.map((s) => `<div class="card sig-tile">
      <div class="sig-top">${img(s.emoji, 40)}<span class="sig-f">${s.field}</span></div>
      <p class="sig-n">${s.big}${s.unit ? ` <small>${s.unit}</small>` : ''}</p>
      <p class="sig-t">${s.text}</p>
      <div class="sig-foot">${srcTag(s.src)}${s.jobs.filter((j) => jobById[j]).slice(0, 2).map((j) => `<a class="sig-job" href="#/nghe/${j}">${jobById[j].name}</a>`).join('')}</div>
      ${vfLine(s.check, true)}
    </div>`).join('')}</div>
    <h4 class="c-sub">Mặt còn lại: ngành đang cần người không có nghĩa là dễ xin việc</h4>
    <div class="counter-row">${COUNTER.map((c) => `<div class="cnt-tile"><b>${c.big}</b><p>${c.text}</p>${srcTag(c.src)}</div>`).join('')}</div>`);

  // 3. Dịch chuyển lao động
  const shiftRows = [
    { name: 'Công nghiệp, xây dựng', sub: '17,8 triệu người', d: 447400, text: '+447.400' },
    { name: 'Dịch vụ', sub: '21,6 triệu người', d: 384100, text: '+384.100' },
    { name: 'Nông, lâm, thủy sản', sub: '13,3 triệu người', d: -147700, text: '−147.700' },
  ];
  const q3 = qBlock('q-dich-chuyen', 'Người lao động đang chuyển sang làm gì?',
    'So với một năm trước, công nghiệp, xây dựng và dịch vụ có thêm hơn 830.000 người làm, còn nông, lâm, thủy sản bớt gần 150.000 người.',
    `<div class="card">${diverging(shiftRows, { label: 'Thay đổi số người có việc làm theo khu vực, 9 tháng 2026 so với cùng kỳ 2025' })}
      <div class="stat-strip">${[MARKET.facts[0], MARKET.facts[4], MARKET.facts[5]].map((x) => `<div><b>${x.value}</b><span>${x.label.split('. ')[0].replace(/,? 9 tháng 2026| quý III\/2026/g, '')}</span></div>`).join('')}</div>
      ${srcLine('gso')}
      ${vfLine(VERIFY.gso)}
      ${tableView(['Khu vực', 'Số người có việc', 'Thay đổi'], shiftRows.map((r) => [r.name, r.sub, r.text]))}
    </div>`);

  // 4. Lương tin tuyển dụng
  const postedRows = PAY_POSTED.rows.map((r) => ({ ...r, href: r.job ? `#/nghe/${r.job}` : '#/nghe?nhom=kythuat', tone: r.job ? jobById[r.job]?.outlook : null, star: star(r.job) }));
  const q4 = qBlock('q-luong', 'Tin tuyển dụng đang trả bao nhiêu?',
    'Phần lớn việc được đăng tuyển trả khoảng 8 đến 20 triệu đồng mỗi tháng. Ký hiệu ở mỗi dòng cho biết xu hướng tuyển dụng của nghề đó.',
    `<div class="card">
      ${toneLegend()}
      ${rangeChart(postedRows, { max: 26, ticks: [0, 5, 10, 15, 20, 25], refs: PAY_REF, label: 'Lương trong tin tuyển dụng theo vị trí' })}
      ${hasMine ? '<p class="note"><b class="star">★</b> là nghề nằm trong 12 nghề hợp với bạn nhất.</p>' : ''}
      <p class="note">Đây là con số doanh nghiệp ghi trong tin tuyển dụng, phần nhiều dành cho người mới hoặc ít kinh nghiệm, chưa phải lương thực nhận. Thanh ngang là khoảng phổ biến, ký hiệu là mức trung bình.</p>
      ${srcLine('topcvluong', 'gso', 'nd293')}
      ${vfLine(VERIFY.posted)}
      ${vfLine({ ...VERIFY.wage, text: 'Hai mốc so sánh (lương tối thiểu vùng, thu nhập bình quân) đều khớp với nguồn thứ hai.', with: ['ltt2', 'nso26'] })}
      ${tableView(['Vị trí', 'Trung bình (tr)', 'Khoảng phổ biến (tr)'], PAY_POSTED.rows.map((r) => [r.name, fmt(r.avg), r.lo ? `${fmt(r.lo)}–${fmt(r.hi)}` : 'không nêu']))}
    </div>`);

  // 5. Lương IT theo kinh nghiệm
  const itRows = PAY_IT.rows.map((r) => ({ ...r, href: `#/nghe/${r.job}`, star: star(r.job) }));
  const q5 = qBlock('q-kinh-nghiem', 'Làm IT, lương lên nhanh cỡ nào?',
    'Người mới vào nghề thường nhận chưa bằng một nửa mức trung vị. Lập trình back-end là ví dụ rõ: dưới 1 năm kinh nghiệm nhận 12,4 triệu, sau 1 đến 2 năm đã lên 25,35 triệu.',
    `<div class="card">
      ${barDot(itRows, { max: 52, ticks: [0, 10, 20, 30, 40, 50], label: 'Lương trung vị ngành IT và mức của người dưới 1 năm kinh nghiệm' })}
      <h4 class="c-sub">Từ dưới 1 năm lên trên 8 năm kinh nghiệm</h4>
      <div class="climb">${PAY_IT.climb.map((c) => `<div class="cl"><span class="cl-n">${c.name}</span><span class="cl-from">${fmt(c.from)}</span><span class="cl-arrow" aria-hidden="true"></span><span class="cl-to">${fmt(c.to)} tr</span><span class="cl-x">gấp ${fmt(c.to / c.from, 1)} lần</span></div>`).join('')}</div>
      ${srcLine('itviec')}
      ${vfLine(VERIFY.it)}
      ${tableView(['Vị trí', 'Trung vị (tr)', 'Dưới 1 năm (tr)'], PAY_IT.rows.map((r) => [r.name, fmt(r.med), r.entry ? fmt(r.entry) : 'không nêu']))}
    </div>`);

  // 6. Lương khởi điểm theo ngành
  const entryRows = PAY_ENTRY.rows.map((r) => ({ ...r, name: r.note ? `${r.name} (${r.note})` : r.name, avg: null, href: `#/nghe/${r.job}`, star: star(r.job) }));
  const q6 = qBlock('q-khoi-diem', 'Mới ra trường, ngành nào trả khởi điểm cao?',
    'Khoảng lương khởi điểm rất rộng, rộng nhất ở bất động sản và kiến trúc. Mức trần là con số cao nhất các doanh nghiệp được khảo sát trả, nên đừng coi đó là mức chắc chắn mình sẽ nhận.',
    `<div class="card">
      ${rangeChart(entryRows, { max: 56, ticks: [0, 10, 20, 30, 40, 50], refs: PAY_REF, label: 'Khoảng lương khởi điểm theo ngành' })}
      <p class="note">Ở trường công, giáo viên THCS, THPT mới vào nghề nhận khoảng 8,3 triệu mỗi tháng kể cả phụ cấp ưu đãi, chưa trừ bảo hiểm. ${srcTag('gvthpt')}</p>
      ${srcLine('navigos')}
      ${vfLine(VERIFY.entry)}
      ${tableView(['Ngành, vị trí', 'Khoảng lương khởi điểm (tr, lương gộp)'], PAY_ENTRY.rows.map((r) => [r.name, `${fmt(r.lo)}–${fmt(r.hi)}`]))}
    </div>`);

  // 7. Thế giới: nghề lên, nghề xuống
  // Chỉ đánh số những mục báo cáo có nêu thứ tự.
  const wefCol = (L, tone, nRanked) => `<div class="wef-col"><h4>${shape(tone)} ${L.title}</h4>
    ${nRanked ? `<ol>${L.items.slice(0, nRanked).map((x) => `<li>${x}</li>`).join('')}</ol>` : ''}
    ${L.items.length > nRanked ? `<ul class="${nRanked ? 'after-ol' : ''}">${L.items.slice(nRanked).map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
    <p class="muted">${L.note}</p></div>`;
  const q7 = qBlock('q-the-gioi', 'Thế giới 2025–2030: nghề nào lên, nghề nào xuống?',
    'Theo hơn 1.000 doanh nghiệp WEF khảo sát, nghề công nghệ tăng nhanh nhất về tỉ lệ. Nông nghiệp, giao hàng, xây dựng và chăm sóc lại tăng nhiều nhất về số người, còn việc văn phòng lặp lại giảm nhanh nhất.',
    `<div class="card"><div class="balance"><div><b>170 triệu</b><span>việc làm mới được tạo ra</span></div><div><b>92 triệu</b><span>việc làm mất đi</span></div><div><b>+78 triệu</b><span>tăng ròng đến 2030</span></div></div><div class="wef3">${wefCol(MARKET.wefUp, 'tang', 5)}${wefCol(MARKET.wefBig, 'tang', 0)}${wefCol(MARKET.wefDown, 'giam', 0)}</div>${srcLine('wef')}${vfLine(VERIFY.wef)}</div>`);

  // 8. Kỹ năng
  const q8 = qBlock('q-ky-nang', 'Doanh nghiệp cần kỹ năng gì?',
    `Ba kỹ năng tăng nhanh nhất đều về công nghệ. Phần còn lại của top 10 chủ yếu là kỹ năng con người như sáng tạo, kiên cường, tò mò và biết dẫn dắt. Doanh nghiệp dự đoán ${SKILLS.change}% kỹ năng cốt lõi của người lao động sẽ thay đổi đến năm 2030.`,
    `<div class="grid g2">
      <div class="card"><h4 class="c-sub" style="margin-top:0">Top 10 kỹ năng tăng nhanh nhất đến 2030</h4>
        <ol class="podium">${SKILLS.riseTop.map((s, i) => `<li><span class="pd-n">${i + 1}</span>${s}<span class="pd-t">công nghệ</span></li>`).join('')}</ol>
        <p class="muted" style="margin:10px 0 6px;font-size:.92rem">Cũng nằm trong top 10 (báo cáo không nêu thứ tự cụ thể):</p>
        <div class="chips">${SKILLS.riseRest.map((s) => `<span class="chip sk-${s.type}">${s.name}</span>`).join('')}</div>
      </div>
      <div class="card"><h4 class="c-sub" style="margin-top:0">Kỹ năng cốt lõi doanh nghiệp đang cần</h4>
        ${SKILLS.core.map((c) => `<div class="meter"><div class="meter-top"><span>${c.name}</span><b>${c.v}%</b></div><div class="meter-track"><i style="width:${c.v}%"></i></div><small>${c.note}</small></div>`).join('')}
        <p class="muted" style="margin:10px 0 0;font-size:.92rem">Tỉ lệ doanh nghiệp coi đó là kỹ năng cốt lõi. Tư duy phân tích đứng đầu năm thứ ba liên tiếp.</p>
      </div>
    </div>${srcLine('wefskills')}${vfLine(VERIFY.wef)}`);

  // 9. AI
  const aiRows = MARKET.aiFields.bars.map((b) => ({ name: b.name, v: b.v }));
  const q9 = qBlock('q-ai', 'AI có lấy mất việc không?',
    'WEF phân tích hơn 2.800 kỹ năng và không thấy kỹ năng nào mà AI tạo sinh hiện nay có khả năng thay thế ở mức rất cao. Ở Việt Nam, những lĩnh vực có nhiều việc lặp lại như chăm sóc khách hàng, marketing đang chịu ảnh hưởng rõ nhất.',
    `<div class="grid g2">
      <div class="card"><h4 class="c-sub" style="margin-top:0">Khả năng AI tạo sinh thay được một kỹ năng</h4>
        ${segmented(AI_SKILLS.parts, { label: 'Tỉ lệ kỹ năng theo khả năng bị AI tạo sinh thay thế' })}
        <p class="muted" style="margin:10px 0 0;font-size:.92rem">Phần "dễ thay" là phần còn lại sau hai nhóm báo cáo nêu số. Không kỹ năng nào ở mức "rất dễ thay".</p>
        ${srcLine('wefskills')}</div>
      <div class="card"><h4 class="c-sub" style="margin-top:0">Lĩnh vực ở Việt Nam chịu ảnh hưởng của AI nhiều nhất</h4>
        ${hbar(aiRows, { max: 32, unit: '%', label: 'Lĩnh vực chịu ảnh hưởng của AI theo TopCV' })}
        ${srcLine('topcv26')}
        ${vfLine({ ...VERIFY.aiVN, text: 'TopCV không công bố cách tính các tỉ lệ này, nên chỉ nên xem chúng như thứ tự tương đối.' })}</div>
    </div>
    <p class="remark">Bị AI "ảnh hưởng" thường có nghĩa là cách làm thay đổi chứ không phải nghề biến mất. Những phần việc AI còn kém, như chịu trách nhiệm, thuyết phục, chăm sóc hay xử lý tình huống mới, sẽ càng có giá. ${srcTag('ilo')}</p>`);

  const jumps = [['q-tuyen', 'Cần tuyển ai'], ['q-luc-day', 'Ngành có lực đẩy'], ['q-luong', 'Lương đăng tuyển'], ['q-kinh-nghiem', 'Lương IT'], ['q-khoi-diem', 'Lương khởi điểm'], ['q-the-gioi', 'Thế giới'], ['q-ky-nang', 'Kỹ năng'], ['q-ai', 'AI']];
  return {
    nav: 'thi-truong', title: 'Thị trường lao động',
    html: `<section class="page"><div class="wrap">
      <span class="eyebrow">số liệu 2025–2026, có nguồn</span>
      <h1 style="font-size:clamp(2rem,5vw,3.2rem)">Bức tranh <span class="hl" style="--c:var(--hl-I)">việc làm</span></h1>
      <p class="lead">Trước khi chọn ngành, bạn nên biết thị trường đang cần ai, trả bao nhiêu và đòi hỏi kỹ năng gì. Mỗi biểu đồ dưới đây trả lời một câu hỏi như vậy.</p>
      <nav class="jump no-print" aria-label="Đi tới câu hỏi">${jumps.map(([id, t]) => `<button type="button" class="toggle" data-jump="${id}">${t}</button>`).join('')}</nav>

      <section class="section"><div class="part-head"><span class="part-no">1</span><h2>Việt Nam đang cần người ở đâu</h2></div>${q1}${q2}${q3}</section>
      <section class="section"><div class="part-head"><span class="part-no">2</span><h2>Lương thật sự là bao nhiêu</h2></div>${q4}${q5}${q6}</section>
      <section class="section"><div class="part-head"><span class="part-no">3</span><h2>Thế giới và kỹ năng đến 2030</h2></div>${q7}${q8}${q9}</section>

      <section class="section"><div class="grid g2">
        <a class="card next-card" href="#/doc-so-lieu">${img('Magnifying glass tilted left/3D/magnifying_glass_tilted_left_3d.png', 44)}<div><h3>Đọc số liệu cho tỉnh</h3><p>Cách nhận ra một con số lương hay tỉ lệ việc làm đáng tin đến đâu.</p></div></a>
        <a class="card next-card" href="${canFit(prof) ? '#/ket-qua' : '#/test/so-thich'}">${img('Compass/3D/compass_3d.png', 44)}<div><h3>${canFit(prof) ? 'Xem lại kết quả của bạn' : 'Làm bài sở thích'}</h3><p>${canFit(prof) ? 'Đặt các nghề hợp với bạn cạnh xu hướng tuyển dụng.' : 'Để biết nghề nào trong các biểu đồ trên hợp với bạn.'}</p></div></a>
      </div></section>
    </div></section>`,
  };
}

/* ================= ĐỌC SỐ LIỆU CHO TỈNH ================= */
function viewReading() {
  const cards = [
    {
      emoji: 'Money bag/3D/money_bag_3d.png', h: 'Lương đăng tuyển khác lương thực nhận',
      vs: [['AI Engineer, tin tuyển dụng (TopCV)', '20,5 tr', 'trung bình'], ['Data Analyst, khảo sát người đang làm (ITviec)', '40,65 tr', 'trung vị mọi mức kinh nghiệm']],
      p: 'Cả hai con số đều đúng. Tin tuyển dụng có nhiều vị trí cho người mới, còn khảo sát gồm cả người nhiều năm kinh nghiệm, nên luôn hỏi con số đó ứng với bao nhiêu năm làm việc.',
      src: ['topcvluong', 'itviec'],
    },
    {
      emoji: 'Balance scale/3D/balance_scale_3d.png', h: 'Trung bình dễ bị kéo lên',
      vs: [['Back-end dưới 1 năm kinh nghiệm', '12,4 tr', 'trung vị'], ['Giám đốc công nghệ', '101,25 tr', 'trung vị']],
      p: 'Trung vị là mức ở giữa: một nửa số người nhận nhiều hơn, một nửa nhận ít hơn. Gộp người mới với lãnh đạo rồi tính trung bình thì con số sẽ đẹp hơn thực tế của người mới.',
      src: ['itviec'],
    },
    {
      emoji: 'Chart increasing/3D/chart_increasing_3d.png', h: 'Báo cáo tuyển dụng khác thống kê cả nước',
      vs: [['Kiến trúc, thiết kế bất động sản, dưới 2 năm (Navigos)', '18–55 tr', 'lương gộp'], ['Bình quân lao động làm công cả nước (Cục Thống kê)', '10,1 tr', 'thu nhập']],
      p: 'Báo cáo của công ty tuyển dụng cho biết các doanh nghiệp được khảo sát trả bao nhiêu, chứ không cho biết phần đông người đi làm nhận bao nhiêu.',
      src: ['navigos', 'gso'],
    },
    {
      emoji: 'School/3D/school_3d.png', h: '"98% sinh viên có việc làm"',
      vs: [['Tỉ lệ trường thường tự công bố', 'trên 90%', 'trường tự khảo sát'], ['Thất nghiệp thanh niên 15–24 tuổi ở thành thị', '10,97%', 'Cục Thống kê, 9 tháng 2026']],
      p: 'Trước khi tin, hãy hỏi trường bao nhiêu sinh viên đã trả lời khảo sát, "có việc làm" có tính cả việc trái ngành hay việc làm thêm không, và lương khởi điểm trung vị là bao nhiêu.',
      src: ['gso'],
    },
    {
      emoji: 'Crystal ball/3D/crystal_ball_3d.png', h: 'Khi hai nguồn lớn nói ngược nhau',
      vs: [['Kế toán theo WEF (thế giới)', 'giảm nhanh', ''], ['Kế toán theo dự báo của Mỹ', 'tăng nhanh hơn trung bình', '']],
      p: 'Thường cả hai đều đúng trong phạm vi của mình. Hãy hỏi đo ở nước nào, đo nhóm việc nào và phần nào của nghề đang thay đổi. Trong danh mục, những nghề như vậy mang nhãn "Tín hiệu trái chiều".',
      src: ['wef', 'onet'],
    },
    {
      emoji: 'World map/3D/world_map_3d.png', h: 'Số liệu Mỹ không phải số liệu Việt Nam',
      vs: null,
      p: 'App dùng dự báo 2025–2035 của Mỹ vì đó là bộ dự báo chi tiết theo từng nghề, công khai và cập nhật đều. Nhưng thị trường Mỹ khác Việt Nam rất nhiều, nên dự báo Mỹ luôn được ghi rõ "tại Mỹ" và không bao giờ là lý do duy nhất để gắn nhãn cho một nghề.',
      src: ['onet'],
    },
  ];
  const tests = [
    { n: 'MBTI', v: 'Chia người thành 16 kiểu, rất dễ nhớ. Nhưng đây là bộ test thương mại, và khoảng một nửa số người làm lại sau vài tuần ra kiểu khác (Pittenger, 2005).', ok: false },
    { n: 'Big Five', v: 'Đo năm đặc điểm theo mức độ thay vì chia hộp, và là mô hình tính cách được dùng nhiều nhất trong nghiên cứu tâm lý.', ok: true },
    { n: 'Holland', v: 'Mô hình sở thích nghề nghiệp phổ biến nhất trong hướng nghiệp, đã được nối sẵn với hàng trăm nghề trong O*NET.', ok: true },
    { n: 'Đa trí tuệ (MI)', v: 'Nghe rất hấp dẫn nhưng có ít bằng chứng thực nghiệm ủng hộ (Waterhouse, 2006).', ok: false },
  ];
  return {
    nav: 'doc-so-lieu', title: 'Đọc số liệu cho tỉnh',
    html: `<section class="page"><div class="wrap">
      <span class="eyebrow">trước khi tin một con số</span>
      <h1 style="font-size:clamp(2rem,5vw,3.2rem)">Đọc số liệu <span class="hl" style="--c:var(--hl-A)">cho tỉnh</span></h1>
      <p class="lead">Trên mạng có rất nhiều bài "ngành hot, lương nghìn đô". Trang này chỉ bạn cách nhận ra một con số đáng tin đến đâu, bằng chính các số liệu trong app.</p>

      <div class="three-q">
        ${[['Ai đo?', 'Cơ quan thống kê, trường học hay công ty tuyển dụng đang bán dịch vụ?'], ['Đo ai, ở đâu, khi nào?', 'Cả nước hay vài thành phố? Người mới ra trường hay cả người mười năm kinh nghiệm?'], ['Con số kiểu gì?', 'Trung bình, trung vị hay một khoảng? Trước hay sau thuế, bảo hiểm?']].map(([h, p], i) => `<div class="tq"><span class="tq-n">${i + 1}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}
      </div>

      <div class="grid g2" style="margin-top:22px">
        ${cards.map((c) => `<div class="card read-card">
          <h3>${img(c.emoji, 40)} ${c.h}</h3>
          ${c.vs ? `<div class="compare">${c.vs.map(([l, n, s]) => `<div><span class="muted">${l}</span><div class="n">${n}</div>${s ? `<span class="muted">${s}</span>` : ''}</div>`).join('')}</div>` : ''}
          <p>${c.p}</p>
          <p>${c.src.map((k) => srcTag(k)).join(' ')}</p>
        </div>`).join('')}
      </div>

      <section class="section">
        <div class="section-head"><h2>Các bài test tính cách trên mạng</h2><p>Vì sao app chọn Holland và Big Five.</p></div>
        <div class="grid g2">${tests.map((t) => `<div class="card test-verdict ${t.ok ? 'ok' : 'no'}"><span class="tv-mark" aria-hidden="true">${t.ok ? '✓' : '✕'}</span><div><h3>${t.n}</h3><p>${t.v}</p></div></div>`).join('')}</div>
        <p class="remark">Bài test trong app cũng có giới hạn. Câu hỏi được dịch từ tiếng Anh và chưa được kiểm định trên học sinh Việt Nam; bạn tự đánh giá nên tâm trạng hôm đó có thể làm lệch kết quả; và điểm phù hợp với từng nghề là công thức đơn giản do app đặt ra, không phải dự đoán bạn sẽ thành công. <a href="#/phuong-phap">Xem phương pháp</a></p>
      </section>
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
      <p class="lead">Trang này ghi lại app lấy dữ liệu từ đâu, tính điểm thế nào và có những giới hạn gì. Số liệu được truy cập ngày ${ACCESSED}.</p>

      <h2>Ba bài trắc nghiệm</h2>
      <p><b>Sở thích nghề nghiệp (48 câu)</b> dùng bộ RIASEC Markers của Armstrong, Allison và Rounds (2008), một bộ câu hỏi công khai (public domain) thuộc Interest Item Pool, dựa trên lý thuyết sáu nhóm sở thích của John Holland. Mỗi nhóm có 8 câu, trả lời từ 1 (Không thích) đến 5 (Thích). Điểm mỗi nhóm bằng (tổng − 8) ÷ 32 × 100, và mã sở thích là ba nhóm có điểm cao nhất.</p>
      <p><b>Tính cách (50 câu)</b> dùng bộ IPIP Big-Five Factor Markers 50 câu (Goldberg, 1992), cũng công khai. Câu đảo chiều được đổi điểm (6 − điểm). Điểm mỗi đặc điểm bằng (trung bình − 1) ÷ 4 × 100. Đặc điểm thứ năm hiển thị là "Ổn định cảm xúc", bằng 100 trừ điểm Nhạy cảm. Mức "cao" tính từ 60, mức "thấp" từ 40 trở xuống. Vì chưa có chuẩn so sánh cho học sinh Việt Nam, đây là vị trí trên thang đo chứ không phải thứ hạng.</p>
      <p><b>Năng lực tự đánh giá (12 lĩnh vực)</b> do La Bàn Nghề soạn. Mỗi lĩnh vực ứng với một số nhóm kiến thức (Knowledge) trong O*NET, ví dụ "Toán và tư duy logic" ứng với Mathematics.</p>
      <p>Các bản dịch tiếng Việt do La Bàn Nghề thực hiện và chưa được kiểm định tâm trắc trên học sinh Việt Nam.</p>

      <h2>Điểm phù hợp với từng nghề</h2>
      <ul>
        <li><b>Sở thích (60%)</b>: điểm của bạn ở các chữ cái trong mã nghề, chữ cái đầu nặng nhất (trọng số 1; 0,6; 0,35). Điểm này trộn mức thích tuyệt đối với thứ tự ưu tiên của riêng bạn (nhóm bạn thích nhất là 100, nhóm thích ít nhất là 0). Phần thứ tự chiếm tối đa một nửa và giảm dần khi điểm các nhóm của bạn sát nhau, vì lúc đó thứ tự kém tin cậy.</li>
        <li><b>Năng lực (25%)</b>: trung bình điểm tự đánh giá của bạn ở các lĩnh vực ứng với kiến thức quan trọng nhất của nghề theo O*NET.</li>
        <li><b>Tính cách (15%)</b>: trung bình điểm của bạn ở các đặc điểm Big Five liên quan đến phẩm chất làm việc (Work Styles) của nghề theo O*NET, ví dụ "Tỉ mỉ" ứng với Tận tâm.</li>
      </ul>
      <p>Bài nào chưa làm thì phần đó được bỏ ra và chia lại trọng số. Sở thích được đặt nặng nhất vì đây là phần có nhiều nghiên cứu nhất về sự phù hợp nghề nghiệp. Mức chữ đi kèm điểm: từ 75 là "Rất hợp", từ 60 là "Khá hợp", từ 45 là "Có thể thử". Công thức là lựa chọn của La Bàn Nghề để sắp xếp, không phải mô hình dự đoán đã được kiểm chứng.</p>

      <h2>Nhãn xu hướng</h2>
      <div class="legend">
        <div>${badge('tang')}<span>Có số liệu hoặc chính sách ở Việt Nam cho thấy thiếu người, tăng tuyển; hoặc ít nhất hai nguồn quốc tế độc lập cùng dự báo tăng và không nguồn nào nói ngược lại.</span></div>
        <div>${badge('giam')}<span>Nhiều nguồn cùng cho thấy nghề đang thu hẹp (ví dụ WEF xếp vào nhóm giảm nhanh và dự báo của Mỹ cũng giảm), không nguồn nào nói ngược lại.</span></div>
        <div>${badge('tron')}<span>Có nguồn nói tăng và có nguồn nói giảm hoặc chịu ảnh hưởng lớn của AI. Cần đọc kỹ phần bằng chứng.</span></div>
        <div>${badge('on')}<span>Chỉ có một dòng bằng chứng, thường là dự báo tại Mỹ, hoặc các nguồn chỉ dự báo ở mức trung bình. Nhãn này không có nghĩa là nghề kém.</span></div>
      </div>
      <p>Nhãn là phần tóm tắt do La Bàn Nghề gán sau khi cân nhắc bằng chứng của từng nghề. Nghề nào cũng liệt kê đủ bằng chứng kèm nguồn để bạn tự đánh giá lại.</p>

      <h2>Lương và biểu đồ</h2>
      <p>App chỉ ghi lương khi có nguồn công khai: báo cáo của ITviec (khảo sát, trung vị), Navigos Group (khảo sát doanh nghiệp, lương gộp của người dưới 2 năm kinh nghiệm), công cụ tra lương của TopCV (lương trong tin tuyển dụng), và văn bản pháp luật về lương tối thiểu, lương cơ sở, phụ cấp. Mỗi biểu đồ ở trang Thị trường chỉ dùng số liệu từ một nguồn, để các thanh so sánh được với nhau; ở trang từng nghề, mỗi dòng lương ghi rõ loại số liệu. Con số quan trọng được đối chiếu với ít nhất một nguồn thứ hai hoặc với bản gốc, và kết quả ghi ngay dưới biểu đồ: khớp, các nguồn nói khác nhau, hay mới có một nguồn. Khi chỉ có số của nhóm nghề gần nhất, app ghi rõ là "số gần đúng". Nghề không có nguồn đáng tin thì để trống.</p>
      <p>Biểu đồ màu dùng thêm hình (▲ tăng, ◆ trái chiều, ● chưa rõ, ▼ giảm) để người khó phân biệt màu vẫn đọc được, và biểu đồ nào cũng có bảng số liệu đi kèm.</p>

      <h2>Danh sách nguồn</h2>
      <ul class="src-list">${list}</ul>
      <p class="muted" style="font-size:.95rem">Tài liệu tham khảo về trắc nghiệm: Armstrong, P. I., Allison, W., & Rounds, J. (2008). Development and initial validation of brief public domain RIASEC marker scales. <i>Journal of Vocational Behavior, 73</i>, 287–299. · Goldberg, L. R. (1992). The development of markers for the Big-Five factor structure. <i>Psychological Assessment, 4</i>, 26–42. · McCrae, R. R., & Costa, P. T. (1989). Reinterpreting the Myers-Briggs Type Indicator from the perspective of the five-factor model of personality. <i>Journal of Personality, 57</i>, 17–40. · Pittenger, D. J. (2005). Cautionary comments regarding the Myers-Briggs Type Indicator. <i>Consulting Psychology Journal, 57</i>, 210–221. · Waterhouse, L. (2006). Multiple intelligences, the Mozart effect, and emotional intelligence: A critical review. <i>Educational Psychologist, 41</i>, 207–225.</p>

      <h2>Giấy phép và ghi công</h2>
      <p>This site includes information from O*NET OnLine by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. La Bàn Nghề has modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.</p>
      <p>Hình minh họa dùng bộ Fluent Emoji của Microsoft (giấy phép MIT). Phông chữ Bricolage Grotesque, Be Vietnam Pro và Patrick Hand lấy từ Google Fonts (giấy phép SIL Open Font License). Mã nguồn của app dùng giấy phép MIT.</p>

      <h2>Quyền riêng tư</h2>
      <p>Câu trả lời chỉ được lưu trong trình duyệt trên máy của bạn (localStorage) và không được gửi đi đâu. App không có tài khoản, không có quảng cáo, không dùng công cụ theo dõi. Như mọi trang web, khi tải phông chữ từ Google Fonts và hình minh họa từ jsDelivr, các dịch vụ này nhận được địa chỉ IP của bạn. Bạn có thể xóa toàn bộ kết quả ở cuối trang Kết quả.</p>
    </div></div></section>`,
  };
}

function viewNotFound() {
  return {
    nav: '', title: 'Không tìm thấy',
    html: `<section class="page"><div class="wrap"><div class="card empty">${img('Compass/3D/compass_3d.png', 88)}<h1 style="font-size:2rem">Không tìm thấy trang này</h1><p>Có thể đường dẫn đã đổi. Bạn quay về trang đầu để tìm tiếp nhé.</p><a class="btn" href="#/">Về trang đầu</a></div></div></section>`,
  };
}

render();
