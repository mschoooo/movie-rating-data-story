/* Monochrome minimal draft presentation.
   All experimental numbers come from the team's project documents and chart-data.js.
   Hypothetical examples are explicitly labeled. */
const slides = [];
const S = (section, title, body, footer = '', opts = {}) =>
  slides.push({
    section,
    title,
    body,
    footer,
    variant: opts.variant || 'default',
    notes: opts.notes || ''
  });

const bar = (ratio, cls = '') =>
  `<div class="bar ${cls}"><i style="width:${Math.min(100, Math.max(0, ratio))}%"></i></div>`;

// 01 Cover
S(
  '빅데이터 분석의 이해와 활용',
  '협업 필터링 기반 영화 추천 시스템: 사용자 평가 엄격성과 영화 평판의 결합',
  `<h1 class="cover-title">협업 필터링 기반 영화 추천 시스템:</h1>
   <p class="cover-subtitle">사용자 평가 엄격성과 영화 평판의 결합</p>
   <div class="cover-divider"></div>
   <div class="cover-meta">
     <p class="cover-team">풍수지리 팀</p>
     <p>미디어커뮤니케이션학과 박세익, 조민성, 황재환</p>
     <p>디자인학과 강민경</p>
   </div>`,
  '',
  {
    variant: 'cover',
    notes: '표지에 발표 제목, 과목명, 팀명, 학과 및 팀원 이름을 표시합니다.'
  }
);

// 02 Problem Definition
S(
  'ACT 01 · 문제 정의',
  '885만 개의 평점, 1,000개의 문제',
  `<div class="grid-2" style="margin-top:44px">
     <div>
       <p class="label">학습에 활용할 평점</p>
       <p class="kpi" style="margin-top:18px">8,854,918</p>
       <p class="sub" style="margin-top:20px">기존 사용자–영화 평점 기록 전체</p>
     </div>
     <div class="col-rule">
       <p class="label">예측해야 할 문제</p>
       <p class="kpi" style="margin-top:18px">1,000</p>
       <p class="sub" style="margin-top:20px">정답이 비어 있는 사용자 × 영화 조합</p>
     </div>
   </div>
   <div class="rule-strong" style="margin-top:68px"></div>
   <div class="between" style="margin-top:20px">
     <p class="lead">예측 목표: 4점 이상 = Like　/　4점 미만 = Dislike</p>
     <p class="sub muted">이진 분류 문제</p>
   </div>`,
  '과제 데이터 · 실제 문제지 1,000건 (정답 비공개)',
  {
    notes: '실제 문제지의 정답은 공개되지 않았습니다. 기존 평점에서 검증 문제를 만들어 모델을 평가합니다.'
  }
);

// 03 First Hypothesis (chart populated by charts.js)
S(
  'ACT 01 · 첫 가설',
  '누가 공포영화를 더 좋아할까?',
  '',
  '설명용 가상 사례 · 공포영화 Like 비율만 비교할 때와 전체 평가 성향을 함께 볼 때 판단이 달라짐',
  {
    notes: 'A는 공포영화 80%, 전체 90%로 상대적 선호가 -10%p입니다. B는 공포영화 60%, 전체 30%로 상대적 선호가 +30%p입니다.'
  }
);

// 04 Hypothesis Check (charts populated by charts.js)
S(
  'ACT 01 · 가설 검토',
  '장르 선호에서 개인의 취향을 분리할 수 있을까?',
  '',
  '원자료 전체 재집계(공포 5편 이상 사용자 52,010명) · 초기 20만 표본 기록(0.955 / 0.000)과 분석 단위가 다름',
  {
    notes: '왼쪽은 평소 성향과 공포영화 Like 비율의 강한 양의 상관, 오른쪽은 평소 성향을 뺀 뒤 Like·Dislike 분포의 중첩을 보여줍니다. 초기 20만 건 표본과 분석 단위가 다르므로 직접 비교하지 않습니다.'
  }
);

// 05 Direction Shift
S(
  'ACT 01 · 방향 전환',
  '영화에서, 사람으로.',
  `<h1 class="statement-title">영화에서, 사람으로.</h1>
   <div class="statement-rule"></div>
   <p class="statement-sub">사용자 기반 협업 필터링 (User-based Collaborative Filtering)</p>
   <p class="statement-note">영화의 속성 대신, 비슷하게 평가한 사람들의 실제 평가 패턴을 단서로 삼습니다.</p>`,
  '',
  {
    variant: 'statement',
    notes: '문헌을 검토하면서 비슷하게 평가한 사람들의 실제 평가 패턴을 활용하는 협업 필터링으로 방향을 전환했습니다.'
  }
);

// 06 Similar Users (chart populated by charts.js)
S(
  'ACT 01 · 비슷한 사용자',
  '취향이 비슷하다는 것은?',
  '',
  '설명용 가상 사례 · 피어슨 상관계수(Pearson r)로 평가 패턴의 방향 일치도를 측정',
  {
    notes: 'A와 B는 점수 수준은 다르지만 오르내리는 패턴이 동일해 r=+1.00입니다. 이 차이가 뒤에서 평가 엄격성 도입의 근거가 됩니다.'
  }
);

// 07 Selection Criteria (chart populated by charts.js)
S(
  'ACT 01 · 선정 기준',
  '누구의 의견을 참고할 것인가',
  '',
  '팀 유사 사용자 검토 · 공통 영화 수 구간별 판단 일치율 (r ≥ 0.5 기준)',
  {
    notes: '공통 영화 3~5편에서는 높은 상관계수가 충분한 판단 일치로 이어지지 않았습니다. 10편 이상에서 안정성이 높아졌고, r 0.25 부근부터 무작위 기준(58.7%)을 넘었습니다.'
  }
);

// 08 Weighting (chart populated by charts.js)
S(
  'ACT 01 · 가중치',
  '누구의 의견을 얼마나 반영할까?',
  '',
  '50편 상한은 선행연구(Herlocker 등, 2002)의 significance weighting을 참고한 설계값 · 최적값 검증 미완료',
  {
    notes: '공통 영화 수 50편 상한은 선행연구를 참고한 설계값입니다. 상위 25명은 25~50명 구간에서 정확도 약 66%로 큰 차이가 없어 계산 효율을 고려해 선택했습니다.'
  }
);

// 09 Clue 01 (chart populated by charts.js)
S(
  'ACT 01 · CLUE 01',
  '취향: 유사도 가중 Like 비율',
  '',
  '설명용 가상 사례 · 가중 Like 합계 2.1 / 전체 가중치 2.6 = 80.8% (최종 예측 확률이 아님)',
  {
    notes: '다섯 명 중 세 명만 Like여서 단순 비율은 60%이지만, 유사도 가중치를 반영하면 80.8%입니다. 이는 최종 확률이 아니라 첫 번째 단서입니다.'
  }
);

// 10 Validation Design (chart populated by charts.js)
S(
  'ACT 02 · 검증 설계',
  '정답이 없어서, 모의고사를 만들었다',
  '',
  '팀 연습문제 설계 · 사용자 51~88편 중 1편 가림(실제 문제지 50~87편 대응) · 영화 평가자 수 251~3,219명 동일 범위',
  {
    notes: '실제 문제지의 정답을 볼 수 없어 기존 평점 하나를 가리고 맞히는 연습문제를 만들었습니다. 가려진 평점은 단서 계산에서 제외합니다.'
  }
);

// 11 Sampling (charts populated by charts.js)
S(
  'ACT 02 · 표본 추출',
  '무작위로 뽑자, 인기 영화가 너무 많았다',
  '',
  '원자료 재집계 · 영화 평가자 수 250~3,250명을 150명 간격 비율로 정규화 · 실제 1,000건 / 연습문제 각 5,000건 (seed=0)',
  {
    notes: '무작위 추출은 인기 영화에 치우쳐 평균 평가자 수가 1,780.4명이었습니다. 인기도 10개 구간 층화 추출로 1,197.6명까지 맞춰 실제 문제지(1,182.8명)와의 평균 차이를 14.7명으로 줄였습니다.'
  }
);

// 12 Probability Model (chart populated by charts.js)
S(
  'ACT 02 · 확률 모델',
  '80.8%는 실제 Like 확률일까?',
  '',
  '설명용 가상 확률값 · 연습문제 학습 70% / 검증 30% 분할로 단서 등급별 조건부 확률표를 학습',
  {
    notes: '가중 Like 비율 80.8%를 그대로 확률로 쓰지 않고, 연습문제를 70:30으로 나누어 나이브 베이즈로 등급별 조건부 확률을 학습합니다.'
  }
);

// 13 Hyperparameters (charts populated by charts.js)
S(
  'ACT 02 · 설정값',
  '어떤 조건에서 가장 정확할까?',
  '',
  '팀 내부 검증 · 연습문제 수 실측 999 / 4,995 / 9,992 / 19,990건 · 등급 수 비교는 2만 목표 조건 (축 64~68%)',
  {
    notes: '연습문제 수와 등급 수를 바꾸어 얻은 내부 검증 정확도입니다. 서로 다른 실험 설정의 기록입니다.'
  }
);

// 14 Computation Efficiency
S(
  'ACT 02 · 연산 효율',
  '정확도만큼 중요했던 것은 계산 시간',
  `<div class="time-grid">
     <div class="time-card">
       <p class="label">초기 구현</p>
       <strong>약 1초</strong>
       <em>연습문제 1개</em>
       <div class="time-axis light"></div>
       <p class="caption">눈금 0 → 1초 · 문제마다 전체 사용자 탐색</p>
     </div>
     <div class="time-card col-rule">
       <p class="label">개선 후 기록</p>
       <strong>131초</strong>
       <em>연습문제 5,000개</em>
       <div class="time-axis"></div>
       <p class="caption">눈금 0 → 131초 · 후보 축소 및 사전 색인 적용</p>
     </div>
   </div>
   <div class="grid-3" style="margin-top:42px">
     <div>
       <p class="label">개선 01</p>
       <p class="medium strong" style="margin-top:10px">평가한 사용자만 탐색</p>
       <p class="caption">대상 영화를 본 사용자로 비교 범위 축소</p>
     </div>
     <div class="col-rule">
       <p class="label">개선 02</p>
       <p class="medium strong" style="margin-top:10px">공통 기록 부족 시 생략</p>
       <p class="caption">최소 10편 미만 후보는 상관계수 계산 제외</p>
     </div>
     <div class="col-rule">
       <p class="label">개선 03</p>
       <p class="medium strong" style="margin-top:10px">평점 정보 사전 정리</p>
       <p class="caption">사용자·영화별 평점 구조를 미리 색인화</p>
     </div>
   </div>`,
  '서로 다른 구현 단계의 기록이며 동일 조건의 직접 비교 실험이 아님 · 미검증 속도 배율은 제시하지 않음',
  {
    notes: '문제마다 모든 사용자를 탐색하던 방식에서 해당 영화를 평가한 사용자로 대상을 제한하고, 공통 기록 부족 후보를 조기에 제외했습니다.'
  }
);

// 15 First Score
S(
  'ACT 02 · 첫 성적표',
  '67.57%',
  `<h1 class="statement-kpi">67.57%</h1>
   <div class="statement-rule"></div>
   <p class="statement-sub">첫 번째 알고리즘의 내부 검증 정확도</p>
   <p class="statement-note">취향 단서 (유사 사용자 상위 25명) + 나이브 베이즈 · 연습문제 20,000개 (70:30 분할)</p>`,
  '내부 검증 결과 · 실제 문제지 1,000건의 정답 점수가 아님',
  {
    variant: 'statement',
    notes: '첫 모델의 내부 검증 결과입니다. 실제 문제지 1,000건의 정답을 확인한 점수가 아닙니다.'
  }
);

// 16 Missed Clue (chart populated by charts.js)
S(
  'ACT 03 · 놓친 단서',
  '그런데, 기억하시나요?',
  '',
  '설명용 가상 사례 · 피어슨 상관계수는 같아도 4점 이상을 주는 기준(엄격성)은 다를 수 있음',
  {
    notes: '6번째 슬라이드의 A와 B입니다. 피어슨 상관계수는 1.00으로 같지만, 4점 이상 비율은 80%와 20%로 크게 다릅니다.'
  }
);

// 17 Clue 02 (chart populated by charts.js)
S(
  'ACT 03 · CLUE 02',
  '평가 엄격성',
  '',
  '설명용 가상 사례 · 실제 검증에서는 가린 정답 평점을 엄격성 계산에서 제외함',
  {
    notes: '사용자가 평가한 영화 중 각 영화의 전체 평균보다 낮게 준 비율을 평가 엄격성으로 정의했습니다.'
  }
);

// 18 Clue 03 (chart populated by charts.js)
S(
  'ACT 03 · CLUE 03',
  '영화 평판은 다른 정보를 줄까?',
  '',
  '원본 평점 전체 재집계 · 평가자 80명 이상 영화 2,689편 분포 · 취향과 평판의 관계 곡선은 원자료 확보 후 검증',
  {
    notes: '영화 평판 후보는 평균 평점과 전체 Like 비율입니다. 취향 단서와 함께 움직이는 중복 가능성을 동일 검증 조건에서 확인해야 합니다.'
  }
);

// 19 Experiment Plan
S(
  'ACT 03 · 실험 계획',
  '세 가지 단서, 네 가지 알고리즘',
  `<table class="matrix" style="margin-top:8px">
     <thead>
       <tr>
         <th>모델</th>
         <th>취향</th>
         <th>엄격성</th>
         <th>평판</th>
         <th>정확도</th>
         <th>F1</th>
         <th>실행 시간</th>
       </tr>
     </thead>
     <tbody>
       <tr>
         <td class="strong">알고리즘 1</td>
         <td class="yes">●</td>
         <td class="muted">—</td>
         <td class="muted">—</td>
         <td class="strong">67.57%</td>
         <td class="pending">—</td>
         <td class="pending">—</td>
       </tr>
       <tr>
         <td class="strong">알고리즘 2</td>
         <td class="yes">●</td>
         <td class="yes">●</td>
         <td class="muted">—</td>
         <td class="pending">입력 예정</td>
         <td class="pending">—</td>
         <td class="pending">—</td>
       </tr>
       <tr>
         <td class="strong">알고리즘 3</td>
         <td class="yes">●</td>
         <td class="muted">—</td>
         <td class="yes">●</td>
         <td class="pending">입력 예정</td>
         <td class="pending">—</td>
         <td class="pending">—</td>
       </tr>
       <tr>
         <td class="strong">알고리즘 4</td>
         <td class="yes">●</td>
         <td class="yes">●</td>
         <td class="yes">●</td>
         <td class="pending">입력 예정</td>
         <td class="pending">—</td>
         <td class="pending">—</td>
       </tr>
     </tbody>
   </table>
   <div style="margin-top:42px">
     <p class="label" style="margin-bottom:10px">현재 확보된 기준 성능 (알고리즘 1)</p>
     <div class="metric-row" style="border-top:1px solid var(--border-light)">
       <span class="medium strong">알고리즘 1</span>
       ${bar(67.57)}
       <strong>67.57%</strong>
     </div>
   </div>
   <p class="chart-caption" style="margin-top:20px">동일한 연습문제 · 동일한 70:30 분할 조건에서 정확도·정밀도·재현율·F1·실행 시간을 함께 비교할 예정입니다.</p>`,
  '알고리즘 1은 내부 검증 결과 · 알고리즘 2~4의 미확보 수치는 비워 둠',
  {
    notes: '엄격성과 평판을 각각 추가해 개별 효과를 확인하고, 알고리즘 4에서 세 단서를 결합합니다. 후속 결과는 확보 전이므로 비워 두었습니다.'
  }
);

// 20 Epilogue
S(
  'EPILOGUE · 결론',
  '영화가 얼마나 좋은가. 아니, 한 사람이 어떻게 평가할 것인가.',
  `<h1 class="statement-title" style="font-size:66px;line-height:1.3">영화가 얼마나 좋은가.<br>아니, 한 사람이 어떻게 평가할 것인가.</h1>
   <div class="statement-rule"></div>
   <p class="statement-sub">취향 · 평가 엄격성 · 영화 평판</p>
   <p class="statement-note">협업 필터링과 나이브 베이즈를 결합해 개인의 평가 기준을 예측합니다.</p>`,
  '',
  {
    variant: 'statement',
    notes: '연구의 초점은 영화의 보편적 품질보다 한 사람이 어떤 평가를 내릴지 예측하는 것입니다. 후속 모델 결과가 확정되면 결론을 성능 결과에 맞춰 보완합니다.'
  }
);

// Appendix A1 ~ A9
S(
  '질의응답용 부록 · A1',
  '공포영화 Like 비율과 평소 성향의 관계',
  '',
  '원자료 전체 재집계 · 공포영화 5편 이상 사용자 52,010명 · 초기 20만 표본(r=0.955)과 분석 단위가 다름'
);

S(
  '질의응답용 부록 · A2',
  '평소 성향 보정 후 Like·Dislike 분포',
  '',
  '원자료 전체 재집계 · 공포 장르 대상 평가 652,173건 · 초기 20만 표본(평균 차이 0.000)과 분석 단위가 다름'
);

S(
  '질의응답용 부록 · A3',
  '공통 영화 수와 판단 일치율',
  '',
  '팀 유사 사용자 검토 · r ≥ 0.5인 쌍의 세 구간 측정값'
);

S(
  '질의응답용 부록 · A4',
  '50편 상한의 근거와 검증 과제',
  '',
  'Herlocker, Konstan, Riedl (2002) · 50편은 선행연구 참고값이며 우리 데이터의 최적값으로 검증되지 않음'
);

S(
  '질의응답용 부록 · A5',
  '연습문제 인기도 분포 비교',
  '',
  '원자료 재집계 · 실제 문제지 n=1,000, 인기도 10구간 연습문제 n=5,000 · 평가자 수 251~3,219명 범위'
);

S(
  '질의응답용 부록 · A6',
  '나이브 베이즈 계산 예시',
  '',
  '계산 원리 설명용 가상 확률값 · 실제 모델의 학습 결과가 아님'
);

S(
  '질의응답용 부록 · A7',
  '설정값별 내부 검증 기록',
  '',
  '팀 내부 실험 기록 · 각 실험 조건의 정확도 (축 64~68%)'
);

S(
  '질의응답용 부록 · A8',
  '후속 단서의 계산 기준',
  `<div class="step-list" style="margin-top:8px">
     <div class="step">
       <span class="num">02</span>
       <div>
         <strong>사용자 평가 엄격성</strong>
         <p>평가한 각 영화의 전체 평균보다 낮게 평가한 영화의 비율</p>
       </div>
     </div>
     <div class="step">
       <span class="num">03</span>
       <div>
         <strong>영화 평판</strong>
         <p>영화 평균 평점 또는 전체 Like 비율을 후보 지표로 비교</p>
       </div>
     </div>
     <div class="step">
       <span class="num">04</span>
       <div>
         <strong>결합 모델 (알고리즘 4)</strong>
         <p>취향, 엄격성, 평판을 모두 결합하고 개별 단서 추가 효과와 비교</p>
       </div>
     </div>
   </div>
   <p class="chart-caption" style="margin-top:28px">가린 정답 평점은 모든 단서 계산에서 반드시 제외합니다.</p>`,
  '팀 알고리즘 설계 · 후속 결과 확보 전 정의'
);

S(
  '질의응답용 부록 · A9',
  '후속 실험 결과 확보 후 점검 항목',
  `<div class="check-list" style="margin-top:8px">
     <div class="check-item"><span>01</span><span>모든 알고리즘(1~4)을 같은 연습문제와 70:30 분할에서 비교</span></div>
     <div class="check-item"><span>02</span><span>공통 영화 50편 상한과 영화 평판 지표 후보(평균 평점 vs 전체 Like 비율) 재검증</span></div>
     <div class="check-item"><span>03</span><span>정확도·정밀도·재현율·F1·실행 시간 함께 기록</span></div>
     <div class="check-item"><span>04</span><span>단서 간 중복, 표본 대표성, 신규 사용자 적용 가능성 점검</span></div>
     <div class="check-item"><span>05</span><span>최종 모델 확정 후 실제 문제지 1,000건 최종 예측 수행</span></div>
   </div>`,
  '후속 실험의 결론과 실제 문제지 성능은 아직 확정되지 않음'
);

const stage = document.querySelector('#stage');
const counter = document.querySelector('#counter');
const overview = document.querySelector('#overviewPanel');
const notes = document.querySelector('#notesPanel');
let index = 0;
let appendix = false;

function render() {
  const s = slides[index];
  const isMain = index < 20;
  const pageLabel = index === 0 ? '' : (isMain ? String(index + 1).padStart(2, '0') : `A${index - 19}`);
  const showStdTitle = s.variant === 'default';
  stage.innerHTML = `<section class="slide ${s.variant}" aria-label="${isMain ? `본 발표 ${index + 1}` : `부록 ${index - 19}`}장">
    <div class="slide-meta">
      <span class="eyebrow">${s.section}</span>
      <span class="page">${pageLabel}</span>
    </div>
    ${showStdTitle ? `<h1>${s.title}</h1><div class="head-rule"></div>` : ''}
    <div class="slide-body">${s.body}</div>
    <div class="slide-footer">${s.footer || ''}</div>
  </section>`;

  counter.textContent = `${isMain ? String(index + 1).padStart(2, '0') : `A${index - 19}`} / ${isMain ? '20' : 'A9'}`;
  if (!notes.hidden) showNotes();
  history.replaceState(null, '', `#${isMain ? index + 1 : `a${index - 19}`}`);
}

function go(n) {
  if (n < 0 || n >= slides.length) return;
  index = n;
  appendix = index >= 20;
  render();
}

function next() {
  if (index === 19 && !appendix) return;
  go(index + 1);
}

function prev() {
  go(index - 1);
}

function showNotes() {
  const label = index < 20 ? String(index + 1).padStart(2, '0') : `A${index - 19}`;
  notes.innerHTML = `<button aria-label="노트 닫기">×</button><h2>${label} · ${slides[index].section}</h2><p>${slides[index].notes || '추가 발표자 노트 없음.'}</p>`;
  notes.querySelector('button').onclick = () => { notes.hidden = true; };
}

function showOverview() {
  overview.innerHTML = slides
    .map((s, i) => `<button data-index="${i}"><b>${i < 20 ? String(i + 1).padStart(2, '0') : `A${i - 19}`}</b>${s.title.replaceAll('<br>', ' ').replaceAll(/<[^>]*>/g, '')}</button>`)
    .join('');
  overview.querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      overview.hidden = true;
      go(Number(b.dataset.index));
    };
  });
}

function resize() {
  document.documentElement.style.setProperty('--unit', Math.min(innerWidth / 1920, innerHeight / 1080));
}
resize();
addEventListener('resize', resize);

document.querySelector('#next').onclick = next;
document.querySelector('#prev').onclick = prev;
document.querySelector('#overview').onclick = () => {
  overview.hidden = !overview.hidden;
  if (!overview.hidden) showOverview();
};
document.querySelector('#notes').onclick = () => {
  notes.hidden = !notes.hidden;
  if (!notes.hidden) showNotes();
};
document.querySelector('#fullscreen').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

addEventListener('keydown', (e) => {
  if (e.target.closest('button')) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') {
    next();
    e.preventDefault();
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    prev();
    e.preventDefault();
  } else if (e.key === ' ') {
    if (index === 19) {
      appendix = true;
      go(20);
    } else {
      next();
    }
    e.preventDefault();
  } else if (e.key.toLowerCase() === 'o') {
    overview.hidden = !overview.hidden;
    if (!overview.hidden) showOverview();
  } else if (e.key.toLowerCase() === 'n') {
    notes.hidden = !notes.hidden;
    if (!notes.hidden) showNotes();
  } else if (e.key.toLowerCase() === 'f') {
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  } else if (e.key.toLowerCase() === 'a') {
    appendix = true;
    go(20);
  } else if (e.key === 'Escape') {
    overview.hidden = true;
    notes.hidden = true;
  }
});

const hashMatch = location.hash.match(/^#(a?\d+)/i);
if (hashMatch) {
  const token = hashMatch[1].toLowerCase();
  index = token[0] === 'a'
    ? Math.min(slides.length - 1, 19 + Number(token.slice(1)))
    : Math.min(19, Math.max(0, Number(token) - 1));
  appendix = index >= 20;
}
