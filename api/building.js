export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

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

  const serviceKey = rawKey.includes('%') ? rawKey : encodeURIComponent(rawKey);
  const paddedBun = String(bun).padStart(4, '0');
  const paddedJi = String(ji || '0').padStart(4, '0');

  // 19자리 필지고유번호(PNU) 생성 (토지이용계획 조회용: 1=대지, 2=산)
  const pnuPlat = platGbCd === '1' ? '2' : '1';
  const pnu = `${sigunguCd}${bjdongCd}${pnuPlat}${paddedBun}${paddedJi}`;

  const titleUrl = `https://apis.data.go.kr/1613000/BldRgstHubService/getBrTitleInfo?serviceKey=${serviceKey}&sigunguCd=${sigunguCd}&bjdongCd=${bjdongCd}&platGbCd=${platGbCd}&bun=${paddedBun}&ji=${paddedJi}&numOfRows=50&pageNo=1&_type=json`;
  const floorUrl = `https://apis.data.go.kr/1613000/BldRgstHubService/getBrFlrOvlInfo?serviceKey=${serviceKey}&sigunguCd=${sigunguCd}&bjdongCd=${bjdongCd}&platGbCd=${platGbCd}&bun=${paddedBun}&ji=${paddedJi}&numOfRows=200&pageNo=1&_type=json`;
  const landUseUrl = `https://apis.data.go.kr/1611000/nsdi/LandUseService/attr/getLandUseAttr?serviceKey=${serviceKey}&pnu=${pnu}&numOfRows=50&pageNo=1&format=json`;

  async function safeFetchJson(url) {
    const response = await fetch(url);
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      const errMatch = text.match(/<returnAuthMsg>(.*?)<\/returnAuthMsg>/);
      throw new Error(errMatch ? `공공데이터포털 오류: ${errMatch[1]}` : '공공데이터 응답 파싱 실패');
    }
  }

  try {
    const [titleRes, floorRes, landRes] = await Promise.allSettled([
      safeFetchJson(titleUrl),
      safeFetchJson(floorUrl),
      safeFetchJson(landUseUrl),
    ]);

    let rawTitles = [];
    if (titleRes.status === 'fulfilled') {
      const items = titleRes.value?.response?.body?.items?.item;
      if (items) rawTitles = Array.isArray(items) ? items : [items];
    } else {
      throw new Error(titleRes.reason?.message || '건축물대장 표제부 조회 실패');
    }

    let rawFloors = [];
    if (floorRes.status === 'fulfilled') {
      const items = floorRes.value?.response?.body?.items?.item;
      if (items) rawFloors = Array.isArray(items) ? items : [items];
    }

    let zoning = '제2종일반주거지역';
    let zoningList = [];
    if (landRes.status === 'fulfilled') {
      const field = landRes.value?.landUses?.field;
      const items = field ? (Array.isArray(field) ? field : [field]) : [];
      zoningList = items.map((item) => item.prposAreaDstrcCodeNm).filter(Boolean);

      const primaryZone = zoningList.find(
        (z) =>
          z.includes('주거지역') ||
          z.includes('상업지역') ||
          z.includes('공업지역') ||
          z.includes('녹지지역') ||
          z.includes('관리지역')
      );
      if (primaryZone) zoning = primaryZone;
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
    });
  } catch (error) {
    console.error('Building API Error:', error);
    return res.status(500).json({
      error: error.message || '건축물대장 조회 중 오류가 발생했습니다.',
    });
  }
}