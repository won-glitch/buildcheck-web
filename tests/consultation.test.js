import test from 'node:test';
import assert from 'node:assert/strict';
import { submitConsultation } from '../src/utils/consultation.js';

const payload = Object.freeze({ name: '테스트', phone: '000-0000-0000', memo: '모의 접수' });
const reply = (body, status = 200) => () => Promise.resolve(new Response(body, { status }));
test('HTTP 500은 success:true라도 접수 완료 처리 금지', async () => {
  await assert.rejects(submitConsultation(payload, reply('{"success":true}', 500)));
});
test('네트워크 오류 발생 시 성공 처리 금지', async () => {
  await assert.rejects(submitConsultation(payload, async () => { throw new TypeError('network'); }));
});
for (const body of ['<html>error</html>', '{}', '{"success":false}', '{"success":"true"}', 'null']) {
  test(`잘못된 성공 응답 ${body} 거부`, async () => {
    await assert.rejects(submitConsultation(payload, reply(body)));
  });
}
test('HTTP 성공 및 success:true만 접수 완료, 요청 형식 보존', async () => {
  const result = await submitConsultation(payload, async (url, options) => {
    assert.equal(url, '/api/consult');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(options.body), payload);
    return new Response('{"success":true}', { status: 200 });
  });
  assert.deepEqual(result, { success: true });
});
