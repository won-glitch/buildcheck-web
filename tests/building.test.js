import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/building.js';

const json = (item) => new Response(JSON.stringify({ response: { body: { items: { item } } } }), { status: 200 });
const pnu = '1111000000100010000';
const zone = (...names) => new Response(JSON.stringify({ landUses: {
  field: names.map(prposAreaDstrcCodeNm => ({ pnu, prposAreaDstrcCodeNm, cnflcAtNm: '포함' })),
  totalCount: String(names.length), numOfRows: '50', pageNo: '1', resultCode: null, resultMsg: null,
} }), { status: 200 });
const cases = [
  ['토지 API 키 없음', null, null, false, 'unknown', 'missing_api_key'],
  ['토지 API 오류', () => { throw new Error('mock land outage'); }, null, true, 'unknown', 'provider_request_failed'],
  ['토지 API HTTP 500 JSON도 무효', () => new Response('{"landUses":{"field":[{"prposAreaDstrcCodeNm":"일반상업지역"}]}}', { status: 500 }), null, true, 'unknown', 'provider_http_error'],
  ['용도지역 행 없음', () => zone('지구단위계획구역'), null, true, 'designated', 'complete'],
  ['단일 용도지역', () => zone('일반상업지역', '지구단위계획구역'), '일반상업지역', true, 'designated', 'complete'],
  ['중복 동일 용도지역', () => zone('일반상업지역', '일반상업지역'), '일반상업지역', true, 'not_designated', 'complete'],
  ['복수 용도지역', () => zone('일반상업지역', '제2종일반주거지역'), null, true, 'not_designated', 'complete'],
];

for (const [i, [name, land, expected, key, planStatus, reason]] of cases.entries()) {
  test(name, async (t) => {
    const priorKey = process.env.DATA_GO_KR_API_KEY;
    const priorLand = process.env.VWORLD_API_KEY;
    t.after(() => {
      if (priorKey === undefined) delete process.env.DATA_GO_KR_API_KEY;
      else process.env.DATA_GO_KR_API_KEY = priorKey;
      if (priorLand === undefined) delete process.env.VWORLD_API_KEY;
      else process.env.VWORLD_API_KEY = priorLand;
    });
    process.env.DATA_GO_KR_API_KEY = 'test-key';
    if (key) process.env.VWORLD_API_KEY = 'test-land-key';
    else delete process.env.VWORLD_API_KEY;
    t.mock.method(globalThis, 'fetch', async (url) => {
      if (url.includes('api.vworld.kr')) {
        assert.ok(land, '금지된 모의 호출');
        return land();
      }
      assert.ok(url.includes('apis.data.go.kr'), '실제 외부 호출 금지');
      if (url.includes('getBrFlrOvlInfo')) return json([{ dongNm: '테스트동', flrGbCd: '20', flrNo: '1', area: '200' }]);
      if (url.includes('getBrTitleInfo')) return json([{ dongNm: '테스트동', bldNm: '테스트건물' }]);
      return json([]);
    });
    const req = { method: 'GET', headers: { 'x-forwarded-for': `192.0.2.${i+1}` }, query: { sigunguCd: '11110', bjdongCd: '00000', bun: '1', ji: '0' } };
    let status, body;
    const res = { setHeader() {}, status(code) { status = code; return this; }, json(value) { body = value; return this; } };
    await handler(req, res);
    assert.equal(status, 200);
    assert.equal(body.zoning, expected);
    assert.equal(body.buildings.length, 1);
    assert.equal(body.planDesignation.parcelId, pnu);
    assert.equal(body.planDesignation.status, planStatus);
    assert.equal(body.planDesignation.reason, reason);
  });
}
