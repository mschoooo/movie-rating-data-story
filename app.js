/* Complete 30-slide monochrome draft presentation aligned 1:1 with (12.08)상세대본2.txt.
   Includes every team visualization from data exploration, peer analysis, practice sampling,
   model calibration, clue independence, and multi-clue Naive Bayes combination. */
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
    notes: '표지에 과목명, 제목, 팀명, 학과 및 팀원을 표시합니다.'
  }
);

// 02 ACT 01 · 도입 (KPI + Fig 1 Rating Distribution in charts.js)
S(
  'ACT 01 · 도입',
  '885만 개의 평점, 1,000개의 문제',
  '',
  '과제 데이터 전체(8,854,918건) · 4.0점 이상 Like(49.2%) / 4.0점 미만 Dislike(50.8%) · 실제 문제지 1,000건 정답 비공개',
  {
    notes: '약 885만 건의 평점 분포를 보면 4.0점 이상(Like)이 약 49.2%, 4.0점 미만(Dislike)이 약 50.8%입니다. 정답이 비어 있는 1,000개 문제를 예측합니다.'
  }
);

// 03 ACT 01 · 첫 번째 가설 (Fig 5 Genre + Fig 6 Decade in charts.js)
S(
  'ACT 01 · 첫 번째 가설',
  '영화에 답이 있지 않을까?',
  '',
  '원자료 전체 집계(movie/data_rating.csv + data_movie.json) · 장르 및 개봉 연대별 실제 Like 비율 차이',
  {
    notes: '장르·배우·감독·개봉 연도 등 영화 정보에 먼저 주목했습니다. 실제로 장르별·개봉 연대별 Like 비율에는 뚜렷한 차이가 나타났습니다.'
  }
);

// 04 ACT 01 · 첫 번째 발견 ① (A vs B in charts.js)
S(
  'ACT 01 · 첫 번째 발견',
  '장르를 좋아하는 걸까, 점수를 후하게 주는 걸까?',
  '',
  '설명용 가상 사례 · 공포영화 Like 비율(80% vs 60%)만 비교할 때와 전체 성향(90% vs 30%)을 함께 볼 때 판단이 역전됨',
  {
    notes: 'A는 공포영화 80%·전체 90%(상대 선호 -10%p), B는 공포영화 60%·전체 30%(상대 선호 +30%p)입니다.'
  }
);

// 05 ACT 01 · 첫 번째 발견 ② (Correlation r ≈ 0.9 & Naive Bayes independence violation in charts.js)
S(
  'ACT 01 · 첫 번째 발견',
  '왜 콘텐츠 기반 단서를 나이브 베이즈에 못 썼을까?',
  '',
  '좌: 원자료 전체 공포 장르 재집계(52,010명) · 우: 팀 초기 탐색(20만 표본 · 5편 이상 평가 기준) 영화 정보 8항목과 평소 성향의 상관계수',
  {
    notes: '장르·언어·국가·상영시간·개봉연대의 Like 비율이 사용자 평소 Like 비율과 상관계수 r=0.88~0.96으로 사실상 같은 정보를 담고 있습니다. 나이브 베이즈의 조건부 독립 가정이 깨져 같은 정보를 두 번 세게 됩니다.'
  }
);

// 06 ACT 01 · 첫 번째 발견 ③ (Fig U8 4-panel separation in charts.js)
S(
  'ACT 01 · 첫 번째 발견',
  '평소 성향을 빼자 Like·Dislike 구분이 사라졌다',
  '',
  '원자료 20만 건 무작위 표본(seed=0 · 정답 평점 제외) · 영화/사용자 Like 비율은 분리되나 보정 장르 선호는 두 분포가 완전히 겹침',
  {
    notes: '영화 Like 비율(gap 0.141)과 사용자 Like 비율(gap 0.145)은 서로 독립(r≈0)이면서 분포가 갈라집니다. 반면 장르 Like에서 평소 성향을 뺀 값은 Like·Dislike가 완전히 겹칩니다(gap≈0).'
  }
);

// 07 ACT 01 · 첫 번째 발견 ④ (Fig T1 Gap + Fig U7 Extreme ratios in charts.js)
S(
  'ACT 01 · 첫 번째 발견',
  '영화 속성 8항목의 gap은 0, 소수 평가는 극단값으로 왜곡',
  '',
  '좌: 팀 초기 탐색(20만 표본 · 감독 0.7% / 배우 3% 커버리지) · 우: 장르별 평가 편수 부족 시 Like 비율이 0 또는 1로 치우치는 비율',
  {
    notes: '영화 정보 8항목 모두 보정 후 gap이 0.000이었고 감독·배우는 5편 이상 평가 사례가 0.7%·3%에 불과했습니다. 또한 평가 편수가 적으면 비율이 0이나 1로 극단화됩니다.'
  }
);

// 08 ACT 01 · 방향 전환
S(
  'ACT 01 · 방향 전환',
  '영화에서, 사람으로.',
  `<h1 class="statement-title">영화에서, 사람으로.</h1>
   <div class="statement-rule"></div>
   <p class="statement-sub">선행연구 5편 검토 → 사용자 기반 협업 필터링 (User-based Collaborative Filtering)</p>
   <p class="statement-note">영화의 공통점 대신, 평점 데이터 속에서 취향이 비슷한 사람을 찾아 그들의 평가를 단서로 삼습니다.</p>`,
  '',
  {
    variant: 'statement',
    notes: '영화 추천 시스템 선행연구 5편을 검토하며 협업 필터링에 주목했고, 취향이 비슷한 사람의 평가를 참고하는 방향으로 전환했습니다.'
  }
);

// 09 ACT 01 · 두 번째 질문 (A/B/C in charts.js)
S(
  'ACT 01 · 두 번째 질문',
  '취향이 비슷하다는 것은 무엇일까?',
  '',
  '설명용 가상 사례 · 피어슨 상관계수(Pearson r)로 점수 크기가 아닌 평가 패턴의 방향 일치도를 측정',
  {
    notes: 'B는 A보다 전반적으로 낮은 점수를 주지만 오르내리는 패턴이 동일해 r=+1.00이고, C는 평균은 같지만 방향이 반대로 r=-1.00입니다.'
  }
);

// 10 ACT 01 · 협업 필터링 가능성 점검 (image1 Common Movies + image3 Remaining Peers in charts.js)
S(
  'ACT 01 · 협업 필터링 가능성 점검',
  '공통 영화는 충분한가, 기준선을 높이면 몇 명이 남는가?',
  '',
  '좌: 문제지 1,000건 전체 재집계(평균 28.2편 · 중앙값 27.0편) · 우: 팀 유사 사용자 검토(r ≥ 0.7은 남는 인원이 1~4명으로 정확도 하락)',
  {
    notes: '문제지 사용자와 영화 평가자는 평균 28편, 중앙값 27편의 영화를 공통으로 평가해 협업 필터링이 충분히 작동합니다. 다만 r 기준선만 높이면 남는 인원이 급감해 가중치 순 줄 세우기 방식을 채택했습니다.'
  }
);

// 11 ACT 01 · 두 번째 발견 (image2 common x r in charts.js)
S(
  'ACT 01 · 두 번째 발견',
  '상관계수는 얼마나 믿을 만할까?',
  '',
  '팀 유사 사용자 검토 · 숨긴 영화에 대한 판단 일치율 (무작위 기준선 58.7%) · 공통 10편 미만은 상관계수 신뢰도 부족',
  {
    notes: '공통 영화가 3~4편이면 상관계수가 높아도 일치율이 56~59%로 평평합니다. 10편 이상부터 r이 커질수록 일치율이 뚜렷하게 상승해 최소 기준을 10편으로 정했습니다.'
  }
);

// 12 ACT 01 · 유사 사용자 기준 (image5 r curve in charts.js)
S(
  'ACT 01 · 유사 사용자 기준',
  '상관계수 0.25 이상, 음수 상관은 제외',
  '',
  '팀 유사 사용자 검토 · 공통 영화 10편 이상 쌍의 상관계수(r) 구간별 판단 일치율 · 음수 상관은 반대 판단 불가로 제외',
  {
    notes: 'r 0.25 부근부터 무작위 기준(58.7%)을 넘기 시작해 0.85까지 선형 상승합니다. 음수 상관(r ≤ -0.5)은 51.8%로 동전 던지기 수준이어서 제외했습니다.'
  }
);

// 13 ACT 01 · 신뢰도 가중치 (image4 + weight function in charts.js)
S(
  'ACT 01 · 신뢰도 가중치',
  '모든 사람의 의견을 똑같이 들어야 할까?',
  '',
  '좌: 팀 유사 사용자 검토(r ≥ 0.5 vs 전체) · 우: Herlocker 등(2002) significance weighting 참고값(50편 상한은 최적값 검증 전 설계값)',
  {
    notes: 'r ≥ 0.5인 쌍에서도 공통 영화가 3~5편이면 58.7%, 41편 이상이면 65.7%로 일치율이 꾸준히 상승합니다. 50편 상한을 적용하면 0.8·10편은 0.16, 0.6·50편은 0.60이 됩니다.'
  }
);

// 14 ACT 01 · 첫 번째 단서 (Top 25 + Bubble in charts.js)
S(
  'ACT 01 · 첫 번째 단서',
  '최대 25명의 의견으로 만든 첫 단서: 취향',
  '',
  '설명용 가상 사례(5명 가중 Like 합계 2.1 / 전체 가중치 2.6 = 80.8%) · 유사 사용자 25~50명 정확도 약 66% 수렴 실험 근거',
  {
    notes: '유사 사용자 수를 25명에서 50명까지 늘려도 정확도는 약 66%로 큰 차이가 없어 최대 25명을 선택했습니다. 가중치를 반영한 Like 비율이 첫 단서 "취향"입니다.'
  }
);

// 15 ACT 02 · 검증 설계 (maskMatrix in charts.js)
S(
  'ACT 02 · 검증 설계',
  '정답을 모르는 문제를 어떻게 검증할까?',
  '',
  '팀 연습문제 설계 · 실제 문제지 사용자(50~87편)에 맞춰 51~88편 사용자 중 1편 가림 · 영화 평가자 수 251~3,219명 동일 범위',
  {
    notes: '실제 문제지 1,000건은 정답이 비공개이므로, 기존 평점 중 하나를 가리고 나머지 정보로 예측해 채점하는 연습문제를 만들었습니다.'
  }
);

// 16 ACT 02 · 표본 추출 (Histograms + Strata table in charts.js)
S(
  'ACT 02 · 표본 추출',
  '실제 시험과 비슷한 연습문제 만들기',
  '',
  '원자료 재집계 · 영화 평가자 수 250~3,250명 150명 간격 비율 정규화 · 실제 1,000건 / 연습문제 각 5,000건 (seed=0)',
  {
    notes: '무작위 추출은 인기 영화에 편중되어 평균 평가자 수가 1,780.4명이었습니다. 인기도 10개 구간 층화 추출로 평균 1,197.6명(차이 14.8명), 중앙값 998.0명(차이 0.0명)을 맞췄습니다.'
  }
);

// 17 ACT 02 · 확률 변환 (10-decile calibration in charts.js)
S(
  'ACT 02 · 확률 변환',
  '단서를 예측 확률로 바꾸다',
  '',
  '팀 내부 실험 · 연습문제 20,000건(실측 19,990건 · 등급당 약 1,400문제 · 학습 70% / 검증 30%) 취향 단서 10등급별 실제 Like 비율',
  {
    notes: '가중 Like 비율 80.8%가 곧 실제 Like 확률은 아닙니다. 학습용 연습문제의 단서값을 10등급으로 나누어 실제 Like 발생 비율을 학습했습니다.'
  }
);

// 18 ACT 02 · 나이브 베이즈 (Bayes bar + table in charts.js)
S(
  'ACT 02 · 나이브 베이즈',
  '과거의 기록으로 새로운 문제 풀기',
  '',
  '설명용 가상 확률값(학습 1,000개 중 Like 500 / Dislike 500 가정) · 협업 필터링 취향 단서 + 나이브 베이즈 = 알고리즘 1',
  {
    notes: '사전확률과 등급별 조건부 확률을 곱하고 정규화하면 Like 80%, Dislike 20%가 됩니다. 이것이 첫 번째 알고리즘입니다.'
  }
);

// 19 ACT 02 · 학습 조건 비교 (2-up accuracy + tables in charts.js)
S(
  'ACT 02 · 학습 조건 비교',
  '얼마나 많은 문제, 얼마나 세밀한 등급?',
  '',
  '팀 내부 검증 · 연습문제 수 실측 999 / 4,995 / 9,992 / 19,990건 · 등급 수 비교는 2만 목표 조건 (축 64~68%)',
  {
    notes: '연습문제 수는 20,000개, 단서 등급 수는 10개 등급을 사용했을 때 67.57%로 가장 높은 정확도를 확인했습니다.'
  }
);

// 20 ACT 02 · 연산 효율
S(
  'ACT 02 · 연산 효율',
  '정확하기만 하면 좋은 알고리즘일까?',
  `<div class="time-grid">
     <div class="time-card">
       <p class="label">초기 구현</p>
       <strong>약 1초</strong>
       <em>연습문제 1개 (2만 개 기준 5시간 이상 예상)</em>
       <div class="time-axis light"></div>
       <p class="caption">눈금 0 → 1초 · 문제마다 전체 사용자 탐색</p>
     </div>
     <div class="time-card col-rule">
       <p class="label">개선 후 기록</p>
       <strong>131초</strong>
       <em>연습문제 5,000개</em>
       <div class="time-axis"></div>
       <p class="caption">눈금 0 → 131초 · 탐색 축소 및 사전 색인 적용</p>
     </div>
   </div>
   <div class="grid-3" style="margin-top:38px">
     <div>
       <p class="label">개선 01</p>
       <p class="medium strong" style="margin-top:10px">평가한 사용자만 탐색</p>
       <p class="caption">예측 대상 영화를 평가한 사람으로 비교 범위 제한</p>
     </div>
     <div class="col-rule">
       <p class="label">개선 02</p>
       <p class="medium strong" style="margin-top:10px">공통 기록 부족 시 생략</p>
       <p class="caption">공통 영화 10편 미만 후보는 상관계수 계산 제외</p>
     </div>
     <div class="col-rule">
       <p class="label">개선 03</p>
       <p class="medium strong" style="margin-top:10px">평점 정보 사전 정리</p>
       <p class="caption">사용자별 평점·영화별 평가자를 dict 구조로 사전 색인화</p>
     </div>
   </div>`,
  '서로 다른 구현 단계의 측정 기록이며 동일 환경의 직접 비교 실험이 아님 · 미검증 속도 향상 배율은 제시하지 않음',
  {
    notes: '초기에는 문제 1개에 약 1초가 걸려 20,000개에 5시간 이상이 필요했습니다. 탐색 대상 축소와 사전 색인화로 5,000개를 약 131초에 처리했습니다.'
  }
);

// 21 ACT 02 · 첫 번째 성적표
S(
  'ACT 02 · 첫 번째 성적표',
  '67.57%',
  `<h1 class="statement-kpi">67.57%</h1>
   <div class="statement-rule"></div>
   <p class="statement-sub">취향 단서만으로 달성한 첫 번째 알고리즘의 내부 검증 정확도</p>
   <p class="statement-note">영화의 장르·배우·감독 없이 평점 패턴만으로 약 67.6% 달성 — 하지만 여전히 세 문제 중 한 문제는 맞히지 못함.<br>그렇다면 저희는 무엇을 놓치고 있었을까요?</p>`,
  '내부 검증 결과(연습문제 20,000건 · 70:30 분할) · 실제 문제지 1,000건의 정답 점수가 아님',
  {
    variant: 'statement',
    notes: '취향 단서만으로 약 67.6%의 정확도를 얻었지만 세 문제 중 한 문제는 여전히 틀렸습니다. 놓치고 있던 단서를 찾으러 갑니다.'
  }
);

// 22 ACT 03 · 알고리즘 개선으로의 전환 (A/B recall in charts.js)
S(
  'ACT 03 · 알고리즘 개선으로의 전환',
  '그런데, 기억하시나요?',
  '',
  '설명용 가상 사례 · 취향 패턴(r=1.00)은 같아도 4점 이상을 주는 개인의 평가 기준(엄격성)은 다를 수 있음',
  {
    notes: '앞선 A와 B는 상관계수가 1.00이지만 4점 이상 비율이 80%와 20%로 달랐습니다. 개인의 평가 엄격성 단서를 도입합니다.'
  }
);

// 23 ACT 03 · 실제 데이터 속 평가 엄격성 차이 (Fig U1 + Fig U2 in charts.js)
S(
  'ACT 03 · 개인 평가 기준의 실증',
  '실제 사용자마다 점수를 주는 엄격성이 크게 다르다',
  '',
  '원자료 전체 집계(사용자 89,000+명) · 사용자별 Like 비율이 0~100%로 폭넓게 분포하며, 평가 편수가 많을수록 평균 Like 비율이 하락',
  {
    notes: '실제 데이터에서도 사용자별 Like 비율은 중앙 50% 구간이 39.6%~67.8%일 만큼 개인차가 크며, 영화를 많이 평가한 사용자일수록 점수를 더 엄격하게 주는 경향이 뚜렷합니다.'
  }
);

// 24 ACT 03 · 알고리즘 2 (Waffle + relative 3-star box in charts.js)
S(
  'ACT 03 · 알고리즘 2',
  '평가 엄격성의 도입',
  '',
  '설명용 가상 사례 · 실제 검증에서는 가린 정답 평점을 엄격성 계산에서 반드시 제외함',
  {
    notes: '단순 평균 평점 대신 각 영화의 전체 평균과 비교했습니다. 50편 중 40편을 영화 평균보다 낮게 평가했다면 평가 엄격성은 80%입니다.'
  }
);

// 25 ACT 03 · 알고리즘 3 (Reputation hist + R vs S table in charts.js)
S(
  'ACT 03 · 알고리즘 3',
  '영화 평판의 도입',
  '',
  '좌: 원자료 전체 재집계(평가자 80명 이상 영화 2,689편) · 우: 팀 알고리즘 3 설계 문서 예시 (정답 평점 제외 계산)',
  {
    notes: '유사 사용자 최대 25명 외에 수백~수천 명의 전체 평가인 영화 평판을 추가했습니다. 평균 평점과 전체 Like 비율 두 후보를 비교합니다.'
  }
);

// 26 ACT 03 · 단서 중복 검토 (Clue 1 vs Reputation real chart in charts.js)
S(
  'ACT 03 · 단서 중복 검토',
  '단서가 많을수록 좋은 알고리즘일까?',
  '',
  '팀 실측 분석(알고리즘 1 취향 단서 구간별 평균 영화 평판 · 전체 평균 0.396) · 조건부 독립이라면 수평선에 가까워야 함',
  {
    notes: '유사 사용자 평가(취향)가 높을수록 영화 전체 평판도 Like·Dislike 모두에서 함께 올라갑니다. 나이브 베이즈의 조건부 독립 가정이 깨져 중복 반영될 수 있습니다.'
  }
);

// 27 ACT 03 · 네 가지 알고리즘과 결합 원리 (4-model matrix + multi-clue bars in charts.js)
S(
  'ACT 03 · 네 가지 알고리즘과 결합 원리',
  '세 가지 단서, 네 가지 알고리즘의 종합',
  '',
  '좌: 4개 알고리즘 단서 구성 · 우: 설명용 가상 조건부 확률 결합 예시 (상세대본2 기준)',
  {
    notes: '취향·엄격성·평판을 조합해 4개 알고리즘을 구성했습니다. 나이브 베이즈로 취향(80%) → +엄격성(62%) → +평판(80%)처럼 서로 다른 방향의 단서를 종합합니다.'
  }
);

// 28 ACT 03 · 네 가지 알고리즘의 성적표 & 문제지 적용
S(
  'ACT 03 · 네 가지 알고리즘의 성적표',
  '동일 조건 비교와 실제 문제지 1,000건 적용',
  `<table class="matrix">
     <thead>
       <tr>
         <th>모델</th>
         <th>단서 구성</th>
         <th class="num-col">정확도</th>
         <th class="num-col">정밀도</th>
         <th class="num-col">재현율</th>
         <th class="num-col">F1</th>
         <th class="num-col">연산 시간</th>
       </tr>
     </thead>
     <tbody>
       <tr class="highlight">
         <td>알고리즘 1</td>
         <td>취향</td>
         <td class="num-col">67.57%</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
       </tr>
       <tr>
         <td class="strong">알고리즘 2</td>
         <td>취향 + 엄격성</td>
         <td class="num-col pending">입력 예정</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
       </tr>
       <tr>
         <td class="strong">알고리즘 3</td>
         <td>취향 + 평판</td>
         <td class="num-col pending">입력 예정</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
       </tr>
       <tr>
         <td class="strong">알고리즘 4</td>
         <td>취향 + 엄격성 + 평판</td>
         <td class="num-col pending">입력 예정</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
         <td class="num-col pending">—</td>
       </tr>
     </tbody>
   </table>
   <div style="margin-top:28px">
     <p class="label" style="margin-bottom:8px">현재 확보된 기준 성능</p>
     <div class="metric-row" style="border-top:1px solid var(--border-light)">
       <span class="medium strong">알고리즘 1 (기준)</span>
       ${bar(67.57)}
       <strong>67.57%</strong>
     </div>
   </div>
   <div class="flow-strip">
     <div class="flow-step"><b>STEP 01</b><p>동일 연습문제 · 70:30 검증 비교</p></div>
     <div class="flow-step"><b>STEP 02</b><p>정확도·F1·연산 시간 종합해 최종 선정</p></div>
     <div class="flow-step"><b>STEP 03</b><p>실제 문제지 1,000건 최종 예측 도출</p></div>
   </div>`,
  '알고리즘 1은 내부 검증 결과 · 알고리즘 2~4의 미확보 수치는 동일 조건 실험 완료 후 입력 예정',
  {
    notes: '네 가지 알고리즘을 동일한 연습문제와 70:30 조건에서 정확도·정밀도·재현율·연산 시간으로 비교한 뒤, 최종 모델을 실제 문제지 1,000건에 적용합니다.'
  }
);

// 29 EPILOGUE · 연구의 한계와 점검 과제
S(
  'EPILOGUE · 연구의 한계와 점검 과제',
  '우리가 여전히 알 수 없는 것들',
  `<div class="grid-2" style="margin-top:10px">
     <div>
       <p class="label" style="margin-bottom:14px">이번 연구의 세 가지 한계</p>
       <div class="step-list">
         <div class="step">
           <span class="num">01</span>
           <div>
             <strong>평가 기록이 부족한 사용자</strong>
             <p>공통 평가 영화가 적으면 신뢰할 수 있는 유사 사용자를 찾기 어렵습니다.</p>
           </div>
         </div>
         <div class="step">
           <span class="num">02</span>
           <div>
             <strong>연습문제의 대표성 한계</strong>
             <p>인기도 구간을 맞추더라도 실제 문제지의 모든 특성을 완전히 보장할 수는 없습니다.</p>
           </div>
         </div>
         <div class="step">
           <span class="num">03</span>
           <div>
             <strong>조건부 독립 가정의 제약</strong>
             <p>취향과 평판처럼 단서 간 상관이 존재하면 나이브 베이즈의 독립 가정이 약해집니다.</p>
           </div>
         </div>
       </div>
     </div>
     <div class="col-rule">
       <p class="label" style="margin-bottom:14px">최종 실험 완료 후 점검 항목</p>
       <div class="check-list">
         <div class="check-item"><span>01</span><span>알고리즘 1~4를 같은 연습문제·70:30 분할에서 정량 비교</span></div>
         <div class="check-item"><span>02</span><span>공통 영화 50편 상한과 평판 지표(평균 vs Like 비율) 재검증</span></div>
         <div class="check-item"><span>03</span><span>정확도·정밀도·재현율·F1·실행 시간 함께 기록</span></div>
         <div class="check-item"><span>04</span><span>단서 중복에 따른 성능 변화와 신규 사용자 예외 처리 점검</span></div>
         <div class="check-item"><span>05</span><span>최종 선정 모델로 실제 문제지 1,000건 예측 제출</span></div>
       </div>
     </div>
   </div>`,
  '후속 실험 결과와 최종 문제지 성능은 실험 완료 후 확정 예정',
  {
    notes: '평가 기록 부족(콜드 스타트), 연습문제 대표성, 나이브 베이즈의 조건부 독립 가정이라는 세 가지 한계와 후속 점검 항목을 정리합니다.'
  }
);

// 30 EPILOGUE · 결론
S(
  'EPILOGUE · 결론',
  '영화가 얼마나 좋은가. 아니, 한 사람이 어떻게 평가할 것인가.',
  `<h1 class="statement-title">영화가 얼마나 좋은가.<br>아니, 한 사람이 어떻게 평가할 것인가.</h1>
   <div class="statement-rule"></div>
   <p class="statement-sub">취향 (협업 필터링) · 평가 엄격성 (개인의 기준) · 영화 평판 (전체의 평가)</p>
   <p class="statement-note">영화의 속성에서 출발해, 영화를 평가하는 사람과 그 사람이 점수를 부여하는 방식까지 단서를 확장했습니다.<br>감사합니다.</p>`,
  '',
  {
    variant: 'statement',
    notes: '영화의 보편적 품질이 아니라 한 사람이 그 영화를 어떻게 평가할 것인가를 예측하기 위해 단서를 찾아간 여정을 정리하며 발표를 마칩니다.'
  }
);

const stage = document.querySelector('#stage');
const counter = document.querySelector('#counter');
const overview = document.querySelector('#overviewPanel');
const notes = document.querySelector('#notesPanel');
let index = 0;

function render() {
  const s = slides[index];
  const total = slides.length;
  const pageLabel = index === 0 ? '' : String(index + 1).padStart(2, '0');
  const showStdTitle = s.variant === 'default';
  stage.innerHTML = `<section class="slide ${s.variant}" aria-label="슬라이드 ${index + 1} / ${total}">
    <div class="slide-meta">
      <span class="eyebrow">${s.section}</span>
      <span class="page">${pageLabel}</span>
    </div>
    ${showStdTitle ? `<h1>${s.title}</h1><div class="head-rule"></div>` : ''}
    <div class="slide-body">${s.body}</div>
    <div class="slide-footer">${s.footer || ''}</div>
  </section>`;

  counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  if (!notes.hidden) showNotes();
  history.replaceState(null, '', `#${index + 1}`);
}

function go(n) {
  if (n < 0 || n >= slides.length) return;
  index = n;
  render();
}

function next() {
  go(index + 1);
}

function prev() {
  go(index - 1);
}

function showNotes() {
  const label = String(index + 1).padStart(2, '0');
  notes.innerHTML = `<button aria-label="노트 닫기">×</button><h2>${label} · ${slides[index].section}</h2><p>${slides[index].notes || '추가 발표자 노트 없음.'}</p>`;
  notes.querySelector('button').onclick = () => { notes.hidden = true; };
}

function showOverview() {
  overview.innerHTML = slides
    .map((s, i) => `<button data-index="${i}"><b>${String(i + 1).padStart(2, '0')} · ${s.section}</b>${s.title.replaceAll('<br>', ' ').replaceAll(/<[^>]*>/g, '')}</button>`)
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
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
    next();
    e.preventDefault();
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    prev();
    e.preventDefault();
  } else if (e.key.toLowerCase() === 'o') {
    overview.hidden = !overview.hidden;
    if (!overview.hidden) showOverview();
  } else if (e.key.toLowerCase() === 'n') {
    notes.hidden = !notes.hidden;
    if (!notes.hidden) showNotes();
  } else if (e.key.toLowerCase() === 'f') {
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  } else if (e.key === 'Escape') {
    overview.hidden = true;
    notes.hidden = true;
  }
});

const hashMatch = location.hash.match(/^#(\d+)$/);
if (hashMatch) {
  index = Math.min(slides.length - 1, Math.max(0, Number(hashMatch[1]) - 1));
}
