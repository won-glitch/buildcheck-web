import test from 'node:test';
import assert from 'node:assert/strict';
import { run14PointReview } from '../src/utils/reviewEngine.js';

const fixture = {
  building: { dongNm: '테스트동', strct: '철근콘크리트구조', isViolation: false, totalParking: 10, useAprDay: '20160101', floors: [] },
  floor: { id: 'floor-1', floorName: '1층', flrGbCd: '20', flrNo: 1 },
  zoning: '일반상업지역',
  parcelId: 'synthetic-parcel',
  currentUseId: 'retail_small', targetUseId: 'gym_small', targetArea: 252.86,
  options: { combinedArea: 0, septicType: 'public', hasInpatient: false, hasScreenGolf: false, hasKitchen: false },
};
const getZone = (args = {}) => {
  const review = run14PointReview({ ...fixture, ...args });
  return { item: review.items.find(({ no }) => no === 4), review };
};
const evidence = {
  verified: true, source: '합성 테스트 지구단위계획 결정조서', parcelId: fixture.parcelId,
  floorId: fixture.floor.id, targetUseId: fixture.targetUseId, effectiveArea: fixture.targetArea,
  status: 'permitted', firstFloorStatus: 'permitted',
};

for (const zoning of [null, undefined, '', ' ', '미확인', '주거지역', '일반상업지역/제2종일반주거지역']) {
  test(`미확인/모호 용도지역(${JSON.stringify(zoning)})은 통과하지 않음`, () => {
    const { item, review } = getZone({ zoning });
    assert.equal(item.status, 'caution');
    assert.equal(item.badge, '용도지역 확인 필요');
    assert.notEqual(review.overallStatus, 'pass');
    assert.match(review.overallTitle, /판정 보류/);
    assert.equal(review.items.length, 14);
  });
}

test('1차 허용 목록 일치만으로 입점 가능 판정 금지', () => {
  const { item, review } = getZone();
  assert.equal(item.status, 'caution');
  assert.equal(item.badge, '지구단위계획 확인 필요');
  assert.match(item.summary, /미확정/);
  assert.match(review.overallTitle, /판정 보류/);
  assert.doesNotMatch(review.overallTitle, /조건부 용도변경 가능/);
});

test('기존 용도지역 제한 신호 유지', () => {
  const { item, review } = getZone({ zoning: '제1종전용주거지역' });
  assert.equal(item.status, 'fail');
  assert.equal(review.overallStatus, 'fail');
});

test('검토 범위가 일치하는 지구단위계획 불허는 일반상업지역에서도 제한', () => {
  const { item, review } = getZone({ districtPlan: { ...evidence, status: 'prohibited' } });
  assert.equal(item.status, 'fail');
  assert.equal(item.badge, '지구단위계획 제한');
  assert.equal(review.overallStatus, 'fail');
});

test('1층 개별 조건을 미확인하면 지구단위계획 통과 금지', () => {
  const { item } = getZone({ districtPlan: { ...evidence, firstFloorStatus: 'unknown' } });
  assert.equal(item.status, 'caution');
});

test('1층 개별 조건에서 불허 확인 시 제한 표시', () => {
  const { item, review } = getZone({ districtPlan: { ...evidence, firstFloorStatus: 'prohibited' } });
  assert.equal(item.status, 'fail');
  assert.equal(review.overallStatus, 'fail');
  assert.match(item.summary, /1층/);
});

test('동일 필지·층·용도·면적 및 1층 확인 자료를 모두 갖춘 경우만 대조 완료', () => {
  assert.equal(getZone({ districtPlan: evidence }).item.status, 'pass');
  for (const mismatch of [
    { verified: false }, { source: ' ' }, { parcelId: 'other' }, { floorId: 'other-floor' },
    { targetUseId: 'cafe' }, { effectiveArea: 100 },
  ]) {
    assert.equal(getZone({ districtPlan: { ...evidence, ...mismatch } }).item.status, 'caution');
  }
});

test('지구단위계획 비대상이 검증된 경우만 1층 별도 지침 없이 대조 완료', () => {
  assert.equal(getZone({ districtPlan: { ...evidence, status: 'not_applicable', firstFloorStatus: undefined } }).item.status, 'pass');
  assert.equal(getZone({ districtPlan: { ...evidence, verified: false, status: 'not_applicable' } }).item.status, 'caution');
});
