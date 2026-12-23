import test from 'node:test';
import assert from 'node:assert/strict';
import { collectLandUseEvidence } from '../src/utils/landUseEvidence.js';

const pnu = '3011011500101690008';
const row = (name, extra = {}) => ({ pnu, prposAreaDstrcCodeNm: name, cnflcAt: '1', cnflcAtNm: '포함', ...extra });
const response = (rows, extras = {}) => ({
  landUses: { field: rows, totalCount: String(rows.length), pageNo: '1', numOfRows: '50', resultCode: null, resultMsg: null, ...extras },
});
const broad = row('제2종일반주거지역', { prposAreaDstrcCode: 'UQA122' });
const quota = row('가축사육제한구역');
const query = (value) => collectLandUseEvidence({ pnu, fetchPage: async () => value });
test('공식 토지이음 비지정 사례와 같은 완전한 지역·지구 목록 → 미지정', async () => {
  const result = await query(response([row('도시지역'), broad, quota]));
  assert.equal(result.planDesignation.status, 'not_designated');
  assert.equal(result.planDesignation.reason, 'complete');
  assert.equal(result.zoning, '제2종일반주거지역');
});
for (const name of ['지구단위계획구역', '제1종지구단위계획구역', '제2종 지구단위계획구역', '지구 단위 계획 구역(역세권)']) {
  test(`명칭 변형 ${name} 포함 → 지정`, async () => {
    const result = await query(response([broad, row(name)]));
    assert.equal(result.planDesignation.status, 'designated');
    assert.deepEqual(result.planDesignation.names, [name]);
  });
}
test('단일 object 행 응답도 정확한 PNU와 totalCount가 있으면 처리', async () => {
  assert.equal((await query(response([], { field: broad, totalCount: '1' }))).planDesignation.status, 'not_designated');
});
test('50건 초과 결과의 다음 페이지 내 지정 항목 찾기', async () => {
  const secondP = row('지구단위계획구역');
  const firstRows = [broad, ...Array.from({ length: 49 }, (_, i) => row(`기타 지정구역${i}`))];
  const calls = [];
  const result = await collectLandUseEvidence({ pnu, fetchPage: async (page,size) => {
    calls.push([page,size]);
    return response(page === 1 ? firstRows : [secondP], { totalCount: '51', pageNo: String(page), numOfRows: '50' });
  } });
  assert.deepEqual(calls, [[1,50],[2,50]]);
  assert.equal(result.planDesignation.status, 'designated');
});
test('다음 페이지 실패 시 첫 페이지에 일반 용도지역만 있어도 미지정 판정 금지', async () => {
  const firstRows = [broad, ...Array.from({ length: 49 }, (_, i) => row(`기타 지정구역${i}`))];
  const result = await collectLandUseEvidence({ pnu, fetchPage: async page => {
    if (page === 2) throw new Error('network');
    return response(firstRows, { totalCount: '51' });
  }});
  assert.equal(result.planDesignation.status, 'unknown');
  assert.equal(result.zoning, '제2종일반주거지역');
});
for (const [name, value, reason] of [
  ['빈 조회', response([]), 'incomplete_response'],
  ['목록 일부 누락', response([broad], { totalCount: '2' }), 'incomplete_response'],
  ['메타데이터 누락', { landUses: { field: [broad] } }, 'incomplete_response'],
  ['다른 PNU', response([row('제2종일반주거지역', { pnu: '3011011500101690009' })]), 'parcel_mismatch'],
  ['명칭 누락 (지목으로 대체 금지)', response([broad, row('', { lndcgrCodeNm: '대' })]), 'missing_designation_name'],
  ['서비스 오류 코드', response([broad], { resultCode: 'ERROR' }), 'provider_error'],
  ['인증 키 오류 응답', { response: { error: { code: 'INCORRECT_KEY' } } }, 'provider_authentication_failed'],
  ['용도지역 코드/이름 모순', response([row('일반상업지역', { prposAreaDstrcCode: 'UQA122' })]), 'ambiguous_designation'],
  ['서비스 오류 메시지', response([broad], { resultMsg: '인증 실패' }), 'provider_authentication_failed'],
  ['용도지역 행 없음', response([quota]), 'missing_zoning_record'],
  ['접합만 존재', response([broad, row('지구단위계획구역', { cnflcAtNm:'접합' })]), 'ambiguous_designation'],
  ['명확한 구역 명칭 아닌 계획 입안', response([broad,row('지구단위계획 수립예정지역')]), 'ambiguous_designation'],
  ['지정해제 문구', response([broad,row('지구단위계획구역 지정해제')]), 'ambiguous_designation'],
  ['특별계획구역 단독', response([broad,row('특별계획구역')]), 'ambiguous_designation'],
]) test(`${name}: 구역 지정 여부 미확인`, async () => {
  const result = await query(value);
  assert.equal(result.planDesignation.status, 'unknown');
  assert.equal(result.planDesignation.reason, reason);
});
