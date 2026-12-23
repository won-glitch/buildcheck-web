const ipUsageStore = new Map();

function getKstDateString() {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown-ip';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const DAILY_LIMIT = Number(process.env.MAX_DAILY_SEARCHES || 5);
  const todayKst = getKstDateString();
  const clientIp = getClientIp(req);
  const usageKey = `${todayKst}:${clientIp}`;

  for (const key of ipUsageStore.keys()) {
    if (!key.startsWith(todayKst)) {
      ipUsageStore.delete(key);
    }
  }

  const currentUsed = ipUsageStore.get(usageKey) || 0;

  if (currentUsed >= DAILY_LIMIT) {
    return res.status(429).json({
      error: `일일 무료 조회 한도(${DAILY_LIMIT}회)를 모두 사용하셨습니다. 내일 자정(00:00)에 초기화되며, 다수 물건 검토는 하단 '건축사 무료 상세 검토'를 신청해 주세요.`,
      code: 'RATE_LIMIT_EXCEEDED',
      rateLimit: {
        limit: DAILY_LIMIT,
        used: currentUsed,
        remaining: 0,
      },
    });
  }

  const { sigunguCd, bjdongCd, platGbCd = '0', bun, ji } = req.query;

  if (!sigunguCd || !bjdongCd || !bun) {
    return res.status(400).json({
      error: '필수 파라미터(sigunguCd, bjdongCd, bun)가 누락되었습니다.',
    });
  }

  const rawKey = process.env.DATA_GO_KR_API_KEY;
  if (!rawKey) {
    return res.status(500).json({
      error: '서버에 DATA_GO_KR_API_KEY 환경변수가 설정되지 않았습니다.',
      code: 'MISSING_API_KEY',
    });
  }

  const nextUsed = currentUsed + 1;
  ipUsageStore.set(usageKey, nextUsed);

  const serviceKey = rawKey.includes('%') ? rawKey : encodeURIComponent(rawKey);
  const paddedBun = String(bun).padStart(4, '0');
  const paddedJi = String(ji || '0').padStart(4, '0');

  const pnuPlat = platGbCd === '1' ? '2' : '1';
  const pnu = `${sigunguCd}${bjdongCd}${pnuPlat}${paddedBun}${paddedJi}`;

  const titleUrl = `https://apis.data.go.kr/1613000/BldRgstHubService/getBrTitleInfo?serviceKey=${serviceKey}&sigunguCd=${sigunguCd}&bjdongCd=${bjdongCd}&platGbCd=${platGbCd}&bun=${paddedBun}&ji=${paddedJi}&numOfRows=50&pageNo=1&_type=json`;
  const recapUrl = `https://apis.data.go.kr/1613000/BldRgstHubService/getBrRecapTitleInfo?serviceKey=${serviceKey}&sigunguCd=${sigunguCd}&bjdongCd=${bjdongCd}&platGbCd=${platGbCd}&bun=${paddedBun}&ji=${paddedJi}&numOfRows=50&pageNo=1&_type=json`;
  const floorUrl = `https://apis.data.go.kr/1613000/BldRgstHubService/getBrFlrOvlInfo?serviceKey=${serviceKey}&sigunguCd=${sigunguCd}&bjdongCd=${bjdongCd}&platGbCd=${platGbCd}&bun=${paddedBun}&ji=${paddedJi}&numOfRows=200&pageNo=1&_type=json`;

  const vworldKey = process.env.VWORLD_API_KEY || '';
  const domain = req.headers.host || 'localhost';
  const landUseUrl = vworldKey
    ? `https://api.vworld.kr/ned/data/getLandUseAttr?key=${encodeURIComponent(vworldKey)}&domain=${encodeURIComponent(domain)}&pnu=${pnu}&format=json&numOfRows=50&pageNo=1`
    : null;

  async function safeFetchJson(url) {
    if (!url) return null;
    const response = await fetch(url);
    const text = await response.text();
    if (!response.ok) throw new Error(`API 응답 오류 (${response.status})`);
    try {
      return JSON.parse(text);
    } catch {
      const errMatch = text.match(/<returnAuthMsg>(.*?)<\/returnAuthMsg>/);
      throw new Error(errMatch ? `공공데이터포털 오류: ${errMatch[1]}` : 'API 응답 파싱 실패');
    }
  }

  try {
    const [titleRes, recapRes, floorRes, landRes] = await Promise.allSettled([
      safeFetchJson(titleUrl),
      safeFetchJson(recapUrl),
      safeFetchJson(floorUrl),
      safeFetchJson(landUseUrl),
    ]);

    let rawTitles = [];
    if (titleRes.status === 'fulfilled') {
      const items = titleRes.value?.response?.body?.items?.item;
      if (items) rawTitles = Array.isArray(items) ? items : [items];
    }

    // 일반 표제부가 없을 때 총괄표제부로 대체
    if (rawTitles.length === 0 && recapRes.status === 'fulfilled') {
      const recapItems = recapRes.value?.response?.body?.items?.item;
      if (recapItems) {
        rawTitles = Array.isArray(recapItems) ? recapItems : [recapItems];
      }
    }

    let rawFloors = [];
    if (floorRes.status === 'fulfilled') {
      const items = floorRes.value?.response?.body?.items?.item;
      if (items) rawFloors = Array.isArray(items) ? items : [items];
    }

    // 표제부·총괄표제부 모두 없지만 층별개요가 있는 집합건축물/특수대장 대응
    if (rawTitles.length === 0 && rawFloors.length > 0) {
      const sumArea = rawFloors.reduce((acc, f) => acc + Number(f.area || 0), 0);
      rawTitles = [
        {
          bldNm: rawFloors[0]?.bldNm || '집합/기타 건축물',
          dongNm: rawFloors[0]?.dongNm || '주건축물',
          mainPurpsCdNm: rawFloors[0]?.mainPurpsCdNm || '근린생활시설',
          totArea: sumArea,
          platArea: 0,
          grndFlrCnt: Math.max(1, ...rawFloors.filter((f) => f.flrGbCd !== '10').map((f) => Number(f.flrNo || 1))),
          ugrndFlrCnt: Math.max(0, ...rawFloors.filter((f) => f.flrGbCd === '10').map((f) => Number(f.flrNo || 0))),
          strctCdNm: rawFloors[0]?.strctCdNm || '철근콘크리트구조',
        },
      ];
    }

    let zoning = null;
    let zoningList = [];
    if (landRes.status === 'fulfilled' && landRes.value) {
      const field = landRes.value?.landUses?.field;
      const items = field ? (Array.isArray(field) ? field : [field]) : [];
      zoningList = items
        .map((item) => item.prposAreaDstrcCodeNm || item.lndcgrCodeNm)
        .filter(Boolean);

      const primaryZones = [...new Set(zoningList.filter(
        (z) =>
          z.includes('주거지역') ||
          z.includes('상업지역') ||
          z.includes('공업지역') ||
          z.includes('녹지지역') ||
          z.includes('관리지역') ||
          z.includes('농림지역') ||
          z.includes('자연환경보전지역')
      ))];
      // 복수 용도지역이면 대상 면적의 실제 적용 지역을 확인하기 전 단정하지 않는다.
      if (primaryZones.length === 1) zoning = primaryZones[0];
    }

    const buildings = rawTitles.map((t, idx) => {
      const dongName =
        (t.dongNm || '').trim() || (rawTitles.length === 1 ? '주건축물(단일동)' : `제${idx + 1}동`);
      const totalParking =
        Number(t.indrAutoUtcnt || 0) +
        Number(t.oudrAutoUtcnt || 0) +
        Number(t.indrMechUtcnt || 0) +
        Number(t.oudrMechUtcnt || 0);

      const isViolation =
        t.vltnBldYn === '1' ||
        t.violBldYn === '1' ||
        t.violBldYn === 'Y' ||
        String(t.etcPurps || '').includes('위반');

      const matchedFloors = rawFloors
        .filter((f) => {
          if (rawTitles.length === 1) return true;
          return (f.dongNm || '').trim() === (t.dongNm || '').trim();
        })
        .map((f, fIdx) => ({
          id: `${idx}-${fIdx}`,
          floorName: f.flrNoNm || `${f.flrGbCdNm || ''} ${f.flrNo || ''}층`.trim(),
          flrGbCd: f.flrGbCd,
          flrNo: Number(f.flrNo || 1),
          mainPurps: f.mainPurpsCdNm || '기타시설',
          etcPurps: f.etcPurps || f.mainPurpsCdNm || '',
          area: Number(f.area || 0),
          strct: f.strctCdNm || t.strctCdNm || '',
        }))
        .sort((a, b) => {
          const weightA = a.flrGbCd === '10' ? -a.flrNo : a.flrNo;
          const weightB = b.flrGbCd === '10' ? -b.flrNo : b.flrNo;
          return weightB - weightA;
        });

      return {
        id: `dong-${idx}`,
        bldNm: t.bldNm || '',
        dongNm: dongName,
        mainPurps: t.mainPurpsCdNm || '근린생활시설',
        totArea: Number(t.totArea || 0),
        platArea: Number(t.platArea || 0),
        grndFlrCnt: Number(t.grndFlrCnt || 1),
        ugrndFlrCnt: Number(t.ugrndFlrCnt || 0),
        totalParking,
        strct: t.strctCdNm || '철근콘크리트구조',
        useAprDay: t.useAprDay || '',
        isViolation,
        floors: matchedFloors,
      };
    });

    return res.status(200).json({
      success: true,
      pnu,
      zoning,
      zoningList: [...new Set(zoningList)],
      buildings,
      rateLimit: {
        limit: DAILY_LIMIT,
        used: nextUsed,
        remaining: Math.max(0, DAILY_LIMIT - nextUsed),
      },
    });
  } catch (error) {
    console.error('Building API Error:', error);
    return res.status(500).json({
      error: error.message || '건축물대장 조회 중 오류가 발생했습니다.',
      rateLimit: {
        limit: DAILY_LIMIT,
        used: nextUsed,
        remaining: Math.max(0, DAILY_LIMIT - nextUsed),
      },
    });
  }
}