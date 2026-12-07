/* Monochrome static SVG charts driven by chart-data.js. No animations or color accents. */
const D = window.chartData;
const fmt = (v, d = 1) => Number(v).toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d });
const T = (x, y, s, cls = '', extra = '') => `<text x="${x}" y="${y}" class="vtext ${cls}" ${extra}>${s}</text>`;
const L = (x1, y1, x2, y2, cls = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
const R = (x, y, w, h, cls = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" class="${cls}"/>`;
const V = (w, h, body, label) => `<svg class="viz" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const path = (pts) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
const caption = (text) => `<p class="chart-caption">${text}</p>`;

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

function groupBars() {
  const rows = [
    ['A', 80, 90, -10],
    ['B', 60, 30, 30]
  ];
  const W = 1560, H = 500;
  let out = '';
  // Top legend
  out += R(220, 12, 22, 22, 'vbar focus') + T(254, 31, '공포영화 Like 비율', 'legend-muted');
  out += R(530, 12, 22, 22, 'vbar secondary') + T(564, 31, '전체 영화 Like 비율', 'legend-muted');
  out += T(1330, 31, '상대적 선호', 'legend-muted');

  rows.forEach((r, i) => {
    const y = 92 + i * 210;
    if (i === 1) out += L(0, y - 34, W, y - 34, 'vgrid');
    out += T(24, y + 76, r[0], 'axis-big');
    // Bar 1: horror
    out += T(120, y + 28, '공포영화', 'axis');
    out += R(220, y + 4, r[1] * 9.5, 36, 'vbar focus');
    out += T(220 + r[1] * 9.5 + 18, y + 32, `${r[1]}%`, 'value');
    // Bar 2: overall
    out += T(120, y + 92, '전체 영화', 'axis');
    out += R(220, y + 68, r[2] * 9.5, 36, 'vbar secondary');
    out += T(220 + r[2] * 9.5 + 18, y + 96, `${r[2]}%`, 'value');
    // Delta
    out += T(1330, y + 68, `${r[3] > 0 ? '+' : '−'}${Math.abs(r[3])}%p`, 'delta');
  });
  return V(W, H, out, '공포영화와 전체 영화 Like 비율 비교 막대 그래프');
}

function horrorChart(compact = false) {
  const b = D.horror.bins;
  const W = compact ? 800 : 1560;
  const H = compact ? 440 : 500;
  const Lx = compact ? 74 : 110;
  const Rx = compact ? 768 : 1480;
  const Ty = compact ? 36 : 44;
  const By = compact ? 372 : 420;
  const x = (v) => Lx + v * (Rx - Lx);
  const y = (v) => By - v * (By - Ty);
  let s = '';
  [0, 0.25, 0.5, 0.75, 1].forEach((v) => {
    s += L(x(v), Ty, x(v), By, v === 0 ? 'vaxis' : 'vgrid');
    s += T(x(v), By + 30, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="middle"');
    s += L(Lx, y(v), Rx, y(v), v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 14, y(v) + 7, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="end"');
  });
  s += L(x(0), y(0), x(1), y(1), 'vbaseline');
  const q25 = b.map((d) => [x(d.x), y(d.q25)]);
  const q75 = b.map((d) => [x(d.x), y(d.q75)]);
  s += `<path d="${path(q25)} ${q75.reverse().map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')} Z" class="vband"/>`;
  s += `<path d="${path(b.map((d) => [x(d.x), y(d.y)]))}" class="vline"/>`;
  b.forEach((d, i) => {
    const r = compact ? 5 + Math.sqrt(d.n) / 18 : 6 + Math.sqrt(d.n) / 14;
    s += `<circle cx="${x(d.x).toFixed(1)}" cy="${y(d.y).toFixed(1)}" r="${r.toFixed(1)}" class="vpoint ${i === 5 ? 'focus' : 'solid'}"/>`;
  });
  s += T(Rx, By + 60, '가로: 평소 Like 비율  ·  세로: 공포영화 Like 비율 (구간 중앙값 및 25~75백분위)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '실제 평점 전체를 재집계한 평소 Like 비율과 공포영화 Like 비율 관계');
}

function overlapHist(compact = false) {
  const a = D.horror.gap_like;
  const b = D.horror.gap_dislike;
  const W = compact ? 800 : 1560;
  const H = compact ? 440 : 500;
  const Lx = compact ? 48 : 96;
  const Rx = compact ? 772 : 1488;
  const Ty = compact ? 58 : 64;
  const By = compact ? 372 : 420;
  const plotW = Rx - Lx;
  const plotH = By - Ty;
  const stepW = plotW / a.length;
  const barW = Math.max(4, stepW * 0.44);
  const max = Math.max(
    ...a.map((v) => v / D.horror.gap_n[0]),
    ...b.map((v) => v / D.horror.gap_n[1])
  );
  let s = '';
  for (let i = 0; i < a.length; i++) {
    const x = Lx + i * stepW;
    const ha = (a[i] / D.horror.gap_n[0] / max) * plotH;
    const hb = (b[i] / D.horror.gap_n[1] / max) * plotH;
    s += R(x, By - ha, barW, ha, 'vhist secondary');
    s += R(x + barW, By - hb, barW, hb, 'vhist focus');
  }
  s += L(Lx, By, Rx, By, 'vaxis');
  s += L(Lx + plotW / 2, Ty - 8, Lx + plotW / 2, By, 'vbaseline');
  [-1, -0.5, 0, 0.5, 1].forEach((v) => {
    const tx = Lx + ((v + 1) / 2) * plotW;
    s += T(tx, By + 30, v.toFixed(1), 'axis', 'text-anchor="middle"');
  });
  s += R(Lx, 14, 20, 20, 'vbar secondary') + T(Lx + 30, 31, '좋아함 (Like)', 'legend-muted');
  s += R(Lx + 210, 14, 20, 20, 'vbar focus') + T(Lx + 240, 31, '싫어함 (Dislike)', 'legend-muted');
  s += T(Rx, By + 60, '공포영화 선호 − 평소 Like 비율 (정답 평점 제외)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '공포영화 Like와 Dislike 집단의 보정 선호 분포');
}

function peerChart() {
  const xs = [260, 780, 1300];
  const vals = [58.7, 61.1, 65.7];
  const Lx = 120, Rx = 1480, Ty = 60, By = 420;
  const py = (v) => By - ((v - 55) / 15) * (By - Ty);
  const ys = vals.map(py);
  let s = '';
  [55, 58.7, 60, 65, 70].forEach((v) => {
    const y = py(v);
    s += L(Lx, y, Rx, y, v === 58.7 ? 'vbaseline' : v === 55 ? 'vaxis' : 'vgrid');
    s += T(Lx - 18, y + 7, `${v}%`, 'axis', 'text-anchor="end"');
  });
  s += `<path d="${path(xs.map((x, i) => [x, ys[i]]))}" class="vline"/>`;
  xs.forEach((x, i) => {
    s += `<circle cx="${x}" cy="${ys[i]}" r="${i === 2 ? 12 : 10}" class="vpoint ${i === 2 ? 'focus' : ''}"/>`;
    s += T(x, ys[i] - 26, `${vals[i]}%`, 'value', 'text-anchor="middle"');
    s += T(x, By + 40, ['3~5편', '16~20편', '41편 이상'][i], 'axis', 'text-anchor="middle"');
  });
  s += T(Rx, py(58.7) - 12, '무작위 기준 58.7%', 'annotation', 'text-anchor="end"');
  s += T(Lx, 32, '공통 영화 수 구간별 판단 일치율 (r ≥ 0.5인 쌍)', 'axis');
  return V(1560, 480, s, '공통 영화 수 세 구간에서 측정한 판단 일치율');
}

function weightChart() {
  const W = 1560, H = 430, Lx = 110, Rx = 1480, Ty = 48, By = 356;
  const x = (n) => Lx + (n / 80) * (Rx - Lx);
  const y = (v) => By - v * (By - Ty);
  let s = '';
  [0, 0.5, 1].forEach((v) => {
    s += L(Lx, y(v), Rx, y(v), v === 0 ? 'vaxis' : 'vgrid');
    s += T(Lx - 16, y(v) + 7, v.toFixed(1), 'axis', 'text-anchor="end"');
  });
  s += L(x(50), Ty, x(50), By, 'vbaseline');
  const pts = [];
  for (let n = 0; n <= 80; n += 2) pts.push([x(n), y(Math.min(n / 50, 1))]);
  s += `<path d="${path(pts)}" class="vline"/>`;
  s += `<circle cx="${x(50)}" cy="${y(1)}" r="9" class="vpoint focus"/>`;
  [0, 10, 25, 50, 80].forEach((n) => {
    s += T(x(n), By + 34, `${n}편`, 'axis', 'text-anchor="middle"');
  });
  s += T(x(50) + 18, Ty + 26, '50편: 선행연구 참고 상한 (min(n/50, 1) = 1.0)', 'annotation');
  s += T(Lx, By + 66, '공통 영화 수(n)에 따른 신뢰도 계수', 'axis');
  return V(W, H, s, '공통 영화 수에 따른 신뢰도 계수 함수');
}

function bubbleChart() {
  const weights = [0.8, 0.7, 0.6, 0.3, 0.2];
  const likes = [1, 1, 1, 0, 0];
  const W = 1560, H = 460;
  let s = '';
  // Top legend
  s += `<circle cx="32" cy="24" r="10" class="vbubble focus"/>` + T(54, 32, '좋아함 (Like)', 'legend-muted');
  s += `<circle cx="260" cy="24" r="10" class="vbubble secondary"/>` + T(282, 32, '싫어함 (Dislike)', 'legend-muted');
  s += T(W, 32, '원의 면적 ∝ 유사도 가중치', 'axis', 'text-anchor="end"');

  weights.forEach((w, i) => {
    const cx = 180 + i * 300;
    const r = Math.sqrt(w) * 92;
    s += `<circle cx="${cx}" cy="215" r="${r.toFixed(1)}" class="vbubble ${likes[i] ? 'focus' : 'secondary'}"/>`;
    s += T(cx, 355, likes[i] ? '좋아함' : '싫어함', 'axis', 'text-anchor="middle"');
    s += T(cx, 398, w.toFixed(1), 'value', 'text-anchor="middle"');
  });
  s += L(40, 430, W - 40, 430, 'vgrid');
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
  const W = 1560, H = 480;
  let s = '';
  for (let c = 0; c < 5; c++) {
    s += T(220 + c * 180 + 56, 36, `영화 ${c + 1}`, 'axis', 'text-anchor="middle"');
  }
  for (let r = 0; r < 5; r++) {
    const y = 64 + r * 78;
    s += T(180, y + 38, `사용자 ${r + 1}`, 'axis', 'text-anchor="end"');
    for (let c = 0; c < 5; c++) {
      const x = 220 + c * 180;
      const masked = r === 2 && c === 3;
      const isLike = M[r][c] >= 4;
      const cellCls = masked ? 'vmask' : isLike ? 'vcell focus' : 'vcell secondary';
      const txtCls = masked ? 'on-light' : isLike ? 'on-dark' : 'on-light';
      s += R(x, y, 112, 56, cellCls);
      s += T(x + 56, y + 38, masked ? '?' : String(M[r][c]), txtCls, 'text-anchor="middle"');
    }
  }
  // Right-side legend cleanly aligned
  const lx = 1180;
  s += T(lx, 100, '범례', 'annotation');
  s += R(lx, 132, 34, 24, 'vcell focus') + T(lx + 48, 152, '4~5점 (Like)', 'axis');
  s += R(lx, 182, 34, 24, 'vcell secondary') + T(lx + 48, 202, '2~3점 (Dislike)', 'axis');
  s += R(lx, 232, 34, 24, 'vmask') + T(lx + 48, 252, '가린 평점 (?)', 'axis');
  s += T(lx, 326, '가린 평점은 단서 계산에서', 'axis');
  s += T(lx, 358, '제외하고 정답 검증에 사용', 'axis');
  return V(W, H, s, '평점 하나를 가린 연습문제 데이터 행렬');
}

function popHist(mode, compact = false) {
  const d = D.popularity;
  const a = d.question;
  const b = mode === 'random' ? d.random : d.stratified10;
  const W = compact ? 800 : 1560;
  const H = compact ? 440 : 500;
  const Lx = compact ? 36 : 90;
  const Rx = compact ? 776 : 1490;
  const Ty = compact ? 58 : 64;
  const By = compact ? 372 : 420;
  const plotW = Rx - Lx;
  const plotH = By - Ty;
  const stepW = plotW / a.length;
  const barW = Math.max(5, stepW * 0.44);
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
    const tx = Lx + ((v - 250) / (3250 - 250)) * plotW;
    s += T(tx, By + 30, `${v.toLocaleString()}명`, 'axis', 'text-anchor="middle"');
  });
  s += R(Lx, 14, 20, 20, 'vbar secondary') + T(Lx + 30, 31, '실제 문제지', 'legend-muted');
  s += R(Lx + 190, 14, 20, 20, 'vbar focus') + T(Lx + 220, 31, mode === 'random' ? '무작위 추출' : '인기도 10구간', 'legend-muted');
  s += T(Rx, By + 60, '영화 평가자 수 구간별 비율 (150명 간격)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '실제 문제지와 연습문제의 영화 평가자 수 중첩 히스토그램');
}

function bayesBlock() {
  return `<div class="bayes-bar" role="img" aria-label="나이브 베이즈 정규화 확률 막대 Like 80% Dislike 20%">
      <div class="bayes-like" style="width:80%">정규화 후 Like 80%</div>
      <div class="bayes-dislike" style="width:20%">Dislike 20%</div>
    </div>
    <table class="matrix" style="margin-top:28px">
      <thead>
        <tr>
          <th>계산 단계 (설명용 가상 확률표)</th>
          <th>Like</th>
          <th>Dislike</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>사전확률</td><td>0.50</td><td>0.50</td></tr>
        <tr><td>조건부 확률 (높은 취향 등급)</td><td>0.40</td><td>0.10</td></tr>
        <tr><td>곱한 값</td><td>0.20</td><td>0.05</td></tr>
        <tr><td class="strong">정규화 결과　0.20 / (0.20 + 0.05)</td><td class="strong">80%</td><td>20%</td></tr>
      </tbody>
    </table>`;
}

function accuracyChart(values, labels, highlight) {
  const W = 800, H = 430, Lx = 84, Rx = 740, Ty = 44, By = 356;
  const x = (i) => Lx + 48 + (i * (Rx - Lx - 96)) / (values.length - 1);
  const y = (v) => By - ((v - 64) / 4) * (By - Ty);
  let s = '';
  [64, 65, 66, 67, 68].forEach((v) => {
    s += L(Lx, y(v), Rx, y(v), v === 64 ? 'vaxis' : 'vgrid');
    s += T(Lx - 14, y(v) + 7, `${v}%`, 'axis', 'text-anchor="end"');
  });
  s += `<path d="${path(values.map((v, i) => [x(i), y(v)]))}" class="vline"/>`;
  values.forEach((v, i) => {
    const isSel = i === highlight;
    const isValley = i > 0 && i < values.length - 1 && values[i] < values[i - 1] && values[i] < values[i + 1];
    const labelY = isValley ? y(v) + 34 : y(v) - 22;
    s += `<circle cx="${x(i)}" cy="${y(v)}" r="${isSel ? 11 : 9}" class="vpoint ${isSel ? 'focus' : ''}"/>`;
    s += T(x(i), labelY, `${v.toFixed(2)}%`, 'point-label', 'text-anchor="middle"');
    s += T(x(i), By + 36, labels[i], 'axis', 'text-anchor="middle"');
  });
  return V(W, H, s, '실험 설정별 내부 검증 정확도');
}

function waffle() {
  const W = 900, H = 470;
  let s = '';
  for (let i = 0; i < 50; i++) {
    const x = 8 + (i % 10) * 86;
    const y = 16 + Math.floor(i / 10) * 84;
    s += R(x, y, 64, 64, i < 40 ? 'vcell focus' : 'vcell secondary');
  }
  s += T(8, 456, '검은 칸 40편: 영화 평균보다 낮게 평가  ·  회색 칸 10편: 평균 이상', 'axis');
  return V(W, H, s, '50편 중 40편을 평균보다 낮게 평가한 와플 차트');
}

function reputationHist() {
  const d = D.reputation;
  const W = 1560, H = 470, Lx = 90, Rx = 1490, Ty = 72, By = 396;
  const plotW = Rx - Lx;
  const plotH = By - Ty;
  const stepW = plotW / d.counts.length;
  const barW = stepW - 8;
  const m = Math.max(...d.counts);
  let s = '';
  d.counts.forEach((v, i) => {
    const x = Lx + i * stepW;
    const h = (v / m) * plotH;
    s += R(x, By - h, barW, h, i === 8 ? 'vhist focus' : 'vhist secondary');
  });
  s += L(Lx, By, Rx, By, 'vaxis');
  [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((v) => {
    s += T(Lx + v * plotW, By + 34, `${Math.round(v * 100)}%`, 'axis', 'text-anchor="middle"');
  });
  const mx = Lx + d.median * plotW;
  s += L(mx, Ty - 26, mx, By, 'vbaseline');
  s += T(mx, Ty - 36, `중앙값 ${fmt(d.median * 100, 1)}%`, 'annotation', 'text-anchor="middle"');

  // Scale comparison inset cleanly positioned in empty upper-right area
  const bx = 1180, by = 52;
  for (let i = 0; i < 25; i++) {
    s += `<circle cx="${bx + (i % 5) * 18}" cy="${by + Math.floor(i / 5) * 18}" r="5" fill="#111111"/>`;
  }
  s += T(bx + 102, by + 32, '유사 사용자 최대 25명', 'axis');
  s += T(bx + 102, by + 62, 'vs 전체 영화 2,689편', 'axis');

  s += T(Rx, By + 64, '가로: 영화별 전체 Like 비율  ·  세로: 영화 수 (평가자 80명 이상)', 'axis', 'text-anchor="end"');
  return V(W, H, s, '평가자 80명 이상 영화의 전체 Like 비율 분포');
}

function populateCharts() {
  // Slide 03
  slides[2].body = `<div class="chart-stage">${groupBars()}</div>
    ${caption('설명용 가상 사례 · 막대 길이는 Like 비율에 비례합니다. 공포영화 비율만 보면 A(80%)가 높지만, 전체 평가 성향을 빼면 B(+30%p)의 상대적 선호가 더 높습니다.')}`;

  // Slide 04 (both charts side-by-side, zero steps)
  slides[3].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">평소 성향 vs 공포영화 Like 비율</p>
        <p class="chart-sub">초기 20만 표본 r = 0.955　/　공포 재집계 r = ${D.horror.user_correlation.toFixed(3)}</p>
        ${horrorChart(true)}
      </div>
      <div class="chart-card">
        <p class="chart-label">평소 성향 보정 후 Like·Dislike 분포</p>
        <p class="chart-sub">초기 20만 평균 차이 0.000　/　공포 재집계 0.0077</p>
        ${overlapHist(true)}
      </div>
    </div>
    ${caption(`원자료 전체 재집계(사용자 ${D.horror.user_n.toLocaleString()}명 · Like ${D.horror.gap_n[0].toLocaleString()}건 / Dislike ${D.horror.gap_n[1].toLocaleString()}건) · 이번 콘텐츠 단서 방식에서는 뚜렷한 추가 구분 신호를 찾지 못했습니다.`)}`;

  // Slide 06
  slides[5].body = `<div class="grid-chart-side" style="margin-top:16px">
      <div>${monoLineChart([
        { values: [4, 5, 3, 4, 4], lineClass: 'vline', pointClass: 'vpoint focus', label: 'A', labelDy: -14 },
        { values: [3, 4, 2, 3, 3], lineClass: 'vline-dashed', pointClass: 'vpoint', label: 'B' },
        { values: [4, 3, 5, 4, 4], lineClass: 'vline-dotted', pointClass: 'vpoint', label: 'C', labelDy: 20 }
      ], ['영화 1', '영화 2', '영화 3', '영화 4', '영화 5'])}</div>
      <div class="col-rule">
        <p class="label">같은 영화에 대한 평점 움직임 비교</p>
        <div class="legend-list" style="margin-top:24px">
          <div class="legend-item"><span class="legend-swatch"></span><span>사용자 A (실선)</span></div>
          <div class="legend-item"><span class="legend-swatch dashed"></span><span>사용자 B (파선)</span></div>
          <div class="legend-item"><span class="legend-swatch dotted"></span><span>사용자 C (점선)</span></div>
        </div>
        <div class="rule"></div>
        <p class="medium">A와 B　<strong class="mono">r = +1.00</strong></p>
        <p class="medium" style="margin-top:10px">A와 C　<strong class="mono">r = −1.00</strong></p>
        <p class="caption" style="margin-top:20px">A와 B는 점수는 1점씩 다르지만 오르내리는 패턴이 완전히 같습니다.</p>
      </div>
    </div>`;

  // Slide 07
  slides[6].body = `<div class="chart-stage compact">${peerChart()}</div>
    <div class="chart-strip">
      <b>최소 10편</b><span>공통 평가가 적을 때는 높은 상관계수도 불안정</span>
      <b>r ≥ 0.25</b><span>무작위 일치율(58.7%)을 넘기 시작한 구간</span>
    </div>`;

  // Slide 08
  slides[7].body = `<div class="chart-stage compact" style="height:430px">${weightChart()}</div>
    <div class="case-bars">
      <div><span>r 0.8 · 공통 10편</span>${bar(16, 'mid')}<b>0.16</b></div>
      <div><span>r 0.6 · 공통 50편</span>${bar(60)}<b>0.60</b></div>
    </div>
    <div class="chart-strip">
      <b>상위 25명</b><span>25~50명 구간에서 정확도 약 66%로 큰 차이가 없어 계산 효율을 고려해 선택</span>
    </div>`;

  // Slide 09
  slides[8].body = `<div class="chart-stage compact" style="height:460px">${bubbleChart()}</div>
    <div class="chart-strip">
      <b>단순 Like 60% → 가중 Like 80.8%</b>
      <span>가중 Like 합계 2.1 / 전체 가중치 2.6 · 최종 예측 확률이 아닌 첫 번째 단서</span>
    </div>`;

  // Slide 10
  slides[9].body = `<div class="chart-stage compact" style="height:480px">${maskMatrix()}</div>
    <div class="chart-strip">
      <b>01 기존 평점 선택</b><span>정답 보유</span>
      <b>02 평점 1편 가리기</b><span>단서 계산에서 제외</span>
      <b>03 예측과 비교</b><span>내부 정확도 확인</span>
    </div>`;

  // Slide 11 (both histograms side-by-side, zero steps)
  slides[10].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">무작위 추출</p>
        <p class="chart-sub">실제 ${fmt(D.popularity.means[0])}명　vs　무작위 ${fmt(D.popularity.means[1])}명 (차이 +597.6명)</p>
        ${popHist('random', true)}
      </div>
      <div class="chart-card">
        <p class="chart-label">인기도 10개 구간 추출</p>
        <p class="chart-sub">실제 ${fmt(D.popularity.means[0])}명　vs　10구간 ${fmt(D.popularity.means[2])}명 (차이 +14.7명)</p>
        ${popHist('stratified', true)}
      </div>
    </div>
    ${caption('인기도 10개 구간으로 층화 추출하자 실제 문제지와의 평균 평가자 수 차이가 14.7명으로 줄었습니다.')}`;

  // Slide 12
  slides[11].body = `${bayesBlock()}
    ${caption('설명용 가상 확률표 · 가중 Like 비율 80.8%를 그대로 확률로 쓰지 않고, 연습문제 70%로 학습한 조건부 확률표를 적용해 검증 30%에서 평가합니다.')}`;

  // Slide 13
  slides[12].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">연습문제 수</p>
        <p class="chart-sub">선택 설정: 20,000개 (67.57%)</p>
        ${accuracyChart([65.67, 66.91, 65.71, 67.57], ['1천', '5천', '1만', '2만'], 3)}
      </div>
      <div class="chart-card">
        <p class="chart-label">단서 등급 수</p>
        <p class="chart-sub">선택 설정: 10개 등급 (67.57%)</p>
        ${accuracyChart([65.75, 66.93, 67.28, 67.57], ['3', '5', '7', '10'], 3)}
      </div>
    </div>
    ${caption('정확도 축 64~68% · 채워진 검은 점은 각 실험에서 선택한 설정입니다.')}`;

  // Slide 16
  slides[15].body = `<div class="grid-chart-side" style="margin-top:16px">
      <div>${monoLineChart([
        { values: [4, 5, 3, 4, 4], lineClass: 'vline', pointClass: 'vpoint focus', label: 'A' },
        { values: [3, 4, 2, 3, 3], lineClass: 'vline-dashed', pointClass: 'vpoint', label: 'B' }
      ], ['영화 1', '영화 2', '영화 3', '영화 4', '영화 5'])}</div>
      <div class="col-rule">
        <p class="label">같은 평가 패턴, 다른 4점 이상 비율</p>
        <p class="kpi-md" style="margin-top:18px">r = 1.00</p>
        <div class="rule"></div>
        <p class="medium"><strong>사용자 A (실선)</strong>　4점 이상 <strong>80%</strong></p>
        <p class="medium" style="margin-top:12px"><strong>사용자 B (파선)</strong>　4점 이상 <strong>20%</strong></p>
        <p class="caption" style="margin-top:20px">상관계수만으로는 사용자가 점수를 후하게 주는지 엄격하게 주는지 구분할 수 없습니다.</p>
      </div>
    </div>`;

  // Slide 17
  slides[16].body = `<div class="grid-chart-side" style="margin-top:16px">
      <div>${waffle()}</div>
      <div class="col-rule">
        <p class="label">정의</p>
        <p class="sub" style="margin-top:10px">사용자가 평가한 각 영화를<br>전체 평균보다 낮게 평가한 비율</p>
        <div class="rule"></div>
        <p class="kpi-md">40 / 50 = 80%</p>
        <p class="lead" style="margin-top:28px">알고리즘 2 = 취향 + 평가 엄격성</p>
      </div>
    </div>`;

  // Slide 18
  slides[17].body = `<div class="chart-stage compact" style="height:470px">${reputationHist()}</div>
    <div class="chart-strip">
      <b>2,689편</b><span>평가자 80명 이상 영화의 전체 Like 비율 (중앙값 ${fmt(D.reputation.median * 100, 1)}%)</span>
      <b>알고리즘 3 = 취향 + 영화 평판</b><span>취향과 평판의 중복 가능성은 후속 실험에서 검증</span>
    </div>`;

  // Appendix A1 (index 20)
  slides[20].body = `<div class="chart-stage">${horrorChart(false)}</div>
    ${caption('전체 평점 재집계 · 공포영화 5편 이상 사용자 · 검은 점은 구간 중앙값, 회색 띠는 25~75백분위 범위')}`;

  // Appendix A2 (index 21)
  slides[21].body = `<div class="chart-stage">${overlapHist(false)}</div>
    ${caption('전체 평점 재집계 · 숨긴 평점을 제외한 공포영화 선호와 평소 Like 비율의 차이 분포')}`;

  // Appendix A3 (index 22)
  slides[22].body = `<div class="chart-stage">${peerChart()}</div>
    ${caption('팀 문서에 명시된 세 구간만 연결했습니다. 구간 사이의 측정값은 보간 생성하지 않았습니다.')}`;

  // Appendix A4 (index 23)
  slides[23].body = `<div class="chart-stage compact" style="height:430px">${weightChart()}</div>
    <div class="chart-strip">
      <b>적용식</b><span>r × min(공통 영화 수 / 50, 1)</span>
      <b>검증 과제</b><span>50편이 우리 데이터의 최적 상한인지 다른 값과 비교 필요</span>
    </div>`;

  // Appendix A5 (index 24)
  slides[24].body = `<div class="chart-stage">${popHist('stratified', false)}</div>
    ${caption('실제 문제지 n=1,000, 인기도 10구간 연습문제 n=5,000 · 동일한 150명 구간으로 정규화')}`;

  // Appendix A6 (index 25)
  slides[25].body = `${bayesBlock()}
    ${caption('설명용 가상 확률표 · 실제 모델은 단서마다 등급별 조건부 확률표를 학습해 결합합니다.')}`;

  // Appendix A7 (index 26)
  slides[26].body = `<div class="two-chart">
      <div class="chart-card">
        <p class="chart-label">연습문제 수</p>
        <p class="chart-sub">1천: 65.67% · 5천: 66.91% · 1만: 65.71% · 2만: 67.57%</p>
        ${accuracyChart([65.67, 66.91, 65.71, 67.57], ['1천', '5천', '1만', '2만'], 3)}
      </div>
      <div class="chart-card">
        <p class="chart-label">단서 등급 수</p>
        <p class="chart-sub">3: 65.75% · 5: 66.93% · 7: 67.28% · 10: 67.57%</p>
        ${accuracyChart([65.75, 66.93, 67.28, 67.57], ['3', '5', '7', '10'], 3)}
      </div>
    </div>`;
}

populateCharts();
render();
