import { HOLLAND_ITEMS, BIG5_ITEMS, ABILITIES, RIASEC_ORDER, WORK_STYLES } from './data/questions.js';

// ---------- Sở thích (Holland) ----------
// Mỗi nhóm 8 câu, điểm 1–5 → tổng 8–40 → quy về 0–100.
export function scoreHolland(answers) {
  const sum = {}, n = {};
  RIASEC_ORDER.forEach((t) => { sum[t] = 0; n[t] = 0; });
  HOLLAND_ITEMS.forEach((it, i) => {
    const v = answers?.[i];
    if (v) { sum[it.t] += v; n[it.t] += 1; }
  });
  const done = Object.values(n).reduce((a, b) => a + b, 0);
  if (done < HOLLAND_ITEMS.length) return null;
  const pct = {};
  RIASEC_ORDER.forEach((t) => { pct[t] = Math.round(((sum[t] - 8) / 32) * 100); });
  // Thứ tự: điểm giảm dần; hòa điểm thì giữ thứ tự R-I-A-S-E-C.
  const ranked = [...RIASEC_ORDER].sort((a, b) => pct[b] - pct[a]);
  const code = ranked.slice(0, 3).join('');
  const spread = pct[ranked[0]] - pct[ranked[5]];
  const tie = pct[ranked[2]] === pct[ranked[3]];
  // Điểm tương đối: so các nhóm với nhau trong chính người làm bài
  // (0 = nhóm bạn thích ít nhất, 100 = nhóm bạn thích nhất).
  const lo = pct[ranked[5]], hi = pct[ranked[0]];
  const rel = {};
  RIASEC_ORDER.forEach((t) => { rel[t] = hi > lo ? Math.round(((pct[t] - lo) / (hi - lo)) * 100) : 50; });
  return { pct, rel, ranked, code, spread, tie };
}

// ---------- Tính cách (Big Five, IPIP 50) ----------
export function scoreBig5(answers) {
  const sum = { E: 0, A: 0, C: 0, N: 0, O: 0 }, n = { E: 0, A: 0, C: 0, N: 0, O: 0 };
  BIG5_ITEMS.forEach((it, i) => {
    const v = answers?.[i];
    if (!v) return;
    sum[it.f] += it.k > 0 ? v : 6 - v;
    n[it.f] += 1;
  });
  const done = Object.values(n).reduce((a, b) => a + b, 0);
  if (done < BIG5_ITEMS.length) return null;
  const raw = {};
  Object.keys(sum).forEach((f) => { raw[f] = Math.round(((sum[f] / n[f] - 1) / 4) * 100); });
  // Hiển thị "Ổn định cảm xúc" = 100 - Nhạy cảm, để mọi thang đo cùng chiều "cao = nhiều đặc điểm đó".
  const show = { O: raw.O, C: raw.C, E: raw.E, A: raw.A, N: 100 - raw.N };
  const level = (x) => (x >= 60 ? 'high' : x <= 40 ? 'low' : 'mid');
  const lv = {};
  Object.keys(show).forEach((f) => { lv[f] = level(show[f]); });
  // Quy đổi gần đúng sang 4 chữ cái kiểu MBTI theo tương quan McCrae & Costa (1989).
  const mbti = [raw.E >= 50 ? 'E' : 'I', raw.O >= 50 ? 'N' : 'S', raw.A >= 50 ? 'F' : 'T', raw.C >= 50 ? 'J' : 'P'].join('');
  return { raw, show, lv, mbti };
}

// ---------- Năng lực tự đánh giá ----------
export function scoreAbilities(answers) {
  const vals = {};
  let done = 0;
  ABILITIES.forEach((a, i) => {
    const v = answers?.[i];
    if (v) { vals[a.id] = v; done++; }
  });
  if (done < ABILITIES.length) return null;
  const ranked = [...ABILITIES].sort((a, b) => vals[b.id] - vals[a.id]);
  return { vals, ranked };
}

// Bảng tra: nhóm kiến thức O*NET → lĩnh vực năng lực.
const K2A = {};
ABILITIES.forEach((a) => a.onet.forEach((k) => { K2A[k] = a.id; }));

export function jobAbilityAreas(job) {
  const ids = [];
  (job.k || []).forEach((k, i) => {
    // "English Language" của O*NET là tiếng mẹ đẻ; chỉ tính khi nó đứng trong 2 nhóm đầu (nghề cần viết, nói nhiều).
    if (k === 'English Language' && i > 1) return;
    const id = K2A[k];
    if (id && !ids.includes(id)) ids.push(id);
  });
  return ids;
}

// ---------- Độ phù hợp nghề ----------
// Sở thích: chữ cái đầu của mã nghề nặng nhất (1; 0,6; 0,35), trộn điểm tuyệt đối với điểm tương đối.
// Tổng hợp: 60% sở thích, 25% năng lực tự đánh giá, 15% tính cách (qua phẩm chất làm việc của O*NET).
// Bài nào chưa làm thì bỏ phần đó và chia lại trọng số.
const POS_W = [1, 0.6, 0.35];

export function fitJob(job, prof) {
  const parts = [];
  const why = [];
  if (prof.holland) {
    const letters = job.code.split('');
    let s = 0, r = 0, w = 0;
    letters.forEach((l, i) => { s += POS_W[i] * prof.holland.pct[l]; r += POS_W[i] * (prof.holland.rel?.[l] ?? prof.holland.pct[l]); w += POS_W[i]; });
    // Trộn mức thích tuyệt đối với thứ tự ưu tiên của riêng bạn. Khi các nhóm điểm sát nhau,
    // thứ tự đó kém tin cậy nên được tính ít hơn.
    const wRel = Math.min(0.5, (prof.holland.spread || 0) / 50);
    const interest = (1 - wRel) * (s / w) + wRel * (r / w);
    parts.push([0.6, interest]);
    const top = prof.holland.ranked.slice(0, 3);
    const shared = letters.filter((l) => top.includes(l));
    if (shared.length) why.push({ kind: 'h', letters: shared });
  }
  if (prof.abilities) {
    const areas = jobAbilityAreas(job);
    if (areas.length) {
      const avg = areas.reduce((a, id) => a + prof.abilities.vals[id], 0) / areas.length;
      parts.push([0.25, ((avg - 1) / 4) * 100]);
      const strong = areas.filter((id) => prof.abilities.vals[id] >= 4);
      if (strong.length) why.push({ kind: 'a', ids: strong });
    }
  }
  if (prof.big5 && job.w?.length) {
    const traits = [...new Set(job.w.map((x) => WORK_STYLES[x]?.b).filter(Boolean))];
    if (traits.length) {
      const avg = traits.reduce((a, t) => a + prof.big5.show[t], 0) / traits.length;
      parts.push([0.15, avg]);
      const matched = job.w.filter((x) => WORK_STYLES[x] && prof.big5.show[WORK_STYLES[x].b] >= 60);
      if (matched.length) why.push({ kind: 'w', styles: matched });
    }
  }
  if (!parts.length) return null;
  const wsum = parts.reduce((a, p) => a + p[0], 0);
  const score = Math.round(parts.reduce((a, p) => a + p[0] * p[1], 0) / wsum);
  return { score, why };
}

export function rankJobs(jobs, prof) {
  return jobs
    .map((j) => ({ job: j, fit: fitJob(j, prof) }))
    .filter((x) => x.fit)
    .sort((a, b) => b.fit.score - a.fit.score);
}

// Mức phù hợp bằng lời, để đọc nhanh.
export function fitTier(score) {
  if (score >= 75) return { key: 'a', label: 'Rất hợp' };
  if (score >= 60) return { key: 'b', label: 'Khá hợp' };
  if (score >= 45) return { key: 'c', label: 'Có thể thử' };
  return { key: 'd', label: 'Ít điểm chung' };
}
