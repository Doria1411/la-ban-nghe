// Biểu đồ dựng bằng HTML/CSS (không dùng thư viện): chữ luôn sắc, co giãn theo màn hình,
// tự đổi màu theo chế độ sáng/tối. Mọi giá trị trong tooltip đều có trong bảng số liệu đi kèm.

export const fmt = (n, d = 2) => {
  if (n === null || n === undefined) return '';
  let s = Number(n).toFixed(d);
  if (s.includes('.')) s = s.replace(/\.?0+$/, '');
  return s.replace('.', ',');
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pos = (v, min, max) => Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));

// Ký hiệu nhãn xu hướng: màu luôn đi kèm hình, không bao giờ chỉ dựa vào màu.
export const TONE = {
  tang: { label: 'Nhu cầu tăng', sym: 'up' },
  tron: { label: 'Tín hiệu trái chiều', sym: 'dia' },
  on: { label: 'Chưa có tín hiệu rõ', sym: 'dot' },
  giam: { label: 'Đang thu hẹp', sym: 'down' },
};
export function shape(tone, size = 14) {
  const t = TONE[tone] ? tone : 'none';
  const s = size, h = s / 2;
  const fill = t === 'none' ? 'fill:var(--card);stroke:var(--pencil);stroke-width:2' : `fill:var(--c-${t});stroke:var(--card);stroke-width:1.5`;
  let g;
  if (t === 'tang') g = `<path d="M${h} 1.5 L${s - 1} ${s - 2} L1 ${s - 2} Z" style="${fill}"/>`;
  else if (t === 'giam') g = `<path d="M1 2 L${s - 1} 2 L${h} ${s - 1.5} Z" style="${fill}"/>`;
  else if (t === 'tron') g = `<path d="M${h} 1 L${s - 1} ${h} L${h} ${s - 1} L1 ${h} Z" style="${fill}"/>`;
  else g = `<circle cx="${h}" cy="${h}" r="${h - 1.5}" style="${fill}"/>`;
  return `<svg class="shape" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true">${g}</svg>`;
}
export const toneLegend = (tones = ['tang', 'tron', 'on', 'giam']) =>
  `<div class="c-legend">${tones.map((t) => `<span>${shape(t)}${TONE[t].label}</span>`).join('')}</div>`;

const tip = (v, l) => `data-tip-v="${esc(v)}" data-tip-l="${esc(l)}" tabindex="0"`;
const nameCell = (r) => (r.href ? `<a class="c-name" href="${r.href}">${r.star ? '<b class="star" title="Hợp với bạn">★</b>' : ''}${esc(r.name)}</a>` : `<span class="c-name">${esc(r.name)}</span>`);

function axis(min, max, ticks, unit) {
  return `<div class="c-row c-axis" aria-hidden="true"><span></span><div class="c-plot">${ticks.map((t) => `<span class="c-tick" style="left:${pos(t, min, max)}%">${fmt(t)}</span>`).join('')}</div><span class="c-unit">${unit || ''}</span></div>`;
}
const refLines = (refs, min, max) => (refs || []).map((r) => `<i class="c-ref" style="left:${pos(r.v, min, max)}%"></i>`).join('');

export function tableView(head, rows) {
  return `<details class="tview"><summary>Xem bảng số liệu</summary><div class="tview-scroll"><table>
    <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('')}</tbody>
  </table></div></details>`;
}

// Thanh ngang một chuỗi số liệu. rows: {name, v, href?, muted?}
export function hbar(rows, { max, unit = '', digits = 2, label = '' } = {}) {
  const M = max || Math.max(...rows.map((r) => r.v));
  return `<div class="chart cbar" role="img" aria-label="${esc(label)}">${rows.map((r) => `
    <div class="c-row">${nameCell(r)}
      <div class="c-plot"><span class="c-bar${r.muted ? ' muted' : ''}" style="width:${Math.max(0.6, pos(r.v, 0, M))}%" ${tip(`${fmt(r.v, digits)}${unit}`, r.name)}></span></div>
      <span class="c-val">${fmt(r.v, digits)}${unit}</span>
    </div>`).join('')}</div>`;
}

// Khoảng lương: thanh từ thấp đến cao, ký hiệu ở mức trung bình (hình theo nhãn xu hướng).
export function rangeChart(rows, { min = 0, max, ticks, refs = [], unit = "triệu/tháng", valText, label = '' }) {
  const M = max || Math.max(...rows.map((r) => r.hi ?? r.avg));
  return `<div class="chart range" role="img" aria-label="${esc(label)}">${rows.map((r) => {
    const mid = r.avg ?? null;
    const txt = valText ? valText(r) : (mid !== null ? fmt(mid) : `${fmt(r.lo)}–${fmt(r.hi)}`);
    const tipText = r.lo !== null && r.lo !== undefined ? `${mid !== null ? `TB ${fmt(mid)} · ` : ''}${fmt(r.lo)}–${fmt(r.hi)} tr` : `TB ${fmt(mid)} tr`;
    return `<div class="c-row${r.star ? ' is-star' : ''}">${nameCell(r)}
      <div class="c-plot" ${tip(tipText, r.name)}>${refLines(refs, min, M)}
        ${r.lo !== null && r.lo !== undefined ? `<span class="c-span" style="left:${pos(r.lo, min, M)}%;width:${pos(r.hi, min, M) - pos(r.lo, min, M)}%"></span>` : ''}
        ${mid !== null ? `<span class="c-mark" style="left:${pos(mid, min, M)}%">${shape(r.tone)}</span>` : ''}
      </div>
      <span class="c-val">${txt}</span>
    </div>`;
  }).join('')}${axis(min, M, ticks || [0, 10, 20, 30, 40, 50].filter((t) => t <= M), unit)}
  ${refs.length ? `<div class="c-refkey">${refs.map((r) => `<span><i></i>${esc(r.label)}: ${fmt(r.v)} tr</span>`).join('')}</div>` : ''}</div>`;
}

// Thanh trung vị và chấm mức mới vào nghề.
export function barDot(rows, { max, ticks, label = '' }) {
  const M = max || Math.max(...rows.map((r) => r.med));
  return `<div class="chart bardot" role="img" aria-label="${esc(label)}">${rows.map((r) => `
    <div class="c-row${r.star ? ' is-star' : ''}">${nameCell(r)}
      <div class="c-plot">
        <span class="c-bar" style="width:${pos(r.med, 0, M)}%" ${tip(`${fmt(r.med)} tr`, `${r.name}: trung vị`)}></span>
        ${r.entry ? `<span class="c-dot" style="left:${pos(r.entry, 0, M)}%" ${tip(`${fmt(r.entry)} tr`, `${r.name}: dưới 1 năm kinh nghiệm`)}></span>` : ''}
      </div>
      <span class="c-val">${fmt(r.med)}</span>
    </div>`).join('')}${axis(0, M, ticks || [0, 10, 20, 30, 40, 50], 'triệu/tháng')}
    <div class="c-legend"><span><i class="k-bar"></i>Trung vị, mọi mức kinh nghiệm</span><span><i class="k-dot"></i>Người dưới 1 năm kinh nghiệm</span></div></div>`;
}

// Thay đổi có dấu: phải là tăng, trái là giảm, quanh mốc 0.
export function diverging(rows, { label = '' } = {}) {
  const M = Math.max(...rows.map((r) => Math.abs(r.d)));
  return `<div class="chart diverge" role="img" aria-label="${esc(label)}">${rows.map((r) => {
    const w = (Math.abs(r.d) / M) * 50;
    const up = r.d >= 0;
    return `<div class="c-row"><span class="c-name">${esc(r.name)}<small>${esc(r.sub || '')}</small></span>
      <div class="c-plot"><i class="c-zero"></i><span class="c-bar ${up ? 'pos' : 'neg'}" style="${up ? 'left:50%' : `left:${50 - w}%`};width:${w}%" ${tip(r.text, r.name)}></span></div>
      <span class="c-val">${up ? '▲' : '▼'} ${esc(r.text)}</span></div>`;
  }).join('')}</div>`;
}

// Một tổng thể chia phần (thanh phân đoạn cao 28px).
export function segmented(parts, { label = '', unit = '%' } = {}) {
  return `<div class="chart seg" role="img" aria-label="${esc(label)}"><div class="seg-bar">${parts.map((p, i) => `
    <span class="seg-part s${i}" style="flex:${p.v}" ${tip(`${fmt(p.v, 1)}${unit}`, p.name)}>${p.v >= 12 ? `${fmt(p.v, 1)}${unit}` : ''}</span>`).join('')}</div>
    <div class="c-legend">${parts.map((p, i) => `<span><i class="k-seg s${i}"></i>${esc(p.name)}${p.v < 12 ? ` · ${fmt(p.v, 1)}${unit}` : ''}</span>`).join('')}</div></div>`;
}

// Bản đồ nghề cá nhân: mỗi hàng một nhãn xu hướng, trục ngang là điểm phù hợp.
export function fitMap(items, { min = 0, max = 100, numbered = [] } = {}) {
  const rows = ['tang', 'tron', 'on', 'giam'];
  return `<div class="chart fitmap" role="img" aria-label="Các nghề xếp theo độ phù hợp với bạn và xu hướng tuyển dụng">${rows.map((t) => `
    <div class="c-row"><span class="c-name">${shape(t)} ${TONE[t].label}</span>
      <div class="c-plot">${(() => {
        // Chấm đánh số nằm quá sát nhau thì xếp so le lên xuống để không che nhau.
        const mine = items.filter((x) => x.tone === t);
        const nums = mine.filter((x) => numbered.includes(x.id)).sort((a, b) => a.v - b.v);
        const dy = {};
        let k = 0;
        nums.forEach((x, i) => { k = i > 0 && x.v - nums[i - 1].v < 6 ? k + 1 : 0; dy[x.id] = [0, -11, 11, -22, 22][k] || 0; });
        return mine.map((x) => {
          const n = numbered.indexOf(x.id);
          const shift = n >= 0 && dy[x.id] ? `;margin-top:${dy[x.id]}px` : '';
          return `<a class="fm-dot${x.top ? ' top' : ''}${n >= 0 ? ' num' : ''}" href="${x.href}" style="left:${pos(x.v, min, max)}%;--c:var(--c-${t})${shift}" ${tip(`${x.v} điểm`, x.name)}>${n >= 0 ? n + 1 : ''}</a>`;
        }).join('');
      })()}</div></div>`).join('')}
    ${axis(min, max, [0, 25, 50, 75, 100].filter((v) => v >= min && v <= max), 'điểm phù hợp')}</div>`;
}

// Tooltip dùng chung: gắn một lần cho cả trang.
export function initTooltips() {
  if (document.getElementById('ctip')) return;
  const box = document.createElement('div');
  box.id = 'ctip';
  box.setAttribute('role', 'tooltip');
  box.hidden = true;
  const v = document.createElement('b');
  const l = document.createElement('span');
  box.append(v, l);
  document.body.appendChild(box);
  const show = (el, x, y) => {
    v.textContent = el.dataset.tipV;
    l.textContent = el.dataset.tipL;
    box.hidden = false;
    const r = box.getBoundingClientRect();
    const left = Math.min(window.innerWidth - r.width - 8, Math.max(8, x - r.width / 2));
    const top = y - r.height - 12 < 8 ? y + 18 : y - r.height - 12;
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
  };
  const hide = () => { box.hidden = true; };
  document.addEventListener('pointerover', (e) => {
    const el = e.target.closest('[data-tip-v]');
    if (el) show(el, e.clientX, e.clientY); else hide();
  });
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest('[data-tip-v]');
    if (el && !box.hidden) show(el, e.clientX, e.clientY);
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest('[data-tip-v]');
    if (!el) return hide();
    const r = el.getBoundingClientRect();
    show(el, r.left + r.width / 2, r.top);
  });
  document.addEventListener('focusout', hide);
  window.addEventListener('scroll', hide, { passive: true });
}
