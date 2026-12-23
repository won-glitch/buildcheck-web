// VWorld 국가중점데이터 토지이용계획정보 (국토교통부): https://www.data.go.kr/data/15123973/openapi.do
// PNU별 지정 현황이며 결정조서의 세부 허용/불허용도 자료는 아니다.
const SOURCE = '브이월드 토지이용계획정보';
const PAGE_SIZE = 50;
const MAX_PAGES = 20;
const trim = (v) => typeof v === 'string' ? v.trim() : '';
const compact = (v) => trim(v).replace(/\s+/g, '');
const naturalNumber = (v) => (
  (typeof v === 'string' && /^\d+$/.test(v)) || (typeof v === 'number' && Number.isSafeInteger(v))
) && Number(v) >= 0 ? Number(v) : null;

// 국토교통부 용도지역 코드: https://rt.molit.go.kr/pt/gis/ptUseRegn.do
const ZONE_BY_CODE = {
  UQA111: '제1종전용주거지역', UQA112: '제2종전용주거지역',
  UQA121: '제1종일반주거지역', UQA122: '제2종일반주거지역',
  UQA123: '제3종일반주거지역', UQA130: '준주거지역',
  UQA210: '중심상업지역', UQA220: '일반상업지역',
  UQA230: '근린상업지역', UQA240: '유통상업지역',
  UQA310: '전용공업지역', UQA320: '일반공업지역', UQA330: '준공업지역',
  UQA410: '보전녹지지역', UQA420: '생산녹지지역', UQA430: '자연녹지지역',
  UQB100: '계획관리지역', UQB200: '생산관리지역', UQB300: '보전관리지역',
  UQC001: '농림지역', UQD001: '자연환경보전지역',
};
const ZONE_NAMES = new Set(Object.values(ZONE_BY_CODE));
const nameOf = (row) => trim(row?.prposAreaDstrcCodeNm);
const normalizedName = (row) => compact(nameOf(row));
const adjacentOnly = (row) => compact(row?.cnflcAtNm) === '접합' || /\(접합\)$/.test(normalizedName(row));

function result(pnu, rows, status, reason, names = []) {
  const zoningList = [...new Set(rows.map(nameOf).filter(Boolean))];
  const zones = [...new Set(rows.filter((row) => !adjacentOnly(row)).map((row) => {
    const byCode = ZONE_BY_CODE[trim(row.prposAreaDstrcCode)];
    const label = normalizedName(row);
    if (byCode && ZONE_NAMES.has(label) && byCode !== label) return null;
    return byCode || (ZONE_NAMES.has(label) ? label : null);
  }).filter(Boolean))];
  return {
    zoning: zones.length === 1 ? zones[0] : null,
    zoningList,
    planDesignation: { parcelId: pnu, status, reason, names, source: SOURCE },
  };
}

function providerError(payload, data) {
  const info = [payload?.error, payload?.response?.error, data?.error, data?.resultCode, data?.resultMsg]
    .filter(v => v != null).map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' ');
  return /key|auth|domain|인증|도메인|서비스키|인증키/i.test(info) ? 'provider_authentication_failed' : 'provider_error';
}
function readPage(payload, expectedPage, pnu) {
  const data = payload?.landUses;
  if (payload?.error || payload?.response?.error || data?.error) return { error: providerError(payload, data) };
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { error: 'provider_response' };
  const code = data.resultCode;
  if (code != null && !['', '0', '00', '0000', 'OK', 'SUCCESS'].includes(String(code).trim().toUpperCase())) {
    return { error: providerError(payload, data) };
  }
  const message = trim(data.resultMsg);
  if (payload.error || data.error || payload.response?.error ||
    (message && !/^(정상($|[ .])|정상처리|성공|OK$|SUCCESS$)/i.test(message))) {
    return { error: providerError(payload, data) };
  }
  const total = naturalNumber(data.totalCount);
  const size = naturalNumber(data.numOfRows);
  const page = naturalNumber(data.pageNo);
  const raw = data.field;
  const rows = raw == null ? [] : Array.isArray(raw) ? raw : [raw];
  if (rows.some(row => !row || typeof row !== 'object' || String(row.pnu) !== pnu)) {
    return { error: 'parcel_mismatch' };
  }
  // 행의 실제 지정 명칭이 필요하다. 지목명(lndcgrCodeNm)은 대체 근거가 아니다.
  if (rows.some(row => !nameOf(row))) return { error: 'missing_designation_name', rows };
  if (rows.some(row => {
    const byCode = ZONE_BY_CODE[trim(row.prposAreaDstrcCode)], label = normalizedName(row);
    return byCode && ZONE_NAMES.has(label) && byCode !== label;
  })) return { error: 'ambiguous_designation', rows };
  if (total == null || total === 0 || !size || size > PAGE_SIZE || page !== expectedPage) {
    return { error: 'incomplete_response', rows };
  }
  const expectedRows = Math.min(size, total - (page - 1) * size);
  if (expectedRows <= 0 || rows.length !== expectedRows) return { error: 'incomplete_response', rows };
  return { total, size, rows };
}

// 성공 응답의 전체 지정 행을 동일 PNU로 검증한 후에만 '미지정' 판정.
// API 오류, 키 누락, 빈 목록, 다른 필지, 누락 명칭, 미완료 페이지는 별도의 unknown 상태다.
export async function collectLandUseEvidence({ pnu, fetchPage }) {
  const rows = [];
  if (!fetchPage) return result(pnu, rows, 'unknown', 'missing_api_key');
  try {
    const first = readPage(await fetchPage(1, PAGE_SIZE), 1, pnu);
    if (first.error) return result(pnu, first.rows || [], 'unknown', first.error);
    rows.push(...first.rows);
    const pages = Math.ceil(first.total / first.size);
    if (pages > MAX_PAGES) return result(pnu, rows, 'unknown', 'incomplete_response');
    const seenPages = new Set([JSON.stringify(first.rows)]);
    for (let page = 2; page <= pages; page++) {
      const next = readPage(await fetchPage(page, first.size), page, pnu);
      if (next.error || next.total !== first.total || next.size !== first.size ||
        seenPages.has(JSON.stringify(next.rows))) {
        return result(pnu, rows, 'unknown', next.error || 'incomplete_response');
      }
      seenPages.add(JSON.stringify(next.rows));
      rows.push(...next.rows);
    }
    if (rows.length !== first.total) return result(pnu, rows, 'unknown', 'incomplete_response');
    const matches = rows.filter(row => normalizedName(row).includes('지구단위계획구역'));
    const uncertainPlan = (row) => {
      const label = normalizedName(row);
      return adjacentOnly(row) || /예정|해제|미지정|비대상|인접/.test(label) ||
        (!['포함', '저촉'].includes(compact(row.cnflcAtNm)) && !['1', '2'].includes(String(row.cnflcAt)));
    };
    const uncertainMatches = rows.some(row => {
      const label = normalizedName(row);
      return (label.includes('지구단위계획') && !label.includes('지구단위계획구역')) ||
        label.includes('특별계획구역') || (matches.includes(row) && uncertainPlan(row));
    });
    const designated = matches.filter(row => !uncertainPlan(row));
    if (designated.length) return result(pnu, rows, 'designated', 'complete', [...new Set(designated.map(nameOf))]);
    if (uncertainMatches) return result(pnu, rows, 'unknown', 'ambiguous_designation');
    // 유효 용도지역 행이 아예 없으면 제공 자료의 지정 현황 전체를 신뢰하지 않는다.
    if (!rows.some(row => !adjacentOnly(row) &&
      (ZONE_NAMES.has(normalizedName(row)) || ZONE_BY_CODE[trim(row.prposAreaDstrcCode)]))) {
      return result(pnu, rows, 'unknown', 'missing_zoning_record');
    }
    return result(pnu, rows, 'not_designated', 'complete');
  } catch (error) {
    // 오류 메시지/인증 키는 외부 응답에 노출하지 않는다.
    const reason = ['provider_authentication_failed','provider_http_error','provider_response'].includes(error?.landUseReason)
      ? error.landUseReason : 'provider_request_failed';
    return result(pnu, rows, 'unknown', reason);
  }
}
