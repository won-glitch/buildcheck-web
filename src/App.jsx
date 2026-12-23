import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Building2,
  Layers,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Car,
  Droplets,
  Flame,
  ShieldAlert,
  FileText,
  Printer,
  Send,
  Sparkles,
  MapPin,
  Info,
  Loader2,
  PhoneCall,
  Lock,
} from 'lucide-react';
import {
  USE_CATEGORIES,
  matchUseCategoryFromLedger,
  run14PointReview,
} from './utils/reviewEngine';
import { submitConsultation } from './utils/consultation';

const DAILY_SEARCH_LIMIT = 5;

function getKstDateString() {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

const SAMPLE_PRESETS = [
  {
    name: '사례 1. 강남 역삼동 근생빌딩 (소매점 ➔ 일반음식점)',
    address: '서울특별시 강남구 역삼동 823-24',
    zoning: '일반상업지역',
    building: {
      id: 'sample-1',
      bldNm: '역삼 프라자빌딩',
      dongNm: '주건축물(단일동)',
      mainPurps: '제1종근린생활시설',
      totArea: 1450.5,
      platArea: 380.0,
      grndFlrCnt: 5,
      ugrndFlrCnt: 1,
      totalParking: 12,
      strct: '철근콘크리트구조',
      useAprDay: '20160812',
      isViolation: false,
      floors: [
        { id: 'f1', floorName: '2층', flrGbCd: '20', flrNo: 2, mainPurps: '제1종근린생활시설', etcPurps: '소매점', area: 245.0 },
        { id: 'f2', floorName: '1층', flrGbCd: '20', flrNo: 1, mainPurps: '제1종근린생활시설', etcPurps: '소매점', area: 230.0 },
        { id: 'f3', floorName: '지하1층', flrGbCd: '10', flrNo: 1, mainPurps: '제2종근린생활시설', etcPurps: '일반음식점', area: 280.0 },
      ],
    },
    defaultTargetUse: 'restaurant',
  },
  {
    name: '사례 2. 마포 서교동 주거지역 상가 (사무소 ➔ 스크린골프장)',
    address: '서울특별시 마포구 서교동 395-12',
    zoning: '제2종일반주거지역',
    building: {
      id: 'sample-2',
      bldNm: '서교 테라스빌딩',
      dongNm: '주건축물(단일동)',
      mainPurps: '업무시설',
      totArea: 1820.0,
      platArea: 450.0,
      grndFlrCnt: 4,
      ugrndFlrCnt: 1,
      totalParking: 14,
      strct: '철근콘크리트구조',
      useAprDay: '20120420',
      isViolation: false,
      floors: [
        { id: 'f1', floorName: '3층', flrGbCd: '20', flrNo: 3, mainPurps: '업무시설', etcPurps: '사무소', area: 520.0 },
        { id: 'f2', floorName: '2층', flrGbCd: '20', flrNo: 2, mainPurps: '제2종근린생활시설', etcPurps: '학원', area: 520.0 },
      ],
    },
    defaultTargetUse: 'screen_golf',
  },
  {
    name: '사례 3. 분당 정자동 메디컬빌딩 (의원 ➔ 입원실 보유 병원)',
    address: '경기도 성남시 분당구 정자동 178-1',
    zoning: '중심상업지역',
    building: {
      id: 'sample-3',
      bldNm: '정자 메디컬타워',
      dongNm: 'A동',
      mainPurps: '제1종근린생활시설',
      totArea: 3200.0,
      platArea: 680.0,
      grndFlrCnt: 7,
      ugrndFlrCnt: 2,
      totalParking: 32,
      strct: '철골철근콘크리트구조',
      useAprDay: '20191105',
      isViolation: false,
      floors: [
        { id: 'f1', floorName: '4층', flrGbCd: '20', flrNo: 4, mainPurps: '제1종근린생활시설', etcPurps: '의원', area: 410.0 },
        { id: 'f2', floorName: '3층', flrGbCd: '20', flrNo: 3, mainPurps: '제1종근린생활시설', etcPurps: '치과의원', area: 410.0 },
      ],
    },
    defaultTargetUse: 'hospital',
  },
];

export default function App() {
  const [address, setAddress] = useState(SAMPLE_PRESETS[0].address);
  const [zoning, setZoning] = useState(SAMPLE_PRESETS[0].zoning);
  const [parcelId, setParcelId] = useState(null);
  const [planDesignation, setPlanDesignation] = useState(null);
  const searchVersion = useRef(0);
  const [buildings, setBuildings] = useState([SAMPLE_PRESETS[0].building]);
  const [selectedDongId, setSelectedDongId] = useState(SAMPLE_PRESETS[0].building.id);
  const [selectedFloorId, setSelectedFloorId] = useState(SAMPLE_PRESETS[0].building.floors[0].id);
  const [isLoadingApi, setIsLoadingApi] = useState(false);
  const [apiNotice, setApiNotice] = useState('');

  const [dailyUsed, setDailyUsed] = useState(0);

  useEffect(() => {
    const today = getKstDateString();
    const saved = localStorage.getItem(`buildcheck_usage_${today}`);
    if (saved) {
      setDailyUsed(Number(saved) || 0);
    }
  }, []);

  const updateDailyUsage = (usedCount) => {
    const today = getKstDateString();
    setDailyUsed(usedCount);
    localStorage.setItem(`buildcheck_usage_${today}`, String(usedCount));
  };

  const remainingSearches = Math.max(0, DAILY_SEARCH_LIMIT - dailyUsed);

  const [currentUseId, setCurrentUseId] = useState('retail_small');
  const [targetUseId, setTargetUseId] = useState('restaurant');
  const [targetArea, setTargetArea] = useState(245);
  const [options, setOptions] = useState({
    hasInpatient: false,
    hasScreenGolf: false,
    hasKitchen: true,
    septicType: 'public',
    combinedArea: 0,
  });

  const [expandedItems, setExpandedItems] = useState({ 2: true, 3: true, 4: true, 6: true, 13: true });
  const [isConsultOpen, setIsConsultOpen] = useState(false);
  const [consultForm, setConsultForm] = useState({ name: '', phone: '', memo: '' });
  const [consultSubmitting, setConsultSubmitting] = useState(false);
  const [consultSuccess, setConsultSuccess] = useState(false);
  const [consultError, setConsultError] = useState('');

  const groupedUseCategories = useMemo(() => {
    return Object.entries(
      USE_CATEGORIES.reduce((acc, item) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
      }, {})
    );
  }, []);

  const selectedBuilding = useMemo(
    () => buildings.find((b) => b.id === selectedDongId) || buildings[0],
    [buildings, selectedDongId]
  );

  const selectedFloor = useMemo(
    () => selectedBuilding?.floors?.find((f) => f.id === selectedFloorId) || selectedBuilding?.floors?.[0],
    [selectedBuilding, selectedFloorId]
  );

  const handleLoadPreset = (preset) => {
    searchVersion.current++;
    setIsLoadingApi(false);
    setParcelId(null);
    setPlanDesignation(null);
    setAddress(preset.address);
    setZoning(preset.zoning);
    setBuildings([preset.building]);
    setSelectedDongId(preset.building.id);
    const firstFloor = preset.building.floors[0];
    setSelectedFloorId(firstFloor.id);
    setTargetArea(firstFloor.area);
    setCurrentUseId(matchUseCategoryFromLedger(firstFloor.mainPurps, firstFloor.etcPurps, firstFloor.area));
    setTargetUseId(preset.defaultTargetUse);
    setApiNotice('');
  };

  const handleOpenAddressSearch = () => {
    if (remainingSearches <= 0) {
      setApiNotice(
        `오늘 제공된 무료 주소 조회 한도(${DAILY_SEARCH_LIMIT}회)를 모두 사용하셨습니다. 매일 자정(00:00)에 초기화되며, 여러 건물을 동시에 검토하시려면 우측 상단 '건축사 상세검토 신청'을 이용해 주세요.`
      );
      return;
    }

    if (!window.daum || !window.daum.Postcode) {
      alert('주소 검색 스크립트를 불러오는 중입니다. 잠시 후 다시 시도해주세요.');
      return;
    }

    new window.daum.Postcode({
      oncomplete: async (data) => {
        const jibunAddr = data.jibunAddress || data.autoJibunAddress || data.address;
        const displayAddr = data.roadAddress ? `${data.roadAddress} (${jibunAddr})` : jibunAddr;

        const bcode = data.bcode;
        if (!/^\d{10}$/.test(bcode || '')) {
          setApiNotice('법정동코드를 추출할 수 없는 주소입니다.');
          return;
        }

        const sigunguCd = bcode.substring(0, 5);
        const bjdongCd = bcode.substring(5, 10);
        const isMountain = /\s산\s*\d/.test(jibunAddr || '');
        const platGbCd = isMountain ? '1' : '0';
        const match = (jibunAddr || '').trim().match(/(?:\s|산)(\d{1,4})(?:-(\d{1,4}))?$/);
        if (!match) {
          setApiNotice('지번 본번·부번을 정확히 확인할 수 없습니다. 지번 주소로 다시 검색해 주세요.');
          return;
        }
        const bun = match[1];
        const ji = match[2] || '0';
        const requestedPnu = `${bcode}${isMountain ? '2' : '1'}${bun.padStart(4, '0')}${ji.padStart(4, '0')}`;
        const version = ++searchVersion.current;

        setIsLoadingApi(true);
        setApiNotice('');

        try {
          const res = await fetch(
            `/api/building?sigunguCd=${sigunguCd}&bjdongCd=${bjdongCd}&platGbCd=${platGbCd}&bun=${bun}&ji=${ji}`
          );
          const result = await res.json();
          if (version !== searchVersion.current) return;

          if (result.rateLimit) {
            updateDailyUsage(result.rateLimit.used);
          }

          if (!res.ok) {
            throw new Error(result.error || '건축물대장 API 조회에 실패했습니다.');
          }

          if (result.pnu !== requestedPnu) {
            throw new Error('검색한 지번과 조회 결과가 일치하지 않습니다. 다시 검색해 주세요.');
          }
          if (!result.buildings || result.buildings.length === 0) {
            setApiNotice('해당 지번에 등록된 건축물대장 표제부 정보가 없습니다.');
            return;
          }

          setAddress(displayAddr);
          setZoning(result.zoning || null);
          setParcelId(requestedPnu);
          setPlanDesignation(result.planDesignation?.parcelId === requestedPnu ? result.planDesignation : null);
          setBuildings(result.buildings);

          const firstDong = result.buildings[0];
          setSelectedDongId(firstDong.id);

          if (firstDong.floors && firstDong.floors.length > 0) {
            const firstFloor = firstDong.floors[0];
            setSelectedFloorId(firstFloor.id);
            setTargetArea(firstFloor.area || 100);
            setCurrentUseId(
              matchUseCategoryFromLedger(firstFloor.mainPurps, firstFloor.etcPurps, firstFloor.area)
            );
          }
        } catch (err) {
          if (version === searchVersion.current) setApiNotice(err.message);
        } finally {
          if (version === searchVersion.current) setIsLoadingApi(false);
        }
      },
    }).open();
  };

  const handleFloorChange = (floorId) => {
    setSelectedFloorId(floorId);
    const flr = selectedBuilding?.floors?.find((f) => f.id === floorId);
    if (flr) {
      setTargetArea(flr.area);
      setCurrentUseId(matchUseCategoryFromLedger(flr.mainPurps, flr.etcPurps, flr.area));
    }
  };

  const reviewResult = useMemo(
    () =>
      run14PointReview({
        building: selectedBuilding,
        floor: selectedFloor,
        zoning,
        parcelId,
        planDesignation,
        currentUseId,
        targetUseId,
        targetArea,
        options,
      }),
    [selectedBuilding, selectedFloor, zoning, parcelId, planDesignation, currentUseId, targetUseId, targetArea, options]
  );

  const toggleItem = (no) => {
    setExpandedItems((prev) => ({ ...prev, [no]: !prev[no] }));
  };

  const toggleAllItems = (open) => {
    const next = {};
    reviewResult.items.forEach((i) => {
      next[i.no] = open;
    });
    setExpandedItems(next);
  };

  const handleConsultSubmit = async (e) => {
    e.preventDefault();
    setConsultSubmitting(true);
    setConsultError('');
    try {
      const curLabel = USE_CATEGORIES.find((u) => u.id === currentUseId)?.label || '';
      const tgtLabel = USE_CATEGORIES.find((u) => u.id === targetUseId)?.label || '';

      await submitConsultation({
        ...consultForm,
        address,
        dongNm: selectedBuilding?.dongNm,
        floorName: selectedFloor?.floorName,
        currentUseLabel: curLabel,
        targetUseLabel: tgtLabel,
        targetArea,
        summary: {
          permitType: reviewResult.permitType,
          pass: reviewResult.counts.pass,
          caution: reviewResult.counts.caution,
          fail: reviewResult.counts.fail,
        },
      });
      setConsultSuccess(true);
    } catch {
      setConsultError('접수를 확인할 수 없습니다. 입력 내용은 유지됩니다. 연결 상태를 확인한 후 다시 시도하거나 사무소에 문의해 주세요.');
    } finally {
      setConsultSubmitting(false);
    }
  };

  const statusBadgeStyle = {
    pass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    caution: 'bg-amber-50 text-amber-700 border-amber-200',
    fail: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const statusIcon = {
    pass: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
    caution: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
    fail: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">BuildCheck</span>
              <span className="ml-2 text-xs bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded-full">
                건축물 용도변경 14대 규제 자동검토
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              리포트 출력/PDF
            </button>
            <button
              onClick={() => {
                setConsultSuccess(false);
                setConsultError('');
                setIsConsultOpen(true);
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow transition cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              건축사 상세검토 신청
            </button>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-slate-200 py-2.5 px-4 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-500 flex items-center gap-1 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              빠른 시뮬레이션 사례 (횟수 무제한):
            </span>
            {SAMPLE_PRESETS.map((preset, i) => (
              <button
                key={i}
                onClick={() => handleLoadPreset(preset)}
                className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200 transition cursor-pointer"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        <section className="lg:col-span-5 space-y-5 no-print">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3 gap-2">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">
                  1
                </span>
                대상 건축물 주소 검색
              </h2>

              {isLoadingApi ? (
                <span className="text-xs text-blue-600 flex items-center gap-1 font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  건축물대장 조회 중...
                </span>
              ) : (
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                    remainingSearches > 0
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  오늘 무료 조회 잔여: {remainingSearches} / {DAILY_SEARCH_LIMIT}회
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <div className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 flex items-center gap-2 truncate">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate">{address}</span>
              </div>
              <button
                onClick={handleOpenAddressSearch}
                disabled={isLoadingApi}
                className={`px-4 py-2.5 text-white text-sm font-semibold rounded-xl flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
                  remainingSearches > 0
                    ? 'bg-slate-900 hover:bg-slate-800'
                    : 'bg-slate-400 hover:bg-slate-500'
                }`}
              >
                {remainingSearches > 0 ? (
                  <>
                    <Search className="w-4 h-4" />
                    주소 검색
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    한도 초과
                  </>
                )}
              </button>
            </div>

            {apiNotice && (
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 leading-relaxed">
                {apiNotice}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-500 block">용도지역</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">{zoning || '미확인'}</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-500 block">지구단위계획구역</span>
                <span className="font-semibold text-slate-900 mt-0.5 block" data-testid="plan-designation">
                  {planDesignation?.reason === 'complete' && planDesignation.status === 'not_designated'
                    ? '미지정 (검토 불필요)'
                    : planDesignation?.reason === 'complete' && planDesignation.status === 'designated'
                      ? '지정 (상세 검토 필요)' : '지정 여부 미확인'}
                </span>
                {planDesignation?.status === 'unknown' && (
                  <span className="text-xs text-slate-600 mt-1 block">
                    {planDesignation.reason === 'missing_api_key' ? '토지이용계획 API 연결 필요'
                      : planDesignation.reason === 'provider_authentication_failed' ? '토지이용계획 API 인증 확인 필요'
                      : '토지이용계획 지정 현황 조회 불완전'}
                  </span>
                )}
                {planDesignation?.status === 'designated' && Array.isArray(planDesignation.names) &&
                  planDesignation.names.length > 0 && (
                    <span className="text-xs text-slate-600 mt-1 block">{planDesignation.names.join(', ')}</span>
                  )}
                {parcelId && (
                  <a className="text-blue-600 underline mt-1 block" target="_blank" rel="noopener noreferrer"
                    href={`https://www.eum.go.kr/web/ar/lu/luLandDet.jsp?isNoScr=script&mode=search&pnu=${parcelId}`}>
                    토지이음 해당 필지 열람
                  </a>
                )}
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-500 block">연면적 / 층수</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {selectedBuilding?.totArea?.toLocaleString()}㎡ (지하{selectedBuilding?.ugrndFlrCnt}/지상
                  {selectedBuilding?.grndFlrCnt}층)
                </span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-500 block">기존 총 주차대수</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {selectedBuilding?.totalParking}대
                </span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-500 block">위반건축물 여부</span>
                <span
                  className={`font-semibold mt-0.5 block ${
                    selectedBuilding?.isViolation ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {selectedBuilding?.isViolation ? '⚠️ 위반건축물 등재됨' : '정상 (위반사항 없음)'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">
                2
              </span>
              검토 대상 층 및 현재 용도
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">동 선택</label>
                <select
                  value={selectedDongId}
                  onChange={(e) => {
                    const b = buildings.find((item) => item.id === e.target.value);
                    setSelectedDongId(e.target.value);
                    if (b?.floors?.[0]) handleFloorChange(b.floors[0].id);
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {buildings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.dongNm}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">층 선택</label>
                <select
                  value={selectedFloorId}
                  onChange={(e) => handleFloorChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {selectedBuilding?.floors?.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.floorName} ({f.etcPurps || f.mainPurps} · {f.area}㎡)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                건축물대장상 현재 용도
              </label>
              <select
                value={currentUseId}
                onChange={(e) => setCurrentUseId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-slate-50"
              >
                {groupedUseCategories.map(([categoryName, items]) => (
                  <optgroup key={categoryName} label={`── ${categoryName} ──`}>
                    {items.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">
                3
              </span>
              변경 희망 용도 및 세부 조건
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                변경 희망 세부 용도
              </label>
              <select
                value={targetUseId}
                onChange={(e) => setTargetUseId(e.target.value)}
                className="w-full rounded-xl border-2 border-blue-500 px-3 py-2.5 text-sm font-medium bg-white"
              >
                {groupedUseCategories.map(([categoryName, items]) => (
                  <optgroup key={categoryName} label={`── ${categoryName} ──`}>
                    {items.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  변경 희망 면적 (㎡)
                </label>
                <input
                  type="number"
                  min="1"
                  value={targetArea}
                  onChange={(e) => setTargetArea(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  동일건물 연계 면적 (㎡)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={options.combinedArea}
                  onChange={(e) =>
                    setOptions((prev) => ({ ...prev, combinedArea: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                하수 및 정화조 연결 방식
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setOptions((p) => ({ ...p, septicType: 'public' }))}
                  className={`py-2 px-3 rounded-xl border font-medium transition cursor-pointer ${
                    options.septicType === 'public'
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  공공하수도 직결 (합류식)
                </button>
                <button
                  type="button"
                  onClick={() => setOptions((p) => ({ ...p, septicType: 'septic' }))}
                  className={`py-2 px-3 rounded-xl border font-medium transition cursor-pointer ${
                    options.septicType === 'septic'
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  단독정화조 / 오수처리시설
                </button>
              </div>
            </div>

            <div className="pt-2 space-y-2 text-xs text-slate-700">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.hasInpatient}
                  onChange={(e) => setOptions((p) => ({ ...p, hasInpatient: e.target.checked }))}
                  className="rounded text-blue-600"
                />
                <span>입원실·투석실 설치 (의료시설 분류 상향 검토)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.hasScreenGolf}
                  onChange={(e) => setOptions((p) => ({ ...p, hasScreenGolf: e.target.checked }))}
                  className="rounded text-blue-600"
                />
                <span>스크린골프·중량 운동기구 설치 (구조하중 중점검토)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.hasKitchen}
                  onChange={(e) => setOptions((p) => ({ ...p, hasKitchen: e.target.checked }))}
                  className="rounded text-blue-600"
                />
                <span>조리 주방 및 가스·화기 설비 사용</span>
              </label>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 space-y-5">
          <div
            className={`rounded-2xl border p-6 shadow-sm ${
              reviewResult.overallStatus === 'fail'
                ? 'bg-rose-50/70 border-rose-200'
                : reviewResult.overallStatus === 'caution'
                ? 'bg-amber-50/70 border-amber-200'
                : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white border border-slate-200 text-slate-800 shadow-xs mb-2">
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  {reviewResult.permitType}
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {reviewResult.overallTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {address} · {selectedBuilding?.dongNm} {selectedFloor?.floorName} ({targetArea}㎡)
                </p>
              </div>

              <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs">
                <div className="text-center px-2">
                  <span className="block text-[11px] text-slate-500">통과</span>
                  <span className="font-extrabold text-emerald-600 text-base">
                    {reviewResult.counts.pass}
                  </span>
                </div>
                <div className="w-px h-7 bg-slate-200" />
                <div className="text-center px-2">
                  <span className="block text-[11px] text-slate-500">중점확인</span>
                  <span className="font-extrabold text-amber-600 text-base">
                    {reviewResult.counts.caution}
                  </span>
                </div>
                <div className="w-px h-7 bg-slate-200" />
                <div className="text-center px-2">
                  <span className="block text-[11px] text-slate-500">제한</span>
                  <span className="font-extrabold text-rose-600 text-base">
                    {reviewResult.counts.fail}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
              <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">추가 필요 주차대수</span>
                  <span className="font-bold text-slate-900 text-base">
                    {reviewResult.additionalParking > 0
                      ? `+${reviewResult.additionalParking}대 증설 필요`
                      : '0대 (추가 없음)'}
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-cyan-50 text-cyan-600">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">일일 오수발생량 변화</span>
                  <span className="font-bold text-slate-900 text-base">
                    {reviewResult.deltaSewage > 0
                      ? `+${reviewResult.deltaSewage.toLocaleString()} L/일`
                      : '증가 없음'}
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-orange-50 text-orange-600">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">직통계단 2개소 기준</span>
                  <span className="font-bold text-slate-900 text-base">
                    {reviewResult.needsTwoStairs ? '2개소 이상 필수' : '일반 피난 기준'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-600" />
                <h2 className="font-bold text-slate-900">14대 핵심 건축법·규제 상세 검토 내역</h2>
              </div>
              <div className="flex gap-2 text-xs no-print">
                <button
                  onClick={() => toggleAllItems(true)}
                  className="text-slate-500 hover:text-slate-900 underline cursor-pointer"
                >
                  모두 펼치기
                </button>
                <span className="text-slate-300">|</span>
                <button
                  onClick={() => toggleAllItems(false)}
                  className="text-slate-500 hover:text-slate-900 underline cursor-pointer"
                >
                  모두 접기
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {reviewResult.items.map((item) => {
                const isOpen = !!expandedItems[item.no];
                return (
                  <div key={item.no} className="transition hover:bg-slate-50/60">
                    <button
                      onClick={() => toggleItem(item.no)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {statusIcon[item.status]}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-400">
                              {String(item.no).padStart(2, '0')}
                            </span>
                            <span className="font-bold text-sm text-slate-900">{item.title}</span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                                statusBadgeStyle[item.status]
                              }`}
                            >
                              {item.badge}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 truncate">{item.summary}</p>
                        </div>
                      </div>
                      <div className="text-slate-400 shrink-0 no-print">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-4 pt-1 ml-8 space-y-2 text-xs leading-relaxed">
                        <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                          {item.detail}
                        </p>
                        <div className="flex items-start gap-1.5 text-blue-700 font-medium">
                          <Info className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>실무 체크포인트: {item.action}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
                <ShieldAlert className="w-4 h-4" />
                법적 고지 및 최종 인허가 안내
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                본 결과는 건축물대장 기반의 1차 시뮬레이션입니다. 지자체 조례 특례 및 현장 현황 도면
                검토를 위해 건축사 무료 사전상담을 받아보세요.
              </p>
            </div>
            <button
              onClick={() => {
                setConsultSuccess(false);
                setConsultError('');
                setIsConsultOpen(true);
              }}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shrink-0 shadow-lg transition cursor-pointer"
            >
              무료 상세 검토 신청하기
            </button>
          </div>
        </section>
      </main>

      {isConsultOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            {consultSuccess ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="text-xl font-bold text-slate-900">상담 신청이 접수되었습니다</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  입력하신 건물 정보와 14대 검토 리포트가 담당 건축사에게 전달되었습니다. 영업일 기준
                  24시간 이내에 연락드리겠습니다.
                </p>
                <button
                  onClick={() => setIsConsultOpen(false)}
                  className="mt-4 w-full py-2.5 bg-slate-900 text-white font-semibold rounded-xl text-sm cursor-pointer"
                >
                  확인
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900">건축사 무료 상세 검토 신청</h3>
                  <button
                    onClick={() => setIsConsultOpen(false)}
                    className="text-slate-400 hover:text-slate-700 text-sm cursor-pointer"
                  >
                    닫기 ✕
                  </button>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600 mb-4 space-y-1">
                  <p className="font-semibold text-slate-800 truncate">{address}</p>
                  <p>
                    검토 내역: {selectedBuilding?.dongNm} {selectedFloor?.floorName} ({targetArea}㎡) ·{' '}
                    <span className="text-blue-600 font-semibold">{reviewResult.permitType}</span>
                  </p>
                </div>

                <form onSubmit={handleConsultSubmit} className="space-y-3">
                  {consultError && (
                    <p role="alert" className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-sm text-rose-800">
                      {consultError}
                    </p>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      성함 / 업체명 *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="예: 홍길동 / OO인테리어"
                      value={consultForm.name}
                      onChange={(e) => setConsultForm((p) => ({ ...p, name: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      연락처 *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="010-0000-0000"
                      value={consultForm.phone}
                      onChange={(e) => setConsultForm((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      추가 문의사항 (계약 예정일, 도면 보유 여부 등)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="예: 다음 달 임대차 계약 예정입니다. 정화조 용량 및 주차대수 추가 가능 여부를 알고 싶습니다."
                      value={consultForm.memo}
                      onChange={(e) => setConsultForm((p) => ({ ...p, memo: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={consultSubmitting}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-300 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    {consultSubmitting ? '전송 중...' : '검토 리포트와 함께 상담 신청하기'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}