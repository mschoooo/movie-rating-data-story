/* Pure monochrome static SVG charts driven by chart-data.js and verified team analysis records. */
const D = window.chartData;
const fmt = (v, d = 1) => Number(v).toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d });
const T = (x, y, s, cls = '', extra = '') => `<text x="${x}" y="${y}" class="vtext ${cls}" ${extra}>${s}</text>`;
const L = (x1, y1, x2, y2, cls = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
const R = (x, y, w, h, cls = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" class="${cls}"/>`;
const V = (w, h, body, label) => `<svg class="viz" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const path = (pts) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
const caption = (text) => `<p class="chart-caption">${text}</p>`;

const GENRE_KO = {
  Western: '서부극',
  Mystery: '미스터리',
  Animation: '애니메이션',
  Crime: '범죄',
  Action: '액션',
  Drama: '드라마',
  Horror: '공포',
  Family: '가족',
  History: '역사',
  Foreign: '외국영화'
};

// Slide 02: Fig 1 Rating Distribution (0.5 ~ 5.0)
function ratingDistChart() {
  const rd = D.rating_dist;
  const W = 1560, H = 370, Lx = 96, Rx = 1500, Ty = 52, By = 308;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / rd.scores.length, barW = stepW * 0.56;
  const maxC = 2_900_000;
  const py = (c) => By - (c / maxC) * plotH;
  let s = '';
  [0, 1_000_000, 2_000_000, 2_500_000].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 14, py(v) + 6, `${Math.round(v / 10000)}만`, 'axis', 'text-anchor="end"');
  });
  // Vertical split between 3.5 (index 6) and 4.0 (index 7)
  const splitX = Lx + 7 * stepW;
  s += L(splitX, Ty - 26, splitX, By, 'vbaseline');
  s += T(splitX - 16, Ty - 10, '4점 미만 = Dislike (50.8%)', 'axis', 'text-anchor="end"');
  s += T(splitX + 16, Ty - 10, '4점 이상 = Like (49.2%)', 'annotation');

  rd.scores.forEach((sc, i) => {
    const cx = Lx + (i + 0.5) * stepW;
    const c = rd.counts[i];
    const h = By - py(c);
    s += R(cx - barW / 2, py(c), barW, h, sc >= 4.0 ? 'vbar focus' : 'vbar secondary');
    s += T(cx, py(c) - 10, `${(c / 10000).toFixed(0)}만`, 'point-label', 'text-anchor="middle"');
    s += T(cx, By + 30, sc.toFixed(1), 'axis', 'text-anchor="middle"');
  });
  s += T(Rx, By + 56, '평점 구간 (0.5 ~ 5.0점 · 전체 8,854,918건)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '전체 885만 평점 분포 히스토그램');
}

// Slide 03 Left: Fig 5 Genre Like Ratio (compact 2-up)
function genreChartCompact() {
  const picks = ['Western', 'Mystery', 'Animation', 'Crime', 'Action', 'Drama', 'Horror', 'Family', 'History', 'Foreign'];
  const byName = Object.fromEntries((D.genres || []).map((g) => [g.genre, g]));
  const rows = picks.map((k) => byName[k]).filter(Boolean);
  const W = 800, H = 430, Lx = 126, Rx = 735, Ty = 28, rowH = 36;
  const x = (r) => Lx + (r / 0.65) * (Rx - Lx);
  const meanX = x(D.rating_dist.like_share);
  let s = '';
  [0, 0.2, 0.4, 0.6].forEach((v) => {
    s += L(x(v), Ty - 6, x(v), Ty + rows.length * rowH, v === 0 ? 'vaxis' : 'vgrid');
    s += T(x(v), Ty + rows.length * rowH + 26, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="middle"');
  });
  s += L(meanX, Ty - 6, meanX, Ty + rows.length * rowH, 'vbaseline');
  s += T(meanX + 6, Ty - 10, `전체 평균 ${(D.rating_dist.like_share * 100).toFixed(1)}%`, 'axis');
  rows.forEach((d, i) => {
    const y = Ty + i * rowH;
    const hl = d.genre === 'Horror' || i === 0 || i === rows.length - 1;
    s += T(Lx - 12, y + 20, GENRE_KO[d.genre] || d.genre, 'axis', 'text-anchor="end"');
    s += R(Lx, y + 5, x(d.rate) - Lx, 20, hl ? 'vbar focus' : 'vbar secondary');
    s += T(x(d.rate) + 8, y + 20, `${(d.rate * 100).toFixed(1)}%`, 'point-label');
  });
  return V(W, H, s, '주요 10개 장르별 실제 Like 비율 수평 막대 차트');
}

// Slide 03 Right: Fig 6 Release Decade Like Ratio
function decadeChartCompact() {
  const rows = D.decades || [];
  const W = 800, H = 430, Lx = 68, Rx = 768, Ty = 34, By = 368;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / rows.length, barW = stepW * 0.58;
  const py = (r) => By - (r / 0.7) * plotH;
  const meanY = py(D.rating_dist.like_share);
  let s = '';
  [0, 0.2, 0.4, 0.6].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, py(v) + 6, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="end"');
  });
  s += L(Lx, meanY, Rx, meanY, 'vbaseline');
  s += L(Rx - 190, Ty - 10, Rx - 156, Ty - 10, 'vbaseline') + T(Rx, Ty - 4, `전체 평균 ${(D.rating_dist.like_share * 100).toFixed(1)}%`, 'axis', 'text-anchor="end"');
  rows.forEach((d, i) => {
    const cx = Lx + (i + 0.5) * stepW;
    const h = By - py(d.rate);
    const hl = d.rate >= 0.52 || d.rate <= 0.40;
    s += R(cx - barW / 2, py(d.rate), barW, h, hl ? 'vbar focus' : 'vbar secondary');
    s += T(cx, py(d.rate) - 10, `${(d.rate * 100).toFixed(0)}%`, 'point-label', 'text-anchor="middle"');
    s += T(cx, By + 28, d.decade.replace('s', ''), 'axis', 'text-anchor="middle"');
  });
  s += T(Rx, By + 56, '개봉 연대 (1920~2010년대)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '개봉 연대별 실제 Like 비율 막대 차트');
}

// Slide 04: A vs B hypothetical comparison
function groupBars() {
  const rows = [
    ['A', 80, 90, -10],
    ['B', 60, 30, 30]
  ];
  const W = 1560, H = 500;
  let out = '';
  out += R(220, 12, 22, 22, 'vbar focus') + T(254, 31, '공포영화 Like 비율', 'legend-muted');
  out += R(530, 12, 22, 22, 'vbar secondary') + T(564, 31, '전체 영화 Like 비율', 'legend-muted');
  out += T(1330, 31, '상대적 선호', 'legend-muted');
  rows.forEach((r, i) => {
    const y = 92 + i * 210;
    if (i === 1) out += L(0, y - 34, W, y - 34, 'vgrid');
    out += T(24, y + 76, r[0], 'axis-big');
    out += T(120, y + 28, '공포영화', 'axis');
    out += R(220, y + 4, r[1] * 9.5, 36, 'vbar focus');
    out += T(220 + r[1] * 9.5 + 18, y + 32, `${r[1]}%`, 'value');
    out += T(120, y + 92, '전체 영화', 'axis');
    out += R(220, y + 68, r[2] * 9.5, 36, 'vbar secondary');
    out += T(220 + r[2] * 9.5 + 18, y + 96, `${r[2]}%`, 'value');
    out += T(1330, y + 68, `${r[3] > 0 ? '+' : '−'}${Math.abs(r[3])}%p`, 'delta');
  });
  return V(W, H, out, '공포영화와 전체 영화 Like 비율 비교 막대 그래프');
}

// Slide 05 Left: Fig U5 style User Ratio vs Horror Ratio
function horrorChart() {
  const b = D.horror.bins;
  const W = 800, H = 410, Lx = 72, Rx = 768, Ty = 28, By = 342;
  const x = (v) => Lx + v * (Rx - Lx);
  const y = (v) => By - v * (By - Ty);
  let s = '';
  [0, 0.25, 0.5, 0.75, 1].forEach((v) => {
    s += L(x(v), Ty, x(v), By, v === 0 ? 'vaxis' : 'vgrid');
    s += T(x(v), By + 28, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="middle"');
    s += L(Lx, y(v), Rx, y(v), v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, y(v) + 6, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="end"');
  });
  s += L(x(0), y(0), x(1), y(1), 'vbaseline');
  const q25 = b.map((d) => [x(d.x), y(d.q25)]);
  const q75 = b.map((d) => [x(d.x), y(d.q75)]);
  s += `<path d="${path(q25)} ${q75.reverse().map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')} Z" class="vband"/>`;
  s += `<path d="${path(b.map((d) => [x(d.x), y(d.y)]))}" class="vline"/>`;
  b.forEach((d, i) => {
    const r = 4.5 + Math.sqrt(d.n) / 19;
    s += `<circle cx="${x(d.x).toFixed(1)}" cy="${y(d.y).toFixed(1)}" r="${r.toFixed(1)}" class="vpoint ${i === 5 ? 'focus' : 'solid'}"/>`;
  });
  s += T(Rx, By + 56, '가로: 평소 Like 비율  ·  세로: 공포영화 Like 비율 (중앙값·사분위)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '평소 Like 비율과 공포영화 Like 비율 관계 그래프');
}

// Slide 05 Right: Correlation r of all 8 content features with User Like Ratio (~0.9 -> breaks Naive Bayes independence!)
function contentCorrChart() {
  const rows = [
    { name: '언어', r: 0.957, hi: true },
    { name: '장르', r: 0.955, hi: true },
    { name: '제작 국가', r: 0.937, hi: true },
    { name: '상영 시간', r: 0.916, hi: true },
    { name: '개봉 연대', r: 0.884, hi: true },
    { name: '제작사', r: 0.753, hi: false },
    { name: '감독 (0.7%)', r: 0.655, hi: false },
    { name: '배우 (3%)', r: 0.637, hi: false },
    { name: '영화 Like 비율 (참고)', r: 0.016, hi: false, ref: true }
  ];
  const W = 800, H = 410, Lx = 205, Rx = 735, Ty = 28, rowH = 36;
  const x = (v) => Lx + (v / 1.05) * (Rx - Lx);
  let s = '';
  [0, 0.25, 0.5, 0.75, 1.0].forEach((v) => {
    s += L(x(v), Ty - 6, x(v), Ty + rows.length * rowH, v === 0 ? 'vaxis' : 'vgrid');
    s += T(x(v), Ty + rows.length * rowH + 26, v.toFixed(2), 'axis', 'text-anchor="middle"');
  });
  s += L(x(0.9), Ty - 6, x(0.9), Ty + rows.length * rowH, 'vbaseline');
  s += T(x(0.9) - 6, Ty - 10, 'r ≈ 0.9 (강한 중복)', 'axis', 'text-anchor="end"');
  rows.forEach((d, i) => {
    const y = Ty + i * rowH;
    if (d.ref) s += L(0, y - 3, Rx + 30, y - 3, 'vgrid');
    s += T(Lx - 12, y + 20, d.name, d.hi ? 'annotation' : 'axis', 'text-anchor="end"');
    const w = Math.max(5, x(d.r) - Lx);
    s += R(Lx, y + 5, w, 20, d.hi ? 'vbar focus' : d.ref ? 'vbar secondary' : 'vbar mid');
    const label = d.ref ? '−0.031 / +0.016 (독립)' : d.r.toFixed(3);
    s += T(Lx + w + 8, y + 20, label, d.hi ? 'point-label' : 'axis');
  });
  s += T(Rx, Ty + rows.length * rowH + 54, '사용자 전체 Like 비율과의 상관계수 (r)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '영화 속성 8항목과 사용자 전체 Like 비율의 상관계수 막대 차트');
}

// Slide 06: Fig U8 4-Panel Dual Histograms (Like vs Dislike)
function dualHistPanel(panelData, xTicks, xCaption) {
  const a = panelData.like;
  const b = panelData.dislike;
  const W = 790, H = 248, Lx = 34, Rx = 766, Ty = 34, By = 192;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / a.length, barW = Math.max(4, stepW * 0.44);
  const maxV = Math.max(...a, ...b);
  let s = '';
  for (let i = 0; i < a.length; i++) {
    const x = Lx + i * stepW;
    const ha = (a[i] / maxV) * plotH;
    const hb = (b[i] / maxV) * plotH;
    s += R(x, By - hb, barW, hb, 'vhist secondary');
    s += R(x + barW, By - ha, barW, ha, 'vhist focus');
  }
  s += L(Lx, By, Rx, By, 'vaxis');
  xTicks.forEach(([pos, lbl]) => {
    s += T(Lx + pos * plotW, By + 24, lbl, 'axis', 'text-anchor="middle"');
  });
  s += R(Lx, 6, 16, 16, 'vbar focus') + T(Lx + 22, 20, 'Like', 'legend-muted');
  s += R(Lx + 88, 6, 16, 16, 'vbar secondary') + T(Lx + 110, 20, 'Dislike', 'legend-muted');
  s += T(Rx, 20, `평균 차이 gap = ${panelData.gap.toFixed(3)}`, 'annotation', 'text-anchor="end"');
  s += T(Rx, By + 48, xCaption, 'axis', 'text-anchor="end"');
  return V(W, H, s, xCaption);
}

// Slide 07 Left: Fig T1 Gap Comparison
function contentGapChart() {
  const items = [
    { name: '사용자 Like 비율 (평점)', gap: 0.145, rating: true },
    { name: '영화 Like 비율 (평점)', gap: 0.141, rating: true },
    { name: '장르 (98%)', gap: 0.000, rating: false },
    { name: '개봉 연대 (88%)', gap: -0.001, rating: false },
    { name: '상영 시간 (98%)', gap: 0.000, rating: false },
    { name: '제작 국가 (90%)', gap: 0.000, rating: false },
    { name: '언어 (94%)', gap: 0.000, rating: false },
    { name: '제작사 (31%)', gap: 0.000, rating: false },
    { name: '배우 주연 3명 (3%)', gap: 0.000, rating: false },
    { name: '감독 (0.7%)', gap: 0.000, rating: false }
  ];
  const W = 790, H = 460, Lx = 228, Rx = 720, Ty = 36, rowH = 38;
  const x = (v) => Lx + (Math.max(0, v) / 0.16) * (Rx - Lx);
  let s = '';
  s += R(Lx, 4, 16, 16, 'vbar focus') + T(Lx + 24, 18, '평점 기반 단서', 'legend-muted');
  s += R(Lx + 178, 4, 16, 16, 'vbar secondary') + T(Lx + 202, 18, '영화 속성 8항목 (커버리지)', 'legend-muted');
  [0, 0.05, 0.10, 0.15].forEach((v) => {
    s += L(x(v), Ty, x(v), Ty + items.length * rowH, v === 0 ? 'vaxis' : 'vgrid');
    s += T(x(v), Ty + items.length * rowH + 26, v.toFixed(2), 'axis', 'text-anchor="middle"');
  });
  items.forEach((d, i) => {
    const y = Ty + i * rowH;
    if (i === 2) s += L(0, y - 3, Rx + 50, y - 3, 'vbaseline');
    s += T(Lx - 12, y + 22, d.name, d.rating ? 'annotation' : 'axis', 'text-anchor="end"');
    const w = d.rating ? x(d.gap) - Lx : 4;
    s += R(Lx, y + 7, w, 18, d.rating ? 'vbar focus' : 'vbar secondary');
    s += T(Lx + w + 10, y + 22, d.gap < 0 ? '−0.001' : d.gap.toFixed(3), d.rating ? 'point-label' : 'axis');
  });
  return V(W, H, s, '평점 기반 단서와 영화 정보 8항목의 Like·Dislike 평균 차이(gap) 비교');
}

// Slide 07 Right: Fig U7 Extreme Ratios when Few Ratings
function extremeRatioChart() {
  const bars = [
    ['1편', 100.0],
    ['2편', 57.2],
    ['3~4편', 30.4],
    ['5~9편', 10.8],
    ['10~19편', 2.4],
    ['20편+', 0.3]
  ];
  const W = 790, H = 460, Lx = 76, Rx = 760, Ty = 44, By = 382;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / bars.length, barW = stepW * 0.54;
  const py = (v) => By - (v / 108) * plotH;
  let s = '';
  [0, 20, 40, 60, 80, 100].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, py(v) + 6, `${v}%`, 'axis', 'text-anchor="end"');
  });
  bars.forEach(([lbl, v], i) => {
    const cx = Lx + (i + 0.5) * stepW;
    const h = Math.max(3, By - py(v));
    s += R(cx - barW / 2, py(v), barW, h, i < 3 ? 'vbar focus' : 'vbar secondary');
    s += T(cx, py(v) - 10, `${v.toFixed(v >= 10 ? 0 : 1)}%`, 'point-label', 'text-anchor="middle"');
    s += T(cx, By + 28, lbl, 'axis', 'text-anchor="middle"');
  });
  s += T(Rx, By + 58, '장르 내 평가 영화 편수  ·  세로: Like 비율이 0% 또는 100%인 극단 비중', 'axis', 'text-anchor="end"');
  return V(W, H, s, '평가 편수가 적을수록 Like 비율이 0 또는 1로 극단화되는 비율');
}

function monoLineChart(series, labels, min = 1, max = 5) {
  const W = 940, H = 460, x0 = 64, x1 = 860, y0 = 36, y1 = 388;
  const px = (i) => x0 + (i * (x1 - x0)) / (labels.length - 1);
  const py = (v) => y0 + ((max - v) * (y1 - y0)) / (max - min);
  let s = '';
  for (let v = Math.ceil(min); v <= max; v++) {
    const y = py(v);
    s += L(x0, y, x1, y, v === Math.ceil(min) ? 'vaxis' : 'vgrid');
    s += T(x0 - 16, y + 7, String(v), 'axis', 'text-anchor="end"');
  }
  labels.forEach((t, i) => {
    s += T(px(i), y1 + 40, t, 'axis', 'text-anchor="middle"');
  });
  for (const a of series) {
    const pts = a.values.map((v, i) => [px(i), py(v)]);
    s += `<path d="${path(pts)}" class="${a.lineClass}"/>`;
    a.values.forEach((v, i) => {
      s += `<circle cx="${px(i)}" cy="${py(v)}" r="7" class="${a.pointClass}"/>`;
    });
    const lastX = px(a.values.length - 1);
    const lastY = py(a.values[a.values.length - 1]);
    if (a.label) {
      s += T(lastX + 18, lastY + 7 + (a.labelDy || 0), a.label, 'annotation');
    }
  }
  return V(W, H, s, '사용자별 영화 평점 패턴 비교 선 그래프');
}

// Slide 10 Left: image1.png Common Movies Distribution (2-movie bins 0..60+)
function commonMoviesHist() {
  const cm = D.common_movies;
  const h = cm.hist_0_40p;
  const W = 800, H = 410, Lx = 76, Rx = 768, Ty = 52, By = 342;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / h.length, barW = Math.max(5, stepW - 3);
  const maxV = Math.ceil(Math.max(...h) / 10000) * 10000;
  let s = '';
  for (let v = 0; v <= maxV; v += Math.max(10000, Math.round(maxV / 3 / 10000) * 10000)) {
    const y = By - (v / maxV) * plotH;
    s += L(Lx, y, Rx, y, v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, y + 6, `${Math.round(v / 10000)}만`, 'axis', 'text-anchor="end"');
  }
  h.forEach((c, i) => {
    const bh = (c / maxV) * plotH;
    s += R(Lx + i * stepW, By - bh, barW, bh, i >= 5 ? 'vhist focus' : 'vhist secondary');
  });
  const x10 = Lx + 5 * stepW;
  s += L(x10, Ty - 16, x10, By, 'vbaseline');
  s += T(x10 + 10, Ty - 2, `최소 10편 이상 (평균 ${cm.mean}편 · 중앙값 ${cm.median}편)`, 'annotation');
  [0, 10, 20, 30, 40, 50, 60].forEach((v) => {
    s += T(Lx + (v / 60) * plotW, By + 28, v === 60 ? '60+' : String(v), 'axis', 'text-anchor="middle"');
  });
  s += T(Rx, By + 56, '문제지 사용자–평가자 간 공통 평가 영화 수 (편)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '문제지 사용자와 영화 평가자 간 공통 평가 영화 수 분포');
}

// Slide 10 Right: image3.png Remaining Similar People (log scale 1 ~ 1,000)
function remainingPeersChart() {
  const ns = [5, 10, 15, 20, 25, 30, 35, 40];
  const series = [
    { name: 'r ≥ 0.0', vals: [714, 660, 583, 498, 419, 337, 254, 180], line: 'vline-pale', pt: 'vpoint gray', dy: 5 },
    { name: 'r ≥ 0.3', vals: [266, 242, 210, 172, 140, 109, 78, 52], line: 'vline-dashed', pt: 'vpoint', dy: 5 },
    { name: 'r ≥ 0.5', vals: [70, 51, 35, 26, 18, 12, 8, 5], line: 'vline', pt: 'vpoint focus', dy: 5 },
    { name: 'r ≥ 0.7', vals: [11, 4, 2, 1, null, null, null, null], line: 'vline-dotted', pt: 'vpoint', dy: -12 }
  ];
  const W = 800, H = 410, Lx = 76, Rx = 700, Ty = 52, By = 342;
  const px = (i) => Lx + 24 + (i * (Rx - Lx - 48)) / (ns.length - 1);
  const py = (v) => By - (Math.log10(v) / 3) * (By - Ty);
  let s = '';
  [1, 10, 100, 1000].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 1 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, py(v) + 6, `${v}명`, 'axis', 'text-anchor="end"');
  });
  s += L(Lx, py(25), Rx, py(25), 'vbaseline');
  s += T(Lx + 8, py(25) - 8, '참고 목표 25명', 'axis');
  ns.forEach((n, i) => {
    s += T(px(i), By + 28, `${n}편`, 'axis', 'text-anchor="middle"');
  });
  series.forEach((sr) => {
    const valid = sr.vals.map((v, i) => (v ? [px(i), py(v)] : null)).filter(Boolean);
    s += `<path d="${path(valid)}" class="${sr.line}"/>`;
    valid.forEach(([x, y]) => {
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" class="${sr.pt}"/>`;
    });
    const last = valid[valid.length - 1];
    s += T(last[0] + 10, last[1] + sr.dy, sr.name, 'axis');
  });
  s += T(Rx, By + 56, '최소 공통 영화 수 (N)  ·  세로: 문제당 남는 유사 사용자 수 (중앙값, 로그 축)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '최소 공통 영화 수와 상관계수 기준선별 남는 유사 사용자 수');
}

// Slide 11: image2.png common x r
function commonByRChart() {
  const labels = ['~−0.5', '−0.5~−0.2', '−0.2~0.2', '0.2~0.5', '0.5~0.8', '0.8~'];
  const series = [
    { name: '공통 20편+', vals: [51.8, 54.2, 57.5, 60.6, 64.0, 71.9], line: 'vline', pt: 'vpoint focus', dy: -4 },
    { name: '공통 10~19편', vals: [54.1, 56.2, 57.1, 58.7, 60.6, 62.8], line: 'vline-dashed', pt: 'vpoint', dy: 0 },
    { name: '공통 5~9편', vals: [56.0, 57.5, 57.0, 58.1, 59.5, 60.5], line: 'vline-dotted', pt: 'vpoint gray', dy: 4 },
    { name: '공통 3~4편', vals: [57.5, 56.6, 56.3, 57.4, 58.3, 58.7], line: 'vline-pale', pt: 'vpoint gray', dy: 12 }
  ];
  const W = 940, H = 480, Lx = 76, Rx = 810, Ty = 36, By = 398;
  const px = (i) => Lx + 28 + (i * (Rx - Lx - 56)) / (labels.length - 1);
  const py = (v) => By - ((v - 50) / 25) * (By - Ty);
  let s = '';
  [50, 55, 60, 65, 70, 75].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 50 ? 'vaxis' : 'vgrid');
    s += T(Lx - 14, py(v) + 6, `${v}%`, 'axis', 'text-anchor="end"');
  });
  s += L(Lx, py(58.7), Rx, py(58.7), 'vbaseline');
  s += T(Lx + 10, py(58.7) - 10, '무작위 기준 58.7%', 'axis');
  labels.forEach((lb, i) => {
    s += T(px(i), By + 32, lb, 'axis', 'text-anchor="middle"');
  });
  series.forEach((sr) => {
    const pts = sr.vals.map((v, i) => [px(i), py(v)]);
    s += `<path d="${path(pts)}" class="${sr.line}"/>`;
    sr.vals.forEach((v, i) => {
      s += `<circle cx="${px(i)}" cy="${py(v)}" r="6" class="${sr.pt}"/>`;
    });
    const lastY = py(sr.vals[sr.vals.length - 1]);
    s += T(Rx + 8, lastY + 5 + sr.dy, sr.name, 'axis');
  });
  s += T((Lx + Rx) / 2, By + 68, '피어슨 상관계수 (r) 구간', 'axis', 'text-anchor="middle"');
  return V(W, H, s, '공통 영화 수 구간별 상관계수에 따른 판단 일치율');
}

// Slide 12: image5.png r -> agreement
function rCurveChart() {
  const ptsData = [
    [-0.80, 55.3], [-0.50, 54.1], [-0.30, 55.4], [-0.10, 56.6],
    [0.05, 57.5], [0.15, 58.3], [0.25, 59.1], [0.35, 60.3],
    [0.45, 61.5], [0.55, 62.2], [0.65, 63.1], [0.75, 63.6],
    [0.85, 64.3], [0.95, 60.7]
  ];
  const W = 940, H = 480, Lx = 76, Rx = 890, Ty = 40, By = 398;
  const px = (r) => Lx + ((r + 0.9) / 1.95) * (Rx - Lx);
  const py = (v) => By - ((v - 53) / 13) * (By - Ty);
  let s = '';
  s += R(Lx, Ty, px(0) - Lx, By - Ty, 'vband');
  [54, 56, 58, 60, 62, 64, 66].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 54 ? 'vaxis' : 'vgrid');
    s += T(Lx - 14, py(v) + 6, `${v}%`, 'axis', 'text-anchor="end"');
  });
  s += L(Lx, py(58.7), Rx, py(58.7), 'vbaseline');
  s += T(Rx, py(58.7) + 22, '무작위 기준 58.7%', 'axis', 'text-anchor="end"');
  s += L(px(0.25), Ty, px(0.25), By, 'vbaseline');
  s += T(px(0.25) + 10, Ty + 22, '선정 기준 r ≥ 0.25', 'annotation');
  s += T(Lx + 14, Ty + 22, '음수 상관 (제외)', 'axis');
  [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1.0].forEach((r) => {
    s += T(px(r), By + 32, r.toFixed(2), 'axis', 'text-anchor="middle"');
  });
  s += `<path d="${path(ptsData.map(([r, v]) => [px(r), py(v)]))}" class="vline"/>`;
  ptsData.forEach(([r, v]) => {
    const isKey = r === 0.25 || r === 0.85;
    s += `<circle cx="${px(r).toFixed(1)}" cy="${py(v).toFixed(1)}" r="${isKey ? 8 : 5.5}" class="vpoint ${r >= 0.25 ? 'focus' : ''}"/>`;
  });
  s += T(px(0.85), py(64.3) - 16, '64.3%', 'point-label', 'text-anchor="middle"');
  s += T(px(0.95), py(60.7) + 28, '60.7% (256쌍)', 'axis', 'text-anchor="end"');
  s += T((Lx + Rx) / 2, By + 68, '피어슨 상관계수 (r) · 공통 영화 10편 이상', 'axis', 'text-anchor="middle"');
  return V(W, H, s, '상관계수 구간별 판단 일치율 곡선');
}

// Slide 13 Left: image4.png common movies -> agreement
function commonTrustChart() {
  const labels = ['3~5', '6~10', '11~15', '16~20', '21~25', '26~30', '31~40', '41~90'];
  const r05 = [58.6, 60.0, 60.6, 61.0, 62.8, 63.5, 64.0, 65.7];
  const all = [57.5, 58.0, 58.0, 58.3, 58.5, 58.9, 59.2, 59.7];
  const W = 800, H = 370, Lx = 68, Rx = 768, Ty = 44, By = 304;
  const px = (i) => Lx + 28 + (i * (Rx - Lx - 56)) / (labels.length - 1);
  const py = (v) => By - ((v - 56) / 11) * (By - Ty);
  let s = '';
  [56, 58, 60, 62, 64, 66].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 56 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, py(v) + 6, `${v}%`, 'axis', 'text-anchor="end"');
  });
  labels.forEach((lb, i) => {
    s += T(px(i), By + 28, lb, 'axis', 'text-anchor="middle"');
  });
  s += `<path d="${path(all.map((v, i) => [px(i), py(v)]))}" class="vline-dashed"/>`;
  s += `<path d="${path(r05.map((v, i) => [px(i), py(v)]))}" class="vline"/>`;
  all.forEach((v, i) => {
    s += `<circle cx="${px(i)}" cy="${py(v)}" r="5" class="vpoint"/>`;
  });
  r05.forEach((v, i) => {
    const hl = i === 0 || i === 7;
    s += `<circle cx="${px(i)}" cy="${py(v)}" r="${hl ? 7.5 : 5.5}" class="vpoint ${hl ? 'focus' : 'solid'}"/>`;
  });
  s += T(px(0), py(58.6) - 16, '58.7%', 'point-label', 'text-anchor="middle"');
  s += T(px(7) - 6, py(65.7) - 14, '65.7%', 'point-label', 'text-anchor="end"');
  s += L(Lx, 18, Lx + 34, 18, 'vline') + T(Lx + 44, 24, 'r ≥ 0.5', 'legend-muted');
  s += L(Lx + 150, 18, Lx + 184, 18, 'vline-dashed') + T(Lx + 194, 24, '전체 비교군', 'legend-muted');
  s += T(Rx, By + 56, '공통 평가 영화 수 구간 (편)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '공통 영화 수에 따른 판단 일치율 증가 곡선');
}

function weightChartCompact() {
  const W = 800, H = 370, Lx = 68, Rx = 768, Ty = 44, By = 304;
  const x = (n) => Lx + (n / 80) * (Rx - Lx);
  const y = (v) => By - v * (By - Ty);
  let s = '';
  [0, 0.5, 1].forEach((v) => {
    s += L(Lx, y(v), Rx, y(v), v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, y(v) + 6, v.toFixed(1), 'axis', 'text-anchor="end"');
  });
  s += L(x(50), Ty, x(50), By, 'vbaseline');
  const pts = [];
  for (let n = 0; n <= 80; n += 2) pts.push([x(n), y(Math.min(n / 50, 1))]);
  s += `<path d="${path(pts)}" class="vline"/>`;
  s += `<circle cx="${x(50)}" cy="${y(1)}" r="8" class="vpoint focus"/>`;
  [0, 10, 25, 50, 80].forEach((n) => {
    s += T(x(n), By + 28, `${n}편`, 'axis', 'text-anchor="middle"');
  });
  s += T(x(50) - 12, Ty - 10, '50편 상한 (min(n/50, 1) = 1.0)', 'annotation', 'text-anchor="middle"');
  s += T(Rx, By + 56, '공통 영화 수 (n)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '공통 영화 수에 따른 신뢰도 계수 함수');
}

function bubbleChart() {
  const weights = [0.8, 0.7, 0.6, 0.3, 0.2];
  const likes = [1, 1, 1, 0, 0];
  const W = 1560, H = 430;
  let s = '';
  s += `<circle cx="28" cy="22" r="9" class="vbubble focus"/>` + T(48, 29, '좋아함 (Like)', 'legend-muted');
  s += `<circle cx="235" cy="22" r="9" class="vbubble secondary"/>` + T(255, 29, '싫어함 (Dislike)', 'legend-muted');
  s += T(W, 29, '원의 면적 ∝ 유사도 가중치', 'axis', 'text-anchor="end"');
  weights.forEach((w, i) => {
    const cx = 180 + i * 300;
    const r = Math.sqrt(w) * 86;
    s += `<circle cx="${cx}" cy="200" r="${r.toFixed(1)}" class="vbubble ${likes[i] ? 'focus' : 'secondary'}"/>`;
    s += T(cx, 332, likes[i] ? '좋아함' : '싫어함', 'axis', 'text-anchor="middle"');
    s += T(cx, 372, w.toFixed(1), 'value', 'text-anchor="middle"');
  });
  s += L(40, 405, W - 40, 405, 'vgrid');
  return V(W, H, s, '다섯 유사 사용자의 가중치 비례 버블 차트');
}

function maskMatrix() {
  const M = [
    [4, 2, 5, 3, 4],
    [5, 4, 2, 4, 3],
    [3, 5, 4, 2, 4],
    [4, 3, 5, 4, 2],
    [2, 4, 3, 5, 4]
  ];
  const W = 1560, H = 460;
  let s = '';
  for (let c = 0; c < 5; c++) {
    s += T(220 + c * 180 + 56, 34, `영화 ${c + 1}`, 'axis', 'text-anchor="middle"');
  }
  for (let r = 0; r < 5; r++) {
    const y = 60 + r * 76;
    s += T(180, y + 36, `사용자 ${r + 1}`, 'axis', 'text-anchor="end"');
    for (let c = 0; c < 5; c++) {
      const x = 220 + c * 180;
      const masked = r === 2 && c === 3;
      const isLike = M[r][c] >= 4;
      const cellCls = masked ? 'vmask' : isLike ? 'vcell focus' : 'vcell secondary';
      const txtCls = masked ? 'on-light' : isLike ? 'on-dark' : 'on-light';
      s += R(x, y, 112, 54, cellCls);
      s += T(x + 56, y + 36, masked ? '?' : String(M[r][c]), txtCls, 'text-anchor="middle"');
    }
  }
  const lx = 1180;
  s += T(lx, 96, '범례', 'annotation');
  s += R(lx, 126, 34, 24, 'vcell focus') + T(lx + 48, 146, '4~5점 (Like)', 'axis');
  s += R(lx, 174, 34, 24, 'vcell secondary') + T(lx + 48, 194, '2~3점 (Dislike)', 'axis');
  s += R(lx, 222, 34, 24, 'vmask') + T(lx + 48, 242, '가린 평점 (?)', 'axis');
  s += T(lx, 314, '가린 평점은 단서 계산에서', 'axis');
  s += T(lx, 344, '제외하고 정답 검증에 사용', 'axis');
  return V(W, H, s, '평점 하나를 가린 연습문제 데이터 행렬');
}

function popHistShort(mode) {
  const d = D.popularity;
  const a = d.question;
  const b = mode === 'random' ? d.random : d.stratified10;
  const W = 800, H = 310, Lx = 30, Rx = 776, Ty = 42, By = 256;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / a.length, barW = Math.max(5, stepW * 0.44);
  const m = Math.max(...a.map((v) => v / 1000), ...b.map((v) => v / 5000));
  let s = '';
  for (let i = 0; i < a.length; i++) {
    const x = Lx + i * stepW;
    const ha = (a[i] / 1000 / m) * plotH;
    const hb = (b[i] / 5000 / m) * plotH;
    s += R(x, By - ha, barW, ha, 'vhist secondary');
    s += R(x + barW, By - hb, barW, hb, 'vhist focus');
  }
  s += L(Lx, By, Rx, By, 'vaxis');
  [250, 1000, 1750, 2500, 3250].forEach((v) => {
    s += T(Lx + ((v - 250) / (3250 - 250)) * plotW, By + 26, `${v.toLocaleString()}명`, 'axis', 'text-anchor="middle"');
  });
  s += R(Lx, 8, 18, 18, 'vbar secondary') + T(Lx + 26, 24, '실제 문제지', 'legend-muted');
  s += R(Lx + 175, 8, 18, 18, 'vbar focus') + T(Lx + 203, 24, mode === 'random' ? '무작위 추출' : '인기도 10구간', 'legend-muted');
  return V(W, H, s, '실제 문제지와 연습문제의 영화 평가자 수 분포 비교');
}

function decileCalibrationChart() {
  const bins = [
    ['1등급', '~0.038', 12.8],
    ['2등급', '0.038~', 22.3],
    ['3등급', '0.085~', 29.7],
    ['4등급', '0.158~', 38.8],
    ['5등급', '0.236~', 46.0],
    ['6등급', '0.318~', 51.5],
    ['7등급', '0.402~', 58.4],
    ['8등급', '0.487~', 63.2],
    ['9등급', '0.583~', 70.4],
    ['10등급', '0.685~', 74.6]
  ];
  const W = 1560, H = 450, Lx = 90, Rx = 1500, Ty = 42, By = 368;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / bins.length, barW = stepW * 0.56;
  const py = (v) => By - (v / 80) * plotH;
  let s = '';
  [0, 20, 40, 50, 60, 80].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 0 ? 'vaxis' : v === 50 ? 'vbaseline' : 'vgrid');
    s += T(Lx - 14, py(v) + 6, `${v}%`, 'axis', 'text-anchor="end"');
  });
  s += T(Lx + 12, py(50) - 10, '판정 기준선 50%', 'axis');
  bins.forEach(([label, range, val], i) => {
    const cx = Lx + (i + 0.5) * stepW;
    const x = cx - barW / 2;
    const h = By - py(val);
    s += R(x, py(val), barW, h, val >= 50 ? 'vbar focus' : 'vbar secondary');
    s += T(cx, py(val) - 12, `${val.toFixed(1)}%`, 'point-label', 'text-anchor="middle"');
    s += T(cx, By + 28, label, 'axis', 'text-anchor="middle"');
    s += T(cx, By + 54, range, 'axis', 'text-anchor="middle"');
  });
  return V(W, H, s, '취향 단서 10등급별 실제 Like 확률 실측 막대 차트');
}

function bayesBlock() {
  return `<div class="bayes-bar" role="img" aria-label="나이브 베이즈 정규화 확률 막대 Like 80% Dislike 20%">
      <div class="bayes-like" style="width:80%">정규화 후 Like 80%</div>
      <div class="bayes-dislike" style="width:20%">Dislike 20%</div>
    </div>
    <table class="matrix" style="margin-top:26px">
      <thead>
        <tr>
          <th>계산 단계 (설명용 가상 확률표 · 학습 1,000개 기준)</th>
          <th class="num-col">Like</th>
          <th class="num-col">Dislike</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>사전확률 (학습 데이터 비율)</td><td class="num-col">0.50</td><td class="num-col">0.50</td></tr>
        <tr><td>조건부 확률 (높은 취향 등급일 비율)</td><td class="num-col">0.40</td><td class="num-col">0.10</td></tr>
        <tr><td>곱한 값</td><td class="num-col">0.20</td><td class="num-col">0.05</td></tr>
        <tr class="highlight"><td>정규화 결과　0.20 / (0.20 + 0.05)</td><td class="num-col">80%</td><td class="num-col">20%</td></tr>
      </tbody>
    </table>`;
}

function accuracyChart(values, labels, highlight) {
  const W = 800, H = 370, Lx = 76, Rx = 740, Ty = 38, By = 302;
  const x = (i) => Lx + 48 + (i * (Rx - Lx - 96)) / (values.length - 1);
  const y = (v) => By - ((v - 64) / 4) * (By - Ty);
  let s = '';
  [64, 65, 66, 67, 68].forEach((v) => {
    s += L(Lx, y(v), Rx, y(v), v === 64 ? 'vaxis' : 'vgrid');
    s += T(Lx - 14, y(v) + 6, `${v}%`, 'axis', 'text-anchor="end"');
  });
  s += `<path d="${path(values.map((v, i) => [x(i), y(v)]))}" class="vline"/>`;
  values.forEach((v, i) => {
    const isSel = i === highlight;
    const isValley = i > 0 && i < values.length - 1 && values[i] < values[i - 1] && values[i] < values[i + 1];
    const labelY = isValley ? y(v) + 32 : y(v) - 20;
    s += `<circle cx="${x(i)}" cy="${y(v)}" r="${isSel ? 10 : 8}" class="vpoint ${isSel ? 'focus' : ''}"/>`;
    s += T(x(i), labelY, `${v.toFixed(2)}%`, 'point-label', 'text-anchor="middle"');
    s += T(x(i), By + 32, labels[i], 'axis', 'text-anchor="middle"');
  });
  return V(W, H, s, '실험 설정별 내부 검증 정확도');
}

// Slide 23 Left: Fig U1 User Like Ratio Distribution
function userLikeHistChart() {
  const u = D.user_like_hist;
  const W = 800, H = 410, Lx = 68, Rx = 768, Ty = 52, By = 342;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / u.counts.length, barW = stepW - 5;
  const maxC = Math.max(...u.counts);
  let s = '';
  [0, 3000, 6000, 9000].forEach((v) => {
    const y = By - (v / maxC) * plotH;
    s += L(Lx, y, Rx, y, v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, y + 6, `${Math.round(v / 1000)}천`, 'axis', 'text-anchor="end"');
  });
  // IQR shade (q25 ~ q75)
  const xq25 = Lx + u.q25 * plotW, xq75 = Lx + u.q75 * plotW, xmed = Lx + u.median * plotW;
  s += R(xq25, Ty - 10, xq75 - xq25, By - Ty + 10, 'vband');
  u.counts.forEach((c, i) => {
    const h = (c / maxC) * plotH;
    const mid = (i + 0.5) / u.counts.length;
    s += R(Lx + i * stepW, By - h, barW, h, mid >= u.q25 && mid <= u.q75 ? 'vhist focus' : 'vhist secondary');
  });
  s += L(Lx, By, Rx, By, 'vaxis');
  s += L(xmed, Ty - 18, xmed, By, 'vbaseline');
  s += T(xmed, Ty - 26, `중앙 50% 구간: ${(u.q25 * 100).toFixed(1)}% ~ ${(u.q75 * 100).toFixed(1)}%`, 'annotation', 'text-anchor="middle"');
  [0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach((v) => {
    s += T(Lx + v * plotW, By + 28, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="middle"');
  });
  s += T(Rx, By + 56, `사용자별 Like 비율 (전체 ${u.user_n.toLocaleString()}명)`, 'axis', 'text-anchor="end"');
  return V(W, H, s, '전체 사용자의 Like 비율 분포');
}

// Slide 23 Right: Fig U2 Like Ratio by Number of Ratings
function userCountLikeChart() {
  const rows = D.user_count_like;
  const W = 800, H = 410, Lx = 68, Rx = 768, Ty = 52, By = 342;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / rows.length, barW = stepW * 0.54;
  const py = (r) => By - (r / 0.68) * plotH;
  let s = '';
  [0, 0.2, 0.4, 0.6].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 12, py(v) + 6, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="end"');
  });
  rows.forEach((d, i) => {
    const cx = Lx + (i + 0.5) * stepW;
    const h = By - py(d.rate);
    s += R(cx - barW / 2, py(d.rate), barW, h, i === 0 || i === rows.length - 1 ? 'vbar focus' : 'vbar secondary');
    s += T(cx, py(d.rate) - 10, `${(d.rate * 100).toFixed(1)}%`, 'point-label', 'text-anchor="middle"');
    s += T(cx, By + 28, `${d.label}편`, 'axis', 'text-anchor="middle"');
  });
  s += T(Rx, By + 56, '사용자당 평가 편수 구간  ·  세로: 평균 Like 비율', 'axis', 'text-anchor="end"');
  return V(W, H, s, '평가 편수 구간별 평균 Like 비율 하락 추이');
}

function waffle() {
  const W = 900, H = 460;
  let s = '';
  for (let i = 0; i < 50; i++) {
    const x = 8 + (i % 10) * 86;
    const y = 12 + Math.floor(i / 10) * 82;
    s += R(x, y, 62, 62, i < 40 ? 'vcell focus' : 'vcell secondary');
  }
  s += T(8, 446, '검은 칸 40편: 영화 전체 평균보다 낮게 평가  ·  회색 칸 10편: 평균 이상', 'axis');
  return V(W, H, s, '50편 중 40편을 평균보다 낮게 평가한 와플 차트');
}

function reputationHistCompact() {
  const d = D.reputation;
  const W = 940, H = 470, Lx = 64, Rx = 900, Ty = 68, By = 392;
  const plotW = Rx - Lx, plotH = By - Ty;
  const stepW = plotW / d.counts.length, barW = stepW - 6;
  const m = Math.max(...d.counts);
  let s = '';
  d.counts.forEach((v, i) => {
    const x = Lx + i * stepW;
    const h = (v / m) * plotH;
    s += R(x, By - h, barW, h, i === 8 ? 'vhist focus' : 'vhist secondary');
  });
  s += L(Lx, By, Rx, By, 'vaxis');
  [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((v) => {
    s += T(Lx + v * plotW, By + 30, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="middle"');
  });
  const mx = Lx + d.median * plotW;
  s += L(mx, Ty - 24, mx, By, 'vbaseline');
  s += T(mx, Ty - 34, `중앙값 ${fmt(d.median * 100, 1)}%`, 'annotation', 'text-anchor="middle"');
  s += T(Rx, By + 60, '가로: 영화별 전체 Like 비율  ·  세로: 영화 수 (평가자 80명 이상, 2,689편)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '평가자 80명 이상 영화 2,689편의 전체 Like 비율 분포');
}

function clueReputationCorrChart() {
  const labels = ['0~0.2', '0.2~0.4', '0.4~0.6', '0.6~0.8', '0.8~1.0'];
  const liked = [0.231, 0.375, 0.516, 0.617, 0.698];
  const disliked = [0.200, 0.364, 0.490, 0.626, 0.708];
  const overallMean = 0.396;
  const W = 940, H = 480, Lx = 76, Rx = 890, Ty = 48, By = 398;
  const px = (i) => Lx + 48 + (i * (Rx - Lx - 96)) / (labels.length - 1);
  const py = (v) => By - ((v - 0.15) / 0.62) * (By - Ty);
  let s = '';
  [0.2, 0.3, 0.4, 0.5, 0.6, 0.7].forEach((v) => {
    s += L(Lx, py(v), Rx, py(v), v === 0.2 ? 'vaxis' : 'vgrid');
    s += T(Lx - 14, py(v) + 6, v.toFixed(1), 'axis', 'text-anchor="end"');
  });
  s += L(Lx, py(overallMean), Rx, py(overallMean), 'vbaseline');
  s += T(Rx, py(overallMean) - 10, `전체 평균 ${overallMean.toFixed(3)} (독립 시 수평선)`, 'axis', 'text-anchor="end"');
  labels.forEach((lb, i) => {
    s += T(px(i), By + 32, lb, 'axis', 'text-anchor="middle"');
  });
  s += `<path d="${path(disliked.map((v, i) => [px(i), py(v)]))}" class="vline-dashed"/>`;
  s += `<path d="${path(liked.map((v, i) => [px(i), py(v)]))}" class="vline"/>`;
  disliked.forEach((v, i) => {
    s += `<circle cx="${px(i)}" cy="${py(v)}" r="6.5" class="vpoint"/>`;
  });
  liked.forEach((v, i) => {
    s += `<circle cx="${px(i)}" cy="${py(v)}" r="7" class="vpoint focus"/>`;
  });
  s += T(px(0), py(0.231) - 16, '0.23', 'point-label', 'text-anchor="middle"');
  s += T(px(4), py(0.708) - 16, '0.70~0.71', 'point-label', 'text-anchor="middle"');
  s += L(Lx, 18, Lx + 34, 18, 'vline') + T(Lx + 44, 24, '실제 Like 집단', 'legend-muted');
  s += L(Lx + 220, 18, Lx + 254, 18, 'vline-dashed') + T(Lx + 264, 24, '실제 Dislike 집단', 'legend-muted');
  s += T((Lx + Rx) / 2, By + 68, '취향 단서 (유사 사용자 가중 Like 비율) 구간  →  세로: 평균 영화 평판', 'axis', 'text-anchor="middle"');
  return V(W, H, s, '취향 단서 구간별 평균 영화 평판 추이 (조건부 독립성 검증)');
}

function multiClueBars() {
  const steps = [
    { step: '① 취향 단서만 적용', sub: '유사 사용자 높은 선호', pct: 80, cls: 'vbar focus' },
    { step: '② + 평가 엄격성 추가', sub: '엄격한 사용자 조건부 확률 반영', pct: 62, cls: 'vbar mid' },
    { step: '③ + 영화 평판 추가', sub: '높은 전체 평판 조건부 확률 반영', pct: 80, cls: 'vbar focus' }
  ];
  const W = 760, H = 370, Lx = 12, maxW = 590;
  let s = '';
  const tx = Lx + maxW * 0.5;
  s += L(tx, 46, tx, 332, 'vbaseline');
  s += T(tx, 356, 'Like 판정 기준 50%', 'axis', 'text-anchor="middle"');
  steps.forEach((d, i) => {
    const y = 34 + i * 108;
    s += T(Lx, y, d.step, 'annotation') + T(Lx + 240, y, d.sub, 'axis', 'style="paint-order:stroke;stroke:#ffffff;stroke-width:7px;stroke-linejoin:round"');
    s += R(Lx, y + 14, maxW, 38, 'vbar secondary');
    s += R(Lx, y + 14, (maxW * d.pct) / 100, 38, d.cls);
    s += T(Lx + (maxW * d.pct) / 100 + 16, y + 42, `${d.pct}%`, 'value');
  });
  return V(W, H, s, '단서 추가에 따른 Like 예측 확률 변화');
}

function populateCharts() {
  // 02 Problem Definition + Fig 1 Rating Distribution
  slides[1].body = `<div class="kpi-strip">
      <div>
        <p class="label">학습에 활용할 평점</p>
        <p class="kpi-sm" style="margin-top:8px">8,854,918</p>
      </div>
      <div class="col-rule">
        <p class="label">예측해야 할 문제</p>
        <p class="kpi-sm" style="margin-top:8px">1,000</p>
      </div>
      <div class="col-rule">
        <p class="label">분류 기준</p>
        <p class="lead" style="margin-top:12px">4점 이상 = Like / 미만 = Dislike</p>
        <p class="caption" style="margin-top:6px">전체 평점의 49.2%가 Like, 50.8%가 Dislike</p>
      </div>
    </div>
    <p class="chart-label" style="margin-bottom:6px">전체 평점 분포 (0.5점 ~ 5.0점)</p>
    <div style="width:100%;height:370px">${ratingDistChart()}</div>`;

  // 03 First Hypothesis: Fig 5 Genre + Fig 6 Release Decade
  slides[2].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">주요 장르별 실제 Like 비율</p>
        <p class="chart-sub">서부극 54.6% ~ 외국영화 38.0% (최대 16.6%p 차이)</p>
        ${genreChartCompact()}
      </div>
      <div class="chart-card">
        <p class="chart-label">개봉 연대별 실제 Like 비율</p>
        <p class="chart-sub">1920년대 ~ 2010년대 (고전·최신작 간 Like 비율 차이)</p>
        ${decadeChartCompact()}
      </div>
    </div>
    <div class="chart-strip">
      <b>탐색 대상 영화 정보 8항목</b>
      <span>장르 · 개봉 연대 · 상영 시간 · 제작 국가 · 언어 · 제작사 · 배우 · 감독 — “영화 속성으로 개인 취향을 예측할 수 있을까?”</span>
    </div>`;

  // 04 First Discovery ①: A vs B
  slides[3].body = `<div class="chart-stage">${groupBars()}</div>
    ${caption('설명용 가상 사례 · 공포영화 Like 비율만 보면 A(80%)가 높지만, 평소 평가 성향(A 90% vs B 30%)을 빼면 B(+30%p)가 공포영화를 상대적으로 더 선호합니다.')}`;

  // 05 First Discovery ②: Correlation r ≈ 0.9 & Why Naive Bayes Cannot Use Content Clues
  slides[4].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">평소 성향 vs 공포영화 Like 비율</p>
        <p class="chart-sub">초기 20만 표본 r = 0.955　/　전체 공포 재집계 r = ${D.horror.user_correlation.toFixed(3)}</p>
        ${horrorChart()}
      </div>
      <div class="chart-card">
        <p class="chart-label">영화 속성 8항목과 평소 성향의 상관계수 (r)</p>
        <p class="chart-sub">주요 영화 속성 5개가 평소 Like 비율과 r = 0.88~0.96으로 강한 중복</p>
        ${contentCorrChart()}
      </div>
    </div>
    <div class="chart-strip">
      <b>나이브 베이즈 조건부 독립 위배</b>
      <span>평소 성향과 r ≈ 0.9로 함께 움직이는 콘텐츠 단서를 같이 넣으면 같은 정보를 중복 반영하게 되어 그대로 사용할 수 없었습니다.</span>
    </div>`;

  // 06 First Discovery ③: Fig U8 4-Panel Separation
  const cs = D.clue_sep;
  slides[5].body = `<div class="four-chart">
      <div class="chart-card">
        <p class="chart-label">① 영화 Like 비율 (평점 단서 · 분리됨)</p>
        ${dualHistPanel(cs.movie_ratio, [[0, '0.0'], [0.5, '0.5'], [1, '1.0']], '영화별 전체 Like 비율')}
      </div>
      <div class="chart-card">
        <p class="chart-label">② 사용자 Like 비율 (평점 단서 · 분리됨)</p>
        ${dualHistPanel(cs.user_ratio, [[0, '0.0'], [0.5, '0.5'], [1, '1.0']], '사용자별 전체 Like 비율')}
      </div>
      <div class="chart-card">
        <p class="chart-label">③ 사용자 장르 Like 비율 (평소 성향과 r ≈ 0.9 중복)</p>
        ${dualHistPanel(cs.genre_ratio, [[0, '0.0'], [0.5, '0.5'], [1, '1.0']], '장르별 Like 비율 (보정 전)')}
      </div>
      <div class="chart-card">
        <p class="chart-label">④ 장르 Like − 사용자 Like (보정 후 분리 소멸)</p>
        ${dualHistPanel(cs.genre_diff, [[0, '−0.5'], [0.5, '0.0'], [1, '+0.5']], '평소 성향을 뺀 상대적 장르 선호')}
      </div>
    </div>`;

  // 07 First Discovery ④: Fig T1 Gap + Fig U7 Extreme Ratios
  slides[6].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">단서별 Like–Dislike 평균 차이 (gap)</p>
        <p class="chart-sub">평점 단서(0.145 / 0.141) vs 보정된 영화 속성 8항목(모두 ≈ 0.000)</p>
        ${contentGapChart()}
      </div>
      <div class="chart-card">
        <p class="chart-label">소수 평가의 극단값 왜곡 (0% 또는 100%)</p>
        <p class="chart-sub">평가 편수가 적으면 비율이 극단화 · 감독(0.7%)·배우(3%)는 사례 희소</p>
        ${extremeRatioChart()}
      </div>
    </div>`;

  // 09 Similar Users A/B/C
  slides[8].body = `<div class="grid-chart-side vcenter" style="margin-top:14px">
      <div>${monoLineChart([
        { values: [4, 5, 3, 4, 4], lineClass: 'vline', pointClass: 'vpoint focus', label: 'A', labelDy: -14 },
        { values: [3, 4, 2, 3, 3], lineClass: 'vline-dashed', pointClass: 'vpoint', label: 'B' },
        { values: [4, 3, 5, 4, 4], lineClass: 'vline-dotted', pointClass: 'vpoint', label: 'C', labelDy: 20 }
      ], ['영화 1', '영화 2', '영화 3', '영화 4', '영화 5'])}</div>
      <div class="col-rule">
        <p class="label">공통 영화 5편의 평점 패턴 비교</p>
        <div class="legend-list" style="margin-top:20px">
          <div class="legend-item"><span class="legend-swatch"></span><span>사용자 A (실선 · 기준)</span></div>
          <div class="legend-item"><span class="legend-swatch dashed"></span><span>사용자 B (파선 · 패턴 일치)</span></div>
          <div class="legend-item"><span class="legend-swatch dotted"></span><span>사용자 C (점선 · 평균 동일, 방향 반대)</span></div>
        </div>
        <div class="rule"></div>
        <p class="medium">A와 B　<strong class="mono">r = +1.00</strong></p>
        <p class="medium" style="margin-top:10px">A와 C　<strong class="mono">r = −1.00</strong></p>
        <p class="caption" style="margin-top:18px">점수의 절대 크기보다 평가가 같은 방향으로 움직이는 사람을 찾기 위해 피어슨 상관계수를 사용했습니다.</p>
      </div>
    </div>`;

  // 10 CF Feasibility: image1 Common Movies + image3 Remaining Peers
  slides[9].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">문제지 사용자–평가자 간 공통 평가 영화 수</p>
        <p class="chart-sub">평균 ${D.common_movies.mean}편 · 중앙값 ${D.common_movies.median}편 — 비교할 공통 기록이 충분함</p>
        ${commonMoviesHist()}
      </div>
      <div class="chart-card">
        <p class="chart-label">기준선별 남는 유사 사용자 수 (중앙값)</p>
        <p class="chart-sub">r ≥ 0.7은 남는 인원이 1~4명으로 급감 → 고정 컷 대신 가중치 순 상위 25명</p>
        ${remainingPeersChart()}
      </div>
    </div>`;

  // 11 Minimum Common Movies (>= 10)
  slides[10].body = `<div class="grid-chart-side vcenter">
      <div>
        <p class="chart-label" style="margin-bottom:8px">공통 영화 수 구간별 상관계수(r)와 판단 일치율</p>
        ${commonByRChart()}
      </div>
      <div class="col-rule">
        <p class="label">공통 영화 2편 vs 50편</p>
        <p class="sub" style="margin-top:10px">같은 r = 1.0이라도 공통 영화가 적으면 우연일 가능성이 높습니다.</p>
        <div class="rule"></div>
        <p class="medium"><strong>3~4편</strong>　56~59%로 거의 평평</p>
        <p class="medium" style="margin-top:10px"><strong>5~9편</strong>　56.0% → 60.5% (소폭 상승)</p>
        <p class="medium" style="margin-top:10px"><strong>10편 이상</strong>　r에 따라 뚜렷한 상승</p>
        <div class="callout-box strong-border" style="margin-top:24px">
          <p class="label">선정 기준 01</p>
          <p class="lead" style="margin-top:6px">공통 평가 영화 최소 10편 이상</p>
        </div>
      </div>
    </div>`;

  // 12 Correlation Threshold (r >= 0.25)
  slides[11].body = `<div class="grid-chart-side vcenter">
      <div>
        <p class="chart-label" style="margin-bottom:8px">상관계수(r)에 따른 판단 일치율 (공통 10편 이상)</p>
        ${rCurveChart()}
      </div>
      <div class="col-rule">
        <div class="callout-box strong-border">
          <p class="label">선정 기준 02</p>
          <p class="lead" style="margin-top:6px">상관계수 r ≥ 0.25</p>
          <p class="caption" style="margin-top:8px">무작위 일치율 58.7%를 넘기 시작하는 지점. r = 0 → 0.85 구간에서 57.5% → 64.3%로 선형 상승.</p>
        </div>
        <div class="callout-box" style="margin-top:20px">
          <p class="label">음수 상관 제외 근거</p>
          <p class="medium strong" style="margin-top:6px">r ≤ −0.5 일치율 51.8%~55.3%</p>
          <p class="caption" style="margin-top:8px">50% 아래로 안정적으로 내려가지 않아 반대 취향으로 활용할 수 없음(동전 던지기 수준) → 제외.</p>
        </div>
      </div>
    </div>`;

  // 13 Reliability Weighting
  slides[12].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">공통 영화 수 증가에 따른 판단 일치율</p>
        <p class="chart-sub">r ≥ 0.5: 3~5편 58.7% → 16~20편 61.1% → 41편+ 65.7%</p>
        ${commonTrustChart()}
      </div>
      <div class="chart-card">
        <p class="chart-label">신뢰도 가중치 함수: r × min(n / 50, 1)</p>
        <p class="chart-sub">상관계수와 공통 영화 수(정보량)를 함께 반영</p>
        ${weightChartCompact()}
      </div>
    </div>
    <div class="case-bars">
      <div><span>r 0.8 · 공통 10편</span>${bar(16, 'mid')}<b>0.16</b></div>
      <div><span>r 0.6 · 공통 50편</span>${bar(60)}<b>0.60</b></div>
    </div>`;

  // 14 Top 25 & Clue 01
  slides[13].body = `<div class="chart-stage compact" style="height:430px">${bubbleChart()}</div>
    <div class="chart-strip">
      <b>단순 Like 60% → 가중 Like 80.8%</b>
      <span>가중 Like 합계 2.1 / 전체 가중치 2.6 · 첫 번째 단서 '취향'</span>
    </div>
    <div class="chart-strip" style="margin-top:8px">
      <b>상위 최대 25명 선정</b>
      <span>유사 사용자 25~50명 구간에서 정확도 약 66%로 큰 차이가 없어 계산 효율을 고려해 최대 25명 채택</span>
    </div>`;

  // 15 Validation Design
  slides[14].body = `<div class="chart-stage compact" style="height:460px">${maskMatrix()}</div>
    <div class="chart-strip">
      <b>01 기존 평점 선택</b><span>사용자 51~88편 평가</span>
      <b>02 평점 1편 가리기</b><span>단서 계산에서 제외</span>
      <b>03 예측과 비교</b><span>가린 실제 평점으로 채점</span>
    </div>`;

  // 16 Popularity Sampling
  const strataRows = (D.popularity.strata_table || []).map((r, i) => {
    const baseMean = D.popularity.strata_table[0].mean;
    const baseMed = D.popularity.strata_table[0].median;
    const dm = (r.mean - baseMean).toFixed(1);
    const dmed = (r.median - baseMed).toFixed(1);
    const hl = i === 3 ? ' class="highlight"' : '';
    const fmtDiff = (val) => (Number(val) === 0 ? '0.0' : (Number(val) > 0 ? '+' : '') + val);
    return `<tr${hl}>
      <td>${r.label}</td>
      <td class="num-col">${r.count.toLocaleString()}</td>
      <td class="num-col">${r.mean.toLocaleString('ko-KR', { minimumFractionDigits: 1 })}명</td>
      <td class="num-col">${r.median.toLocaleString('ko-KR', { minimumFractionDigits: 1 })}명</td>
      <td class="num-col">${i === 0 ? '0.0' : fmtDiff(dm)}</td>
      <td class="num-col">${i === 0 ? '0.0' : fmtDiff(dmed)}</td>
    </tr>`;
  }).join('');

  slides[15].body = `<div class="two-chart short">
      <div class="chart-card">
        <p class="chart-label">무작위 추출 (1구간)</p>
        ${popHistShort('random')}
      </div>
      <div class="chart-card">
        <p class="chart-label">인기도 10개 구간 층화 추출 (선택)</p>
        ${popHistShort('stratified')}
      </div>
    </div>
    <table class="matrix compact" style="margin-top:16px">
      <thead>
        <tr>
          <th>추출 방식</th>
          <th class="num-col">문제 수</th>
          <th class="num-col">평균 평가자 수</th>
          <th class="num-col">중앙값</th>
          <th class="num-col">평균 차이</th>
          <th class="num-col">중앙값 차이</th>
        </tr>
      </thead>
      <tbody>${strataRows}</tbody>
    </table>`;

  // 17 Decile Calibration
  slides[16].body = `<p class="chart-sub" style="margin-bottom:10px">연습문제 20,000건(학습 70% / 검증 30%)에서 취향 단서를 10개 등급으로 나누었을 때 실제 Like 발생 비율</p>
    <div class="chart-stage compact" style="height:450px">${decileCalibrationChart()}</div>
    <div class="chart-strip">
      <b>12.8% → 74.6% 단조 상승</b>
      <span>가중 Like 비율(예: 80.8%)을 그대로 확률로 쓰지 않고, 등급별 조건부 확률을 학습해 예측 확률로 변환</span>
    </div>`;

  // 18 Naive Bayes
  slides[17].body = `${bayesBlock()}
    ${caption('사전확률과 등급별 조건부 확률을 곱하고 정규화해 최종 Like 확률(80%)을 계산합니다. 이를 적용한 것이 첫 번째 알고리즘입니다.')}`;

  // 19 Hyperparameters
  slides[18].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">연습문제 수별 정확도</p>
        <p class="chart-sub">선택 설정: 20,000개 (67.57%)</p>
        ${accuracyChart([65.67, 66.91, 65.71, 67.57], ['1천', '5천', '1만', '2만'], 3)}
        <table class="matrix compact" style="margin-top:14px">
          <tbody>
            <tr><td>1,000 (실측 999)</td><td class="num-col">65.67%</td><td>10,000 (실측 9,992)</td><td class="num-col">65.71%</td></tr>
            <tr><td>5,000 (실측 4,995)</td><td class="num-col">66.91%</td><td class="strong" style="background:var(--surface)">20,000 (실측 19,990)</td><td class="num-col strong" style="background:var(--surface)">67.57%</td></tr>
          </tbody>
        </table>
      </div>
      <div class="chart-card">
        <p class="chart-label">단서 등급 수별 정확도</p>
        <p class="chart-sub">선택 설정: 10개 등급 (67.57%)</p>
        ${accuracyChart([65.75, 66.93, 67.28, 67.57], ['3등급', '5등급', '7등급', '10등급'], 3)}
        <table class="matrix compact" style="margin-top:14px">
          <tbody>
            <tr><td>3개 등급</td><td class="num-col">65.75%</td><td>7개 등급</td><td class="num-col">67.28%</td></tr>
            <tr><td>5개 등급</td><td class="num-col">66.93%</td><td class="strong" style="background:var(--surface)">10개 등급</td><td class="num-col strong" style="background:var(--surface)">67.57%</td></tr>
          </tbody>
        </table>
      </div>
    </div>`;

  // 22 Recall A vs B
  slides[21].body = `<div class="grid-chart-side vcenter" style="margin-top:14px">
      <div>${monoLineChart([
        { values: [4, 5, 3, 4, 4], lineClass: 'vline', pointClass: 'vpoint focus', label: 'A' },
        { values: [3, 4, 2, 3, 3], lineClass: 'vline-dashed', pointClass: 'vpoint', label: 'B' }
      ], ['영화 1', '영화 2', '영화 3', '영화 4', '영화 5'])}</div>
      <div class="col-rule">
        <p class="label">취향은 비슷하지만 평가 기준이 다름</p>
        <p class="kpi-md" style="margin-top:16px">r = 1.00</p>
        <div class="rule"></div>
        <p class="medium"><strong>사용자 A (실선)</strong>　4점 이상 <strong>80%</strong></p>
        <p class="medium" style="margin-top:10px"><strong>사용자 B (파선)</strong>　4점 이상 <strong>20%</strong></p>
        <p class="caption" style="margin-top:18px">알고리즘 1은 취향의 유사성만 반영하고 개인의 평가 기준 차이는 직접 고려하지 않았습니다.</p>
      </div>
    </div>`;

  // 23 Real User Strictness Distribution (Fig U1 + Fig U2)
  slides[22].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">전체 사용자별 Like 비율 분포</p>
        <p class="chart-sub">0%부터 100%까지 폭넓게 분포 (중앙값 ${(D.user_like_hist.median * 100).toFixed(1)}%)</p>
        ${userLikeHistChart()}
      </div>
      <div class="chart-card">
        <p class="chart-label">평가 편수별 평균 Like 비율</p>
        <p class="chart-sub">~30편 ${(D.user_count_like[0].rate * 100).toFixed(1)}% → 500편+ ${(D.user_count_like[D.user_count_like.length - 1].rate * 100).toFixed(1)}% (다작 평가자일수록 엄격)</p>
        ${userCountLikeChart()}
      </div>
    </div>
    <div class="chart-strip">
      <b>뚜렷한 개인 평가 기준 차이</b>
      <span>누가 평가하는지에 따라 4점 이상을 주는 기준이 크게 달라지므로 개인의 평가 엄격성을 별도 단서로 도입했습니다.</span>
    </div>`;

  // 24 Algorithm 2: Strictness
  slides[23].body = `<div class="grid-chart-side vcenter">
      <div>${waffle()}</div>
      <div class="col-rule">
        <p class="label">평가 엄격성 정의</p>
        <p class="sub" style="margin-top:8px">사용자가 평가한 각 영화를<br>해당 영화의 전체 평균보다 낮게 준 비율</p>
        <p class="kpi-md" style="margin-top:18px">40 / 50 = 80%</p>
        <div class="callout-box" style="margin-top:22px">
          <p class="label">단순 평균 평점을 쓰지 않은 이유</p>
          <p class="caption" style="margin-top:6px;color:#111">평균 <strong>2.5점</strong> 영화에 준 3점 → 후한 평가<br>평균 <strong>4.0점</strong> 영화에 준 3점 → 엄격한 평가</p>
        </div>
        <p class="lead" style="margin-top:22px">알고리즘 2 = 취향 + 평가 엄격성</p>
      </div>
    </div>`;

  // 25 Algorithm 3: Movie Reputation
  slides[24].body = `<div class="grid-chart-side vcenter">
      <div>
        <p class="chart-label" style="margin-bottom:6px">전체 영화 평판 분포 (평가자 80명 이상, 2,689편)</p>
        ${reputationHistCompact()}
      </div>
      <div class="col-rule">
        <p class="label">영화 평판 후보 지표 비교 (가상 예시)</p>
        <table class="matrix compact" style="margin-top:12px">
          <thead>
            <tr>
              <th>영화</th>
              <th>평점 분포</th>
              <th class="num-col">평균</th>
              <th class="num-col">Like 비율</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>영화 R</td><td>4.5×3, 1.0×3</td><td class="num-col">2.75</td><td class="num-col strong">50%</td></tr>
            <tr><td>영화 S</td><td>3.5×6</td><td class="num-col strong">3.50</td><td class="num-col">0%</td></tr>
          </tbody>
        </table>
        <p class="caption" style="margin-top:12px">평균 평점은 소수의 극단값에 끌릴 수 있고, Like 비율은 과제 기준(4점 이상)과 직접 일치합니다.</p>
        <div class="placeholder-box" style="margin-top:18px">[최종 평판 지표 및 선정 근거 입력 예정]</div>
        <p class="lead" style="margin-top:18px">알고리즘 3 = 취향 + 영화 평판</p>
      </div>
    </div>`;

  // 26 Clue Redundancy
  slides[25].body = `<div class="grid-chart-side vcenter">
      <div>
        <p class="chart-label" style="margin-bottom:6px">취향 단서(Clue 1)에 따른 평균 영화 평판 변화</p>
        ${clueReputationCorrChart()}
      </div>
      <div class="col-rule">
        <p class="label">관찰된 패턴</p>
        <p class="lead" style="margin-top:10px">취향 단서가 높을수록<br>영화 평판도 함께 상승</p>
        <p class="sub" style="margin-top:14px">Like·Dislike 집단 모두에서 평균 평판이 0.20 → 0.71로 급격히 우상향합니다.</p>
        <div class="rule"></div>
        <p class="label">나이브 베이즈의 조건부 독립 가정</p>
        <p class="caption" style="margin-top:8px;color:#222">두 단서가 독립이라면 정답(Like/Dislike) 고정 시 수평선(0.396)에 가까워야 합니다. 비슷한 정보를 중복 반영할 수 있어 새 단서가 반드시 정확도 향상으로 이어지지는 않습니다.</p>
      </div>
    </div>`;

  // 27 Four Algorithms & Multi-Clue Combination
  slides[26].body = `<div class="grid-2" style="align-items:start;margin-top:8px">
      <div>
        <p class="chart-label" style="margin-bottom:14px">네 가지 알고리즘 구성</p>
        <table class="matrix">
          <thead>
            <tr>
              <th>알고리즘</th>
              <th>취향</th>
              <th>엄격성</th>
              <th>평판</th>
            </tr>
          </thead>
          <tbody>
            <tr><td class="strong">알고리즘 1</td><td class="yes">●</td><td class="muted">—</td><td class="muted">—</td></tr>
            <tr><td class="strong">알고리즘 2</td><td class="yes">●</td><td class="yes">●</td><td class="muted">—</td></tr>
            <tr><td class="strong">알고리즘 3</td><td class="yes">●</td><td class="muted">—</td><td class="yes">●</td></tr>
            <tr class="highlight"><td>알고리즘 4</td><td class="yes">●</td><td class="yes">●</td><td class="yes">●</td></tr>
          </tbody>
        </table>
        <p class="caption" style="margin-top:16px">단서를 하나씩 추가해 개별 효과를 확인하고, 알고리즘 4에서 세 단서를 모두 결합합니다.</p>
      </div>
      <div class="col-rule">
        <p class="chart-label" style="margin-bottom:14px">여러 단서를 종합할 때의 확률 변화 (가상 사례)</p>
        ${multiClueBars()}
        <p class="caption" style="margin-top:8px">서로 다른 방향을 가리키는 단서(취향 ↑ · 엄격성 ↓ · 평판 ↑)를 나이브 베이즈로 하나의 확률로 통합합니다.</p>
      </div>
    </div>`;
}

populateCharts();
render();
