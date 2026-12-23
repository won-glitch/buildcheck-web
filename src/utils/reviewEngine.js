// 건축법 시행령 제14조 제5항 기준 9개 시설군 (숫자가 작을수록 상위 시설군)
export const FACILITY_GROUPS = {
  1: { name: '자동차 관련 시설군', desc: '주차장, 세차장, 정비공장 등' },
  2: { name: '산업 등의 시설군', desc: '운수, 창고, 공장, 위험물저장 등' },
  3: { name: '전기통신시설군', desc: '방송통신, 발전시설 등' },
  4: { name: '문화 및 집회시설군', desc: '공연장, 집회장, 관람장, 전시장, 위락시설 등' },
  5: { name: '영업시설군', desc: '판매, 운동, 숙박, 다중생활시설(고시원 등) 등' },
  6: { name: '교육 및 복지시설군', desc: '의료, 교육연구(학원), 노유자, 수련시설 등' },
  7: { name: '근린생활시설군', desc: '제1종 근린생활시설, 제2종 근린생활시설' },
  8: { name: '주거업무시설군', desc: '단독·공동주택, 업무시설(오피스텔·사무소), 교정·군사' },
  9: { name: '그 밖의 시설군', desc: '동물 및 식물 관련 시설 등' },
};

// 건축물대장 기반 확장 세부 용도 데이터베이스
export const USE_CATEGORIES = [
  // [제1종 근린생활시설 - 시설군 7]
  {
    id: 'retail_small',
    group: 7,
    category: '제1종 근린생활시설',
    label: '소매점 (식품·잡화·의류·서적 등)',
    parkingStd: 134,
    sewageRate: 15,
    allowedZones: [
      '제1종전용주거지역',
      '제2종전용주거지역',
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '유통상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 50,
    highLoad: false,
  },
  {
    id: 'cafe',
    group: 7,
    category: '제1종 근린생활시설',
    label: '휴게음식점·제과점 (카페 등)',
    parkingStd: 134,
    sewageRate: 65,
    allowedZones: [
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '유통상업지역',
      '준공업지역',
    ],
    isMultiUse: true,
    multiUseThreshold: 300,
    basementMultiUseThreshold: 66,
    disabilityMinArea: 50,
    highLoad: false,
  },
  {
    id: 'clinic',
    group: 7,
    category: '제1종 근린생활시설',
    label: '의원·치과의원·한의원 (입원실 없음)',
    parkingStd: 134,
    sewageRate: 25,
    allowedZones: [
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 0,
    highLoad: false,
  },
  {
    id: 'beauty_salon',
    group: 7,
    category: '제1종 근린생활시설',
    label: '미용원·이발소 (이용원)',
    parkingStd: 134,
    sewageRate: 25,
    allowedZones: [
      '제1종전용주거지역',
      '제2종전용주거지역',
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 50,
    highLoad: false,
  },
  {
    id: 'laundry',
    group: 7,
    category: '제1종 근린생활시설',
    label: '세탁소 (생활 세탁·수선)',
    parkingStd: 134,
    sewageRate: 35,
    allowedZones: [
      '제1종전용주거지역',
      '제2종전용주거지역',
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },
  {
    id: 'child_welfare_1종',
    group: 7,
    category: '제1종 근린생활시설',
    label: '지역아동센터·산후조리원 (1종 근생 범위)',
    parkingStd: 134,
    sewageRate: 30,
    allowedZones: [
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 0,
    highLoad: false,
  },
  {
    id: 'office_1종',
    group: 7,
    category: '제1종 근린생활시설',
    label: '사무소 (해당 용도 바닥면적 합계 30㎡ 미만)',
    parkingStd: 150,
    sewageRate: 15,
    allowedZones: [
      '제1종전용주거지역',
      '제2종전용주거지역',
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '유통상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },

  // [제2종 근린생활시설 - 시설군 7]
  {
    id: 'restaurant',
    group: 7,
    category: '제2종 근린생활시설',
    label: '일반음식점',
    parkingStd: 100,
    sewageRate: 70,
    allowedZones: [
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '유통상업지역',
      '준공업지역',
    ],
    isMultiUse: true,
    multiUseThreshold: 100,
    basementMultiUseThreshold: 66,
    disabilityMinArea: 300,
    highLoad: false,
  },
  {
    id: 'karaoke',
    group: 7,
    category: '제2종 근린생활시설',
    label: '노래연습장 (단란주점 제외)',
    parkingStd: 100,
    sewageRate: 25,
    allowedZones: [
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },
  {
    id: 'danran_pub',
    group: 7,
    category: '제2종 근린생활시설',
    label: '단란주점·주점 영업',
    parkingStd: 100,
    sewageRate: 55,
    allowedZones: ['준주거지역', '일반상업지역', '근린상업지역', '중심상업지역', '준공업지역'],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },
  {
    id: 'academy_small',
    group: 7,
    category: '제2종 근린생활시설',
    label: '학원·교습소 (바닥면적 합계 500㎡ 미만)',
    parkingStd: 134,
    sewageRate: 20,
    allowedZones: [
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: true,
    multiUseThreshold: 190,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },
  {
    id: 'billiards_indoor',
    group: 7,
    category: '제2종 근린생활시설',
    label: '당구장·탁구장·실내놀이터 (500㎡ 미만)',
    parkingStd: 134,
    sewageRate: 20,
    allowedZones: [
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },
  {
    id: 'gym_small',
    group: 7,
    category: '제2종 근린생활시설',
    label: '체력단련장·필라테스·체육도장 (500㎡ 미만)',
    parkingStd: 134,
    sewageRate: 30,
    allowedZones: [
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: true,
  },
  {
    id: 'religious_small',
    group: 7,
    category: '제2종 근린생활시설',
    label: '종교집회장 (교회·사찰 등 500㎡ 미만)',
    parkingStd: 134,
    sewageRate: 15,
    allowedZones: [
      '제1종일반주거지역',
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 500,
    highLoad: false,
  },
  {
    id: 'office_2종',
    group: 7,
    category: '제2종 근린생활시설',
    label: '사무소 (바닥면적 합계 30㎡ 이상 ~ 500㎡ 미만)',
    parkingStd: 150,
    sewageRate: 15,
    allowedZones: [
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },

  // [업무시설 및 숙박·다중생활시설 - 시설군 8 / 5]
  {
    id: 'office',
    group: 8,
    category: '업무시설',
    label: '일반업무시설 (사무소·금융업소·출판사 등)',
    parkingStd: 150,
    sewageRate: 15,
    allowedZones: [
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
      '준공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },
  {
    id: 'officetel',
    group: 8,
    category: '업무시설',
    label: '오피스텔',
    parkingStd: 100,
    sewageRate: 35,
    allowedZones: ['준주거지역', '일반상업지역', '근린상업지역', '중심상업지역', '준공업지역'],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },
  {
    id: 'goshiwon',
    group: 5,
    category: '숙박시설 / 다중생활시설',
    label: '고시원·다중생활시설 (500㎡ 이상)',
    parkingStd: 134,
    sewageRate: 40,
    allowedZones: ['준주거지역', '일반상업지역', '근린상업지역', '중심상업지역'],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 0,
    highLoad: false,
  },
  {
    id: 'lodging_hotel',
    group: 5,
    category: '숙박시설',
    label: '일반숙박시설·생활숙박시설·호텔',
    parkingStd: 100,
    sewageRate: 50,
    allowedZones: ['일반상업지역', '근린상업지역', '중심상업지역'],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 0,
    highLoad: false,
  },

  // [교육연구·의료·운동·창고·위락시설 - 시설군 6 / 5 / 2 / 4]
  {
    id: 'academy_large',
    group: 6,
    category: '교육연구시설',
    label: '학원·직업훈련소 (바닥면적 합계 500㎡ 이상)',
    parkingStd: 100,
    sewageRate: 20,
    allowedZones: [
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
    ],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 0,
    highLoad: false,
  },
  {
    id: 'hospital',
    group: 6,
    category: '의료시설',
    label: '병원·요양병원 (입원실/투석실 보유)',
    parkingStd: 100,
    sewageRate: 45,
    allowedZones: [
      '제2종일반주거지역',
      '제3종일반주거지역',
      '준주거지역',
      '일반상업지역',
      '근린상업지역',
      '중심상업지역',
    ],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 0,
    highLoad: true,
  },
  {
    id: 'screen_golf',
    group: 5,
    category: '운동시설 (영업시설군)',
    label: '스크린골프장·실내골프연습장·헬스장 (500㎡ 이상)',
    parkingStd: 100,
    sewageRate: 25,
    allowedZones: ['준주거지역', '일반상업지역', '근린상업지역', '중심상업지역', '준공업지역'],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 0,
    highLoad: true,
  },
  {
    id: 'warehouse',
    group: 2,
    category: '창고시설',
    label: '창고·물류 보관시설',
    parkingStd: 300,
    sewageRate: 5,
    allowedZones: [
      '준주거지역',
      '일반상업지역',
      '중심상업지역',
      '유통상업지역',
      '준공업지역',
      '일반공업지역',
    ],
    isMultiUse: false,
    multiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: true,
  },
  {
    id: 'entertainment_bar',
    group: 4,
    category: '위락시설',
    label: '유흥주점·단란주점(위락 분류 시)',
    parkingStd: 80,
    sewageRate: 60,
    allowedZones: ['일반상업지역', '근린상업지역', '중심상업지역'],
    isMultiUse: true,
    multiUseThreshold: 0,
    basementMultiUseThreshold: 0,
    disabilityMinArea: 300,
    highLoad: false,
  },
];

// 건축물대장 텍스트(주용도/기타용도)를 확장 세부 용도 코드로 자동 매핑
export function matchUseCategoryFromLedger(mainPurps = '', etcPurps = '', area = 0) {
  const combined = `${mainPurps} ${etcPurps}`;
  if (combined.includes('노래연습장')) return 'karaoke';
  if (combined.includes('단란주점')) return 'danran_pub';
  if (combined.includes('유흥주점') || combined.includes('위락시설')) return 'entertainment_bar';
  if (combined.includes('일반음식점')) return 'restaurant';
  if (combined.includes('휴게음식점') || combined.includes('제과점') || combined.includes('카페'))
    return 'cafe';
  if (combined.includes('미용원') || combined.includes('이발소') || combined.includes('이용원'))
    return 'beauty_salon';
  if (combined.includes('세탁소')) return 'laundry';
  if (combined.includes('아동센터') || combined.includes('산후조리원')) return 'child_welfare_1종';
  if (combined.includes('당구장') || combined.includes('탁구장')) return 'billiards_indoor';
  if (combined.includes('종교집회장') || combined.includes('교회') || combined.includes('사찰'))
    return 'religious_small';
  if (combined.includes('병원') || combined.includes('요양병원') || combined.includes('의료시설'))
    return 'hospital';
  if (combined.includes('의원') || combined.includes('치과') || combined.includes('한의원'))
    return 'clinic';
  if (combined.includes('학원') || combined.includes('교습소') || combined.includes('교육연구')) {
    return area >= 500 ? 'academy_large' : 'academy_small';
  }
  if (combined.includes('골프') || combined.includes('운동시설')) {
    return area >= 500 ? 'screen_golf' : 'gym_small';
  }
  if (combined.includes('체력단련') || combined.includes('헬스') || combined.includes('필라테스')) {
    return area >= 500 ? 'screen_golf' : 'gym_small';
  }
  if (combined.includes('고시원') || combined.includes('다중생활')) return 'goshiwon';
  if (combined.includes('숙박시설') || combined.includes('호텔')) return 'lodging_hotel';
  if (combined.includes('오피스텔')) return 'officetel';
  if (combined.includes('창고')) return 'warehouse';
  if (combined.includes('업무시설') || combined.includes('사무소') || combined.includes('오피스')) {
    if (area > 0 && area < 30) return 'office_1종';
    if (area >= 30 && area < 500) return 'office_2종';
    return 'office';
  }
  return 'retail_small';
}

// 용도지역의 1차 대조와 필지·층·용도별 지구단위계획 검증을 분리한다.
const KNOWN_ZONES = new Set([
  ...USE_CATEGORIES.flatMap((use) => use.allowedZones),
  '전용공업지역', '보전녹지지역', '생산녹지지역', '자연녹지지역',
  '보전관리지역', '생산관리지역', '계획관리지역', '농림지역', '자연환경보전지역',
]);
const normalizeZone = (zone) => typeof zone === 'string' ? zone.replace(/\s+/g, '') : '';

function reviewLandUse({ zoning, tgtUse, floor, effectiveArea, parcelId, districtPlan, planDesignation }) {
  const zone = normalizeZone(zoning);
  const knownZone = KNOWN_ZONES.has(zone);
  const broadAllowed = knownZone && tgtUse.allowedZones.includes(zone);
  // 확인된 실제 지침의 검토 범위만 사용한다. 현재 UI/API는 이 자료를 제공하지 않으므로
  // 일반 주소 조회 및 예시 데이터에서 이 조건을 충족하거나 자동으로 통과하지 않는다.
  const evidenceValid = districtPlan?.verified === true &&
    typeof districtPlan.source === 'string' && districtPlan.source.trim() !== '' &&
    typeof parcelId === 'string' && parcelId !== '' && districtPlan.parcelId === parcelId &&
    floor?.id != null && districtPlan.floorId === floor.id &&
    districtPlan.targetUseId === tgtUse.id && districtPlan.effectiveArea === effectiveArea;
  const isGroundFloor = floor?.flrGbCd !== '10' && Number(floor?.flrNo) === 1;
  const floorUncertain = floor?.flrNo == null || !Number.isInteger(Number(floor.flrNo)) || Number(floor.flrNo) < 1;
  const firstFloorRequired = isGroundFloor || floorUncertain;
  const firstFloorBlocked = evidenceValid && firstFloorRequired &&
    districtPlan.firstFloorStatus === 'prohibited';
  const planBlocked = evidenceValid &&
    (districtPlan.status === 'prohibited' || firstFloorBlocked);
  const designationValid = typeof parcelId === 'string' && parcelId !== '' &&
    planDesignation?.parcelId === parcelId && planDesignation.reason === 'complete' &&
    typeof planDesignation.source === 'string' && planDesignation.source.trim() !== '';
  const designation = designationValid ? planDesignation.status : 'unknown';
  const outside = designation === 'not_designated' ||
    (evidenceValid && districtPlan.status === 'not_applicable' && designation !== 'designated');
  const detailChecked = evidenceValid && districtPlan.status === 'permitted' &&
    (!firstFloorRequired || districtPlan.firstFloorStatus === 'permitted');
  const planChecked = outside || detailChecked;
  const planPendingReason = designation === 'designated'
    ? '지구단위계획 확인 필요'
    : '지구단위계획구역 지정 여부 미확인';
  const action = outside
    ? '현행 법령·조례 및 기타 토지이용 제한을 추가 대조하세요. 지구단위계획은 미지정으로 세부 검토가 필요하지 않습니다.'
    : designation === 'designated' || detailChecked || planBlocked
      ? '최신 지구단위계획 결정도·결정조서에서 필지, 구역·가구번호, 불허용도와 1층 가로활성화·권장용도 조건을 대조하세요.'
      : '토지이음에서 해당 필지의 지역·지구 지정 현황을 먼저 확인하세요.';
  const planNote = outside ? '지구단위계획구역 미지정 (세부 검토 불필요)' :
    detailChecked ? '지구단위계획 대조 완료' : planPendingReason;

  if (planBlocked) {
    return {
      status: 'fail', badge: '지구단위계획 제한',
      summary: firstFloorBlocked ? '해당 층의 1층 용도 조건에 제한이 확인되었습니다.' : '대상 필지 지구단위계획에서 해당 용도의 제한이 확인되었습니다.',
      detail: `검토 근거: ${districtPlan.source}`, action,
      pending: false,
    };
  }
  if (!knownZone) {
    return {
      status: 'caution', badge: '용도지역 확인 필요',
      summary: '용도지역 미확인 또는 단일 지역 특정 불가: 입점 여부를 판정할 수 없습니다.',
      detail: `토지이용계획 자료에서 용도지역을 확인하세요. ${planNote}.`,
      action, pending: true, pendingReason: '용도지역 확인 필요',
    };
  }
  if (!broadAllowed) {
    return {
      status: 'fail', badge: '용도지역 제한 검토',
      summary: `토지 용도지역: [${zoning}] ➔ ${tgtUse.label} 1차 허용 목록 불일치`,
      detail: `현행 법령·조례의 예외를 추가 대조해야 합니다. ${planNote}.`,
      action, pending: !planChecked, pendingReason: planPendingReason,
    };
  }
  if (!planChecked) {
    return {
      status: 'caution', badge: planPendingReason,
      summary: `토지 용도지역: [${zoning}] ➔ ${tgtUse.label} 1차 허용 목록 일치 (입점 미확정)`,
      detail: designation === 'designated'
        ? '해당 필지는 지구단위계획구역으로 조회되었습니다. 결정조서의 불허용도와 1층 조건을 확인하기 전에는 판정을 보류합니다.'
        : '해당 필지의 지정 여부를 확인할 수 없습니다. 구역 지정 또는 미지정으로 단정하지 않습니다.',
      action, pending: true, pendingReason: planPendingReason,
    };
  }
  return {
    status: 'pass', badge: outside ? '지구단위계획 검토 불필요' : '용도지역·계획 대조 완료',
    summary: `용도지역 1차 허용 목록 일치 (${tgtUse.label}) · ${planNote}`,
    detail: `검토 근거: ${outside && designation === 'not_designated' ? planDesignation.source : districtPlan.source}. 다른 법령·조례와 나머지 검토 항목은 별도로 확인해야 합니다.`, action,
    pending: false,
  };
}

export function run14PointReview({
  building,
  floor,
  zoning,
  parcelId,
  districtPlan,
  planDesignation,
  currentUseId,
  targetUseId,
  targetArea,
  options,
}) {
  const curUse = USE_CATEGORIES.find((u) => u.id === currentUseId) || USE_CATEGORIES[0];
  let tgtUse = USE_CATEGORIES.find((u) => u.id === targetUseId) || USE_CATEGORIES[7];

  if (options.hasInpatient && tgtUse.id === 'clinic') {
    tgtUse = USE_CATEGORIES.find((u) => u.id === 'hospital') || tgtUse;
  }

  const effectiveArea = Number(targetArea || 0) + Number(options.combinedArea || 0);
  const floorNum = floor?.flrNo || 1;
  const isBasement = floor?.flrGbCd === '10';

  // 1. 인허가 유형 판별
  let permitType = '용도변경 허가 대상';
  let permitStatus = 'caution';
  let permitDesc = `상위 시설군(${FACILITY_GROUPS[curUse.group].name} ➔ ${FACILITY_GROUPS[tgtUse.group].name})으로 이동하므로 건축사 설계도서를 첨부하여 관할 지자체 허가를 받아야 합니다.`;

  if (curUse.id === tgtUse.id) {
    permitType = '동일 세부용도 (별도 인허가 불필요)';
    permitStatus = 'pass';
    permitDesc =
      '건축물대장상 세부 용도가 동일하여 용도변경 절차 없이 영업신고·사업자등록이 가능합니다.';
  } else if (tgtUse.group < curUse.group) {
    permitType = '용도변경 허가 대상';
    permitStatus = 'caution';
  } else if (tgtUse.group > curUse.group) {
    permitType = '용도변경 신고 대상';
    permitStatus = 'pass';
    permitDesc = `하위 시설군(${FACILITY_GROUPS[curUse.group].name} ➔ ${FACILITY_GROUPS[tgtUse.group].name})으로 이동하므로 용도변경 신고 절차가 적용됩니다.`;
  } else {
    permitType = '건축물대장 기재사항 변경 신청';
    permitStatus = 'pass';
    permitDesc = `동일 시설군(${FACILITY_GROUPS[tgtUse.group].name}) 내 세부 용도 변경으로 기재사항 변경 신청 대상입니다.`;
  }

  // 2. 용도지역 행위제한 체크
  const landUseReview = reviewLandUse({ zoning, tgtUse, floor, effectiveArea, parcelId, districtPlan, planDesignation });

  // 3. 주차대수 증설 계산
  const beforeParking = Number(targetArea || 0) / curUse.parkingStd;
  const afterParking = Number(targetArea || 0) / tgtUse.parkingStd;
  const deltaParkingRaw = afterParking - beforeParking;
  const additionalParking = deltaParkingRaw >= 0.5 ? Math.ceil(deltaParkingRaw - 0.001) : 0;

  let parkingStatus = 'pass';
  if (additionalParking >= 2) parkingStatus = 'fail';
  else if (additionalParking === 1) parkingStatus = 'caution';

  // 4. 오수발생량 및 정화조/하수도원인자부담금 산정
  const beforeSewage = Math.round(Number(targetArea || 0) * curUse.sewageRate);
  const afterSewage = Math.round(Number(targetArea || 0) * tgtUse.sewageRate);
  const deltaSewage = afterSewage - beforeSewage;

  let sewageStatus = 'pass';
  if (deltaSewage > 2000 && options.septicType === 'septic') sewageStatus = 'fail';
  else if (deltaSewage > 500) sewageStatus = 'caution';

  // 5. 다중이용업소 소방완비증명서 대상 판별
  const thresholdForFloor = isBasement
    ? (tgtUse.basementMultiUseThreshold ?? tgtUse.multiUseThreshold ?? 0)
    : (tgtUse.multiUseThreshold ?? 0);
  const isMultiUseTarget = tgtUse.isMultiUse && effectiveArea >= thresholdForFloor;

  // 6. 장애인편의시설 대상 여부
  const isDisabilityTarget =
    ['hospital', 'academy_large', 'goshiwon', 'lodging_hotel', 'clinic', 'child_welfare_1종'].includes(
      tgtUse.id
    ) || effectiveArea >= (tgtUse.disabilityMinArea ?? 300);

  // 7. 피난 및 직통계단 2개소 기준 (건축법 시행령 제34조)
  const needsTwoStairs =
    (!isBasement && floorNum >= 3 && effectiveArea >= 200) ||
    (isBasement && effectiveArea >= 200);

  // 8. 구조안전 검토 대상 여부
  const needsStructuralCheck =
    tgtUse.highLoad || options.hasScreenGolf || (!curUse.highLoad && effectiveArea >= 500);

  const items = [
    {
      no: 1,
      title: '검토 대상 기본 현황 및 면적 산정',
      status: 'pass',
      badge: '확인완료',
      summary: `${building.dongNm} ${floor?.floorName || ''} / 전용 ${targetArea}㎡ (합산 ${effectiveArea}㎡)`,
      detail: `건축물대장 주구조(${building.strct}), 사용승인일(${building.useAprDay || '미기재'}), 총 주차대수(${building.totalParking}대) 기준으로 검토가 수행되었습니다.`,
      action: '실제 임차 계약면적과 건축물대장상 전유부 면적이 일치하는지 도면 대조가 필요합니다.',
    },
    {
      no: 2,
      title: '행정 인허가 유형 판별 (허가 / 신고 / 기재변경)',
      status: permitStatus,
      badge: permitType.split(' ')[0],
      summary: `${permitType} (${curUse.category} ➔ ${tgtUse.category})`,
      detail: permitDesc,
      action:
        Number(targetArea) >= 100 && permitStatus !== 'pass'
          ? '바닥면적 100㎡ 이상 사용승인 신청 시 건축사 업무대행(현장조사·검사)이 필수입니다.'
          : '표시변경 도면 작성 후 세움터(온라인 건축행정시스템) 접수가 필요합니다.',
    },
    {
      no: 3,
      title: '위반건축물 등재 여부 확인',
      status: building.isViolation ? 'fail' : 'pass',
      badge: building.isViolation ? '제한(위반)' : '정상',
      summary: building.isViolation
        ? '건축물대장상 위반건축물 표기가 확인됩니다.'
        : '건축물대장 표제부상 위반건축물 표기가 없습니다.',
      detail: building.isViolation
        ? '건축법 제79조에 따라 위반건축물로 등재된 건물은 불법 증축·무단 용도변경 사항을 원상복구(시정)하기 전까지 용도변경 인허가가 반려됩니다.'
        : '공부상 위반 내역은 없으나, 베란다 확장·옥탑 무허가 건축물 등 현장 현황과 대장 도면이 다른 경우 인허가 보완이 나올 수 있습니다.',
      action: building.isViolation
        ? '관할 구청 건축과에서 위반 내역서를 발급받아 원상복구 가능 여부를 최우선 확인하세요.'
        : '현장 방문 시 무단 증축된 테라스·가설건축물 유무를 육안 점검하세요.',
    },
    {
      no: 4,
      title: '용도지역·지구 행위제한 (국토계획법)',
      status: landUseReview.status,
      badge: landUseReview.badge,
      summary: landUseReview.summary,
      detail: landUseReview.detail,
      action: landUseReview.action,
    },
    {
      no: 5,
      title: '동일 건축물 내 방화장해·복합용도 제한',
      status: ['goshiwon', 'lodging_hotel', 'warehouse', 'entertainment_bar', 'danran_pub'].includes(
        tgtUse.id
      )
        ? 'caution'
        : 'pass',
      badge: [
        'goshiwon',
        'lodging_hotel',
        'warehouse',
        'entertainment_bar',
        'danran_pub',
      ].includes(tgtUse.id)
        ? '중점확인'
        : '통과',
      summary: '동일 건물 내 상충 용도(위험물·위락·숙박·교육·의료시설 등) 복합 입지 검토',
      detail:
        '건축법 시행령 제47조에 따라 동일 건축물 안에 의료시설·노유자시설·다중생활시설과 위락시설·위험물저장시설 등은 함께 설치할 수 없거나 방화구획을 엄격히 분리해야 합니다.',
      action: '건물 내 다른 층에 입점한 업종(노래연습장, 단란·유흥주점, 위험물 취급소 등) 현황을 확인하세요.',
    },
    {
      no: 6,
      title: '부설주차장 추가 설치 의무 검토',
      status: parkingStatus,
      badge: additionalParking > 0 ? `+${additionalParking}대 필요` : '증설없음',
      summary: `산정 결과: 추가 필요 주차대수 ${additionalParking}대 (변경 전 ${beforeParking.toFixed(2)}대 ➔ 변경 후 ${afterParking.toFixed(2)}대)`,
      detail:
        additionalParking > 0
          ? `지자체 주차장 설치조례 기준 용도변경으로 인해 부설주차장 ${additionalParking}대를 추가로 확보해야 합니다. 대지 내 추가 주차구획 확보가 불가능할 경우 용도변경이 제한될 수 있습니다.`
          : '변경 전·후 주차장 설치기준 산정 대수 차이가 0.5대 미만이므로 추가 주차대수 확보 없이 용도변경이 가능합니다.',
      action:
        additionalParking > 0
          ? '대지 내 여유 공간 주차선 추가 구획, 기계식 주차장, 또는 인근 부설주차장 확보 가능 여부를 검토하세요.'
          : '관할 지자체별 주차장 조례(자치구별 특례) 최종 수치만 확인하면 됩니다.',
    },
    {
      no: 7,
      title: '장애인·노인·임산부 편의시설 설치 대상',
      status: isDisabilityTarget ? 'caution' : 'pass',
      badge: isDisabilityTarget ? '설치대상' : '비대상',
      summary: isDisabilityTarget
        ? `${tgtUse.label} (합산 ${effectiveArea}㎡) 편의시설 의무 설치 대상 해당`
        : '소규모 면적 기준으로 법정 의무 설치 대상에서 제외될 가능성이 높습니다.',
      detail: isDisabilityTarget
        ? '장애인등편의법 시행령 별표 1 기준에 따라 주출입구 접근로(경사로), 출입문 유효폭(0.9m 이상), 장애인용 화장실, 점자블록 등의 설치 및 지자체 협의가 필요합니다.'
        : '단, 동일 건물 내 동일 용도 면적 합계가 법정 기준 면적을 초과하는 경우 편의시설 설치 의무가 발생할 수 있습니다.',
      action: isDisabilityTarget
        ? '1층 주출입구 단차 해소(경사로 설치 공간) 및 층 내 장애인 화장실 설치 공간 확보 여부를 점검하세요.'
        : '동일 건물 내 기존 입점한 같은 용도 면적 합산 여부를 확인하세요.',
    },
    {
      no: 8,
      title: '소방시설 설치 및 스프링클러·탐지설비 기준',
      status: isMultiUseTarget || isBasement ? 'caution' : 'pass',
      badge: isMultiUseTarget || isBasement ? '소방협의' : '기본설비',
      summary: isBasement
        ? '지하층 입점으로 인한 제연설비·피난유도등 및 스프링클러 강화 기준 적용'
        : '건축물 규모 및 층수에 따른 소방시설(자동화재탐지설비, 옥내소화전 등) 연동 검토',
      detail:
        '용도변경 시 소방시설 설치 및 관리에 관한 법률에 따라 바뀐 용도 기준으로 소방시설을 소급 적용받습니다. 특히 지하층이거나 일정 면적 이상인 경우 간이스프링클러·비상방송설비 추가가 요구됩니다.',
      action: '소방설비 전문업체를 통해 기존 건물 수신기 용량 및 스프링클러 헤드 증설 가능 여부를 점검하세요.',
    },
    {
      no: 9,
      title: '내부마감재료 불연·준불연 및 방염 기준',
      status: isMultiUseTarget || floorNum >= 3 ? 'caution' : 'pass',
      badge: '자재기준',
      summary: '벽체·천장 내부마감재 불연/준불연 자재 적용 및 방염성능기준 충족 여부',
      detail:
        '건축법 제52조 및 소방시설법에 따라 다중이용업소, 노래연습장, 고시원, 학원, 의원, 지하층 및 3층 이상 건축물의 거실·복도는 불연재료 또는 준불연재료를 사용해야 하며, 흡음재·방음재·커튼·카펫 등은 방염처리 대상입니다.',
      action: '인테리어 공사 시 자재 납품확인서(불연·준불연 성적서) 및 방염필증을 반드시 수령해 보관하세요.',
    },
    {
      no: 10,
      title: '피난 및 직통계단 2개소·복도 너비 기준',
      status: needsTwoStairs ? 'fail' : 'pass',
      badge: needsTwoStairs ? '계단2개소' : '기준충족',
      summary: needsTwoStairs
        ? `${floor?.floorName || ''} 바닥면적 ${effectiveArea}㎡ 이상으로 직통계단 2개소 이상 확보 필수`
        : '단일 직통계단 구조에서도 피난거리 기준 충족 가능 범위입니다.',
      detail: needsTwoStairs
        ? '건축법 시행령 제34조 제2항에 따라 3층 이상 층(또는 지하층)에서 해당 용도 거실 바닥면적 합계가 200㎡(지상 3층 이상 일반 용도 400㎡) 이상인 경우 직통계단을 2개소 이상 설치해야 합니다.'
        : '거실 각 부분으로부터 직통계단까지의 보행거리 및 복도 유효너비 기준 충족 여부를 평면도상 확인이 필요합니다.',
      action: needsTwoStairs
        ? '건물에 직통계단이 1개소뿐이라면 임대 면적을 기준 면적 미만으로 축소하거나 층별 입점을 재검토해야 합니다.'
        : '복도 유효너비 확보가 가능하도록 실 구획을 계획하세요.',
    },
    {
      no: 11,
      title: '방화구획, 방화유리창 및 배연설비 기준',
      status: floorNum >= 3 || options.hasKitchen ? 'caution' : 'pass',
      badge: '방화/배연',
      summary: '층간 방화구획(방화문·방화댐퍼), 인접대지 1.5m 이내 방화유리창, 배연창 검토',
      detail:
        '3층 이상 건축물의 창호가 인접대지경계선으로부터 1.5m 이내에 있는 경우 방화유리창 설치 의무가 적용될 수 있으며, 의료·교육·숙박시설 등은 거실 배연설비(배연창) 확보가 필수입니다.',
      action: '외벽 창호 교체 여부와 배연창 유효면적 확보 여부를 도면으로 확인하세요.',
    },
    {
      no: 12,
      title: '구조안전 및 내진성능 확인서 제출 대상',
      status: needsStructuralCheck ? 'caution' : 'pass',
      badge: needsStructuralCheck ? '구조검토' : '일반하중',
      summary: needsStructuralCheck
        ? '적재하중 증가 용도(운동·의료·창고·대규모 면적)로 건축구조기술사 구조검토 필요'
        : '기존 용도 대비 설계 적재하중 변동이 크지 않은 일반 용도입니다.',
      detail: needsStructuralCheck
        ? '스크린골프장, 헬스장, 병원, 창고 등 바닥 적재하중이 증가하는 용도로 변경하거나 바닥면적 500㎡ 이상 용도변경 시 건축구조기술사의 구조안전확인서 제출이 요구됩니다.'
        : '단, 노후 건축물이나 내력벽·기둥 변경이 수반되는 공사는 구조안전 확인이 요구될 수 있습니다.',
      action: needsStructuralCheck
        ? '건축구조기술사 협력을 통해 바닥 슬래브 허용 하중 검토 비용 및 기간을 일정에 반영하세요.'
        : '기둥·내력벽 철거가 없는 범위 내에서 인테리어를 진행하세요.',
    },
    {
      no: 13,
      title: '하수도원인자부담금 및 정화조 용량 증설',
      status: sewageStatus,
      badge: deltaSewage > 0 ? `+${deltaSewage.toLocaleString()}L/일` : '증가없음',
      summary: `일일 오수발생량: 변경 전 ${beforeSewage.toLocaleString()}L ➔ 변경 후 ${afterSewage.toLocaleString()}L (증가분 ${Math.max(0, deltaSewage).toLocaleString()}L/일)`,
      detail:
        deltaSewage > 0
          ? `오수발생량 증가분(${deltaSewage.toLocaleString()}L/일)에 대해 지자체 조례에 따른 '하수도원인자부담금'이 부과될 수 있으며, 단독정화조 건물인 경우 정화조 용량 증설이 필요합니다.`
          : '기존 용도 대비 오수발생량 증가분이 없어 추가 정화조 증설이나 원인자부담금이 발생하지 않습니다.',
      action:
        deltaSewage > 500
          ? '관할 구청 치수과/하수과에 기존 건물 오수량 승계 내역을 조회하여 정확한 부담금을 산출하세요.'
          : '공공하수도 직결 여부를 건축물대장 오수정화시설 표기란에서 재확인하세요.',
    },
    {
      no: 14,
      title: '다중이용업소 안전시설등 완비증명서 대상',
      status: isMultiUseTarget ? 'caution' : 'pass',
      badge: isMultiUseTarget ? '완비증명필수' : '비대상',
      summary: isMultiUseTarget
        ? '소방서 사전 완비증명서 발급 후 영업신고·허가 가능 업종입니다.'
        : '다중이용업소 안전관리에 관한 특별법상 비대상 규모입니다.',
      detail: isMultiUseTarget
        ? '노래연습장, 고시원·다중생활시설, 단란·유흥주점, 일정 면적 이상 음식점·학원·산후조리원 등은 인테리어 착공 전 관할 소방서 사전신고 및 완공 후 완비증명서 발급이 필수입니다.'
        : '비상구, 소화기, 단독경보형감지기 등 일반 영업장 기본 소방기준만 준수하면 됩니다.',
      action: isMultiUseTarget
        ? '인테리어 착공 전 관할 소방서 예방과에 다중이용업소 안전시설 설치신고서를 먼저 접수하세요.'
        : '영업신고 시 보건소·구청 요구 서류를 준비하세요.',
    },
  ];

  const counts = {
    pass: items.filter((i) => i.status === 'pass').length,
    caution: items.filter((i) => i.status === 'caution').length,
    fail: items.filter((i) => i.status === 'fail').length,
  };

  let overallStatus = 'pass';
  let overallTitle = '용도변경 진행 양호 (사전검토 통과)';
  if (counts.fail > 0) {
    overallStatus = 'fail';
    overallTitle = `주요 제한사항 발견 (${counts.fail}건 우선 확인 필요)${landUseReview.pending ? ' · 입점 판정 보류' : ''}`;
  } else if (landUseReview.pending) {
    overallStatus = 'caution';
    overallTitle = `입점 판정 보류 (${landUseReview.pendingReason})`;
  } else if (counts.caution > 0) {
    overallStatus = 'caution';
    overallTitle = `조건부 용도변경 가능 (${counts.caution}건 중점 확인 필요)`;
  }

  return {
    permitType,
    additionalParking,
    afterSewage,
    deltaSewage,
    needsTwoStairs,
    counts,
    overallStatus,
    overallTitle,
    items,
  };
}