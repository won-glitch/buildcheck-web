// Vite 미리보기 서버의 실제 화면 경로를 테스트한다. 외부 요청은 모두 모의 처리한다.
// 사용: PLAYWRIGHT_PATH=/.../playwright CHROMIUM_PATH=/usr/bin/chromium node scripts/browser-smoke.cjs
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    let mode = '500', payload, buildingMode = 'unknown';
    let consultRequests = 0;
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== new URL(base).origin) return route.abort();
      if (url.pathname === '/api/consult') {
        consultRequests++;
        payload = route.request().postDataJSON();
        if (mode === 'network') return route.abort();
        if (mode === 'malformed') return route.fulfill({ status: 200, contentType: 'text/html', body: '<html>invalid</html>' });
        if (mode === 'false') return route.fulfill({ status: 200, json: { success: false } });
        return route.fulfill({ status: mode === '500' ? 500 : 200, json: { success: true } });
      }
      if (url.pathname === '/api/building') {
        if (buildingMode === 'error') return route.fulfill({ status: 500, json: { error: '모의 조회 오류' } });
        const pnu = url.searchParams.get('sigunguCd') + url.searchParams.get('bjdongCd') + '1' +
          url.searchParams.get('bun').padStart(4,'0') + url.searchParams.get('ji').padStart(4,'0');
        const status = (buildingMode === 'outside' || buildingMode === 'mismatch') ? 'not_designated' : buildingMode === 'inside' ? 'designated' : 'unknown';
        return route.fulfill({ status: 200, json: {
          success: true, pnu, zoning: buildingMode === 'unknown' ? null : '일반상업지역',
          planDesignation: {
            parcelId: buildingMode === 'mismatch' ? 'other' : pnu, status,
            reason: status === 'unknown' ? 'provider_request_failed' : 'complete',
            source: '브이월드 토지이용계획정보', names: status === 'designated' ? ['지구단위계획구역'] : [],
          }, buildings: [{
            id: 'test-building', dongNm: '모의 건물', totArea: 200, strct: '철근콘크리트구조', totalParking: 5, isViolation: false, grndFlrCnt: 2, ugrndFlrCnt: 0,
            floors: [{id:'floor-test', floorName:'1층', flrGbCd:'20', flrNo:1, area:200, mainPurps:'제1종근린생활시설', etcPurps:'소매점'}],
          }], rateLimit: {used: 1},
        } });
      }
      return route.continue();
    });
    await page.addInitScript(() => {
      let searchCount = 0;
      window.daum = { Postcode: function ({ oncomplete }) { this.open = () => oncomplete({
        jibunAddress: ['모의 주소 123-4', '다른 주소 567-8', '미지정 주소 432-1', '지정 주소 543-2', '미확인 주소 321-9'][searchCount++] || '기타 주소 111-0', bcode: '1111000000',
      }); } };
    });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.getByText('지구단위계획구역 지정 여부 미확인', { exact: true }).waitFor();
    await page.getByRole('heading', {name:/입점 판정 보류/}).waitFor();
    assert.equal(await page.getByText('입점가능', {exact:true}).count(), 0);
    console.log('PASS: 예시 화면에 계획 미확인 및 입점 판정 보류 표시');
    await page.getByRole('button', {name:'주소 검색', exact:true}).click();
    await page.getByText('용도지역 확인 필요', {exact:true}).waitFor();
    await page.getByText('미확인', {exact:true}).waitFor();
    assert.equal(await page.getByText('제2종일반주거지역', {exact:true}).count(), 0);
    console.log('PASS: 모의 주소 검색 결과의 용도지역 null을 미확인으로 표시');
    buildingMode = 'error';
    await page.getByRole('button', {name:'주소 검색', exact:true}).click();
    await page.getByText('모의 조회 오류', {exact:true}).waitFor();
    await page.getByText('용도지역 확인 필요', {exact:true}).waitFor();
    assert.equal(await page.getByText('다른 주소 567-8', {exact:true}).count(), 0);
    await page.getByText('모의 주소 123-4', {exact:true}).waitFor();
    console.log('PASS: 주소 조회 실패 시 이전에 확인한 결과 유지');
    buildingMode = 'outside';
    await page.getByRole('button', {name:'주소 검색', exact:true}).click();
    await page.getByText('지구단위계획 검토 불필요', {exact:true}).waitFor();
    assert.equal(await page.getByTestId('plan-designation').innerText(), '미지정 (검토 불필요)');
    assert.equal(await page.getByRole('heading', {name:/입점 판정 보류/}).count(), 0);
    assert.equal(await page.getByText('지구단위계획 확인 필요', {exact:true}).count(), 0);
    console.log('PASS: 미지정 필지의 상세 검토 보류 해제 및 검토 불필요 표시');
    buildingMode = 'inside';
    await page.getByRole('button', {name:'주소 검색', exact:true}).click();
    await page.getByText('지구단위계획 확인 필요', {exact:true}).waitFor();
    assert.equal(await page.getByTestId('plan-designation').innerText(), '지정 (상세 검토 필요)');
    await page.getByRole('heading', {name:/입점 판정 보류/}).waitFor();
    console.log('PASS: 지정 필지만 지구단위계획 상세 확인 필요와 판정 보류');
    buildingMode = 'mismatch';
    await page.getByRole('button', {name:'주소 검색', exact:true}).click();
    await page.getByText('지구단위계획구역 지정 여부 미확인', {exact:true}).waitFor();
    assert.equal(await page.getByTestId('plan-designation').innerText(), '지정 여부 미확인');
    assert.equal(await page.getByText('지구단위계획 확인 필요', {exact:true}).count(), 0);
    assert.match(await page.getByRole('link', {name:'토지이음 해당 필지 열람'}).getAttribute('href'), /pnu=1111000000103210009$/);
    console.log('PASS: 다른 필지의 자료를 배제하고 정확한 PNU의 토지이음 링크 표시');
    await page.getByRole('button', {name:'건축사 상세검토 신청', exact:true}).click();
    const name = page.getByPlaceholder('예: 홍길동 / OO인테리어');
    const phone = page.getByPlaceholder('010-0000-0000');
    const memo = page.locator('textarea');
    await name.fill('모의 신청'); await phone.fill('000-0000-0000'); await memo.fill('테스트 메시지');
    const submit = page.getByRole('button', {name:'검토 리포트와 함께 상담 신청하기'});
    for (mode of ['500','network','malformed','false']) {
      const previousRequests = consultRequests;
      await submit.click();
      await page.getByRole('alert').filter({hasText:'접수를 확인할 수 없습니다'}).waitFor();
      assert.equal(consultRequests, previousRequests + 1);
      assert.ok(await submit.isEnabled());
      assert.equal(await name.inputValue(), '모의 신청');
      assert.equal(await phone.inputValue(), '000-0000-0000');
      assert.equal(await memo.inputValue(), '테스트 메시지');
      assert.equal(await page.getByText('상담 신청이 접수되었습니다').count(), 0);
      console.log('PASS: ' + mode + ' 접수 실패 메시지 및 입력 유지');
    }
    mode = 'success';
    await submit.click();
    await page.getByText('상담 신청이 접수되었습니다').waitFor();
    assert.equal(payload.name, '모의 신청');
    assert.equal(payload.phone, '000-0000-0000');
    console.log('PASS: HTTP 200 + success:true의 경우만 접수 완료 화면 표시');
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
