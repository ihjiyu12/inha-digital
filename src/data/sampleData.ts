import type { ChatThread, Listing, UserProfile } from '../types';

export const CAMPUS_BANNER_IMAGE = '/src/assets/images/campus_hangar_banner_1796113209923.jpg';

export const SAFE_SPOTS = [
  {
    id: 'spot-student-hall',
    name: '학생회관 1층 로비 안내데스크 앞',
    shortName: '학생회관',
    popular: true,
  },
  {
    id: 'spot-library',
    name: '도서관 정문 야외 벤치',
    shortName: '도서관',
    popular: false,
  },
  {
    id: 'spot-bldg7',
    name: '7호관(종합교육관) 1층 중앙홀',
    shortName: '7호관 앞',
    popular: false,
  },
  {
    id: 'spot-main-gate',
    name: '캠퍼스 정문 버스정류장 앞',
    shortName: '정문 버스정류장',
    popular: false,
  },
];

export const PREFERRED_SPOT_CHIPS = [
  '학생회관',
  '7호관 앞',
  '도서관',
  '후문 문화의거리',
];

export const CATEGORY_OPTIONS = [
  { id: '전체', label: '전체' },
  { id: '전공서적', label: '전공서적 📚' },
  { id: '실습 기자재/노트북', label: '실습 기자재/노트북 💻' },
  { id: '자취용품', label: '자취용품 🛏️' },
  { id: '과잠/실습복', label: '과잠/실습복 🧥' },
];

export const INHATC_DEPARTMENTS = [
  { name: '항공운항과', tag: '#항공운항과', building: '본관 / 실습동' },
  { name: '항공기계공학과', tag: '#항공기계', building: '7호관' },
  { name: '컴퓨터정보과', tag: '#컴정', building: '4호관' },
  { name: '기계공학과', tag: '#기계과', building: '5호관' },
  { name: '실내건축과', tag: '#실내건축', building: '8호관' },
  { name: '항공경영과', tag: '#항공경영', building: '2호관' },
];

export const LIVE_TICKER_ITEMS = [
  "🔥 실시간: 23학번 항공운항과 학우가 '실습 유니폼' 거래 완료!",
  "⚡ 방금 전: 22학번 컴정과 학우가 '전공 알고리즘 교재' 12,000원 예약 완료!",
  "🏫 오늘 42건의 동문 직거래가 학생회관 안심 스팟에서 안전하게 성사됐어요!",
];

export const SAMPLE_ISBN_BOOKS = [
  {
    isbn: '9791156645122',
    title: '항공운항과 기내서비스 실습 교재 (최신 개정판)',
    publisher: '백산출판사',
    originalPrice: 32000,
    suggestedPrice: 18000,
    category: '전공서적',
    tags: ['#항공운항과', '#2학년실습'],
    description:
      '출판사: 백산출판사 (정가 32,000원)\nISBN: 979-11-5664-512-2\n\n수업 때 가볍게 밑줄 몇 줄만 긋고 거의 새 책처럼 보관했습니다. 모서리 구김 없이 깔끔해요!',
  },
  {
    isbn: '9788968484698',
    title: 'C++ 하이퍼 프로그래밍 전공서적 (필기 없음)',
    publisher: '한빛아카데미',
    originalPrice: 34000,
    suggestedPrice: 15000,
    category: '전공서적',
    tags: ['#컴정', '#1학년전공'],
    description:
      '출판사: 한빛아카데미 (정가 34,000원)\nISBN: 978-89-6848-469-8\n\n컴퓨터정보과 1학년 C++ 전공 수업 필수 교재입니다. 필기 전혀 없고 제본 상태 깨끗합니다.',
  },
  {
    isbn: '9788965423997',
    title: '토익 정기시험 대비서 RC/LC 실전서 (인하공전)',
    publisher: '해커스어학연구소',
    originalPrice: 24800,
    suggestedPrice: 12000,
    category: '전공서적',
    tags: ['#졸업인증', '#항공경영'],
    description:
      '출판사: 해커스어학연구소 (정가 24,800원)\nISBN: 978-89-6542-399-7\n\n인하공전 졸업인증 토익 대비용으로 구매했던 교재입니다. 문제 풀이 흔적 없이 새 책 수준입니다.',
  },
];

export const INITIAL_LISTINGS: Listing[] = [
  {
    id: 'sample-1',
    title: '항공정비과 공학 계산기 (카시오 fx-991EX)',
    price_krw: 25000,
    is_free: false,
    category: '실습 기자재/노트북',
    department_tags: ['#항공기계', '#공학계산기', '#실습필수'],
    description:
      '항공기계·항공정비 전공시험 및 기사 자격증 시험 허용 기종입니다! 액정 기스 전혀 없고 작동 100% 정상입니다. 7호관 앞이나 학생회관 로비에서 공강 시간에 직거래 가능해요.',
    seller_name: '박항공',
    seller_dept_year: '항공기계 22학번',
    manner_gpa: 4.46,
    campus_zone: '7호관 앞',
    preferred_spots: ['7호관 앞', '학생회관'],
    available_break_only: true,
    urgency_badge: '⚡ 마감 임박! 중간고사 대비 필수템 — 현재 4명의 학우가 관심 등록 중!',
    likes_count: 12,
    status: '판매중',
    image_url: '/src/assets/images/listing_calculator_1796113210202.jpg',
    image_urls: [
      '/src/assets/images/listing_calculator_1796113210202.jpg',
      '/src/assets/images/listing_micrometer_1796113211214.jpg',
    ],
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'sample-2',
    title: '컴퓨터정보과 C++ 전공서적',
    price_krw: 15000,
    is_free: false,
    category: '전공서적',
    department_tags: ['#컴정', '#C++', '#필기없음'],
    description:
      '컴정과 C++ 프로그래밍 수업에서 사용한 전공 원서·교재입니다. 표지 모서리 구김 없이 깔끔하고 내부 필기 흔적 거의 없습니다. 도서관 로비에서 편하게 받아가세요.',
    seller_name: '인하보라돌이',
    seller_dept_year: '컴정 22학번',
    manner_gpa: 4.42,
    campus_zone: '도서관 로비',
    preferred_spots: ['도서관', '학생회관'],
    available_break_only: true,
    urgency_badge: null,
    likes_count: 8,
    status: '거래완료',
    image_url: '/src/assets/images/listing_cpp_book_1796113210946.jpg',
    image_urls: ['/src/assets/images/listing_cpp_book_1796113210946.jpg'],
    created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  },
  {
    id: 'sample-3',
    title: '2024 새내기용 과잠 L사이즈',
    price_krw: 35000,
    is_free: false,
    category: '과잠/실습복',
    department_tags: ['#실내건축', '#과잠', '#L사이즈'],
    description:
      '작년 봄에 딱 3번 착용하고 드라이클리닝 후 보관만 해둔 L사이즈 과잠입니다. 소매 시보리 늘어나지 않았고 오염 전혀 없어요. 학생회관 앞에서 입어보고 결정하셔도 됩니다.',
    seller_name: '최건축',
    seller_dept_year: '실내건축 21학번',
    manner_gpa: 4.38,
    campus_zone: '학생회관',
    preferred_spots: ['학생회관', '후문 문화의거리'],
    available_break_only: true,
    urgency_badge: '✨ 3회 미만 착용 최상급 컨디션 — 빠른 거래 시 에눌 가능',
    likes_count: 15,
    status: '판매중',
    image_url: '/src/assets/images/listing_varsity_jacket_1796113211109.jpg',
    image_urls: ['/src/assets/images/listing_varsity_jacket_1796113211109.jpg'],
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: 'sample-4',
    title: '인하공전 기계과 2학기 실습 정밀 계측기 풀세트 (상태 A급)',
    price_krw: 38000,
    is_free: false,
    category: '실습 기자재/노트북',
    department_tags: ['#기계과', '#정밀측정', '#실습키트'],
    description:
      '정밀측정 및 기계가공 실습 때 꼭 필요한 마이크로미터 + 버니어 캘리퍼스 정품 풀세트입니다. 케이스 및 영점 조정 렌치 모두 포함되어 있으며 A+ 학점 받고 졸업하면서 후배 학우에게 저렴히 넘깁니다.',
    seller_name: '김인하',
    seller_dept_year: '기계과 21학번',
    manner_gpa: 4.45,
    campus_zone: '학생회관',
    preferred_spots: ['학생회관', '7호관 앞'],
    available_break_only: true,
    urgency_badge: '⚡ 마감 임박! 2학기 정밀측정 실습 필수품 — 현재 5명의 학우가 관심 등록 중!',
    likes_count: 21,
    status: '판매중',
    image_url: '/src/assets/images/listing_micrometer_1796113211214.jpg',
    image_urls: [
      '/src/assets/images/listing_micrometer_1796113211214.jpg',
      '/src/assets/images/listing_calculator_1796113210202.jpg',
    ],
    created_at: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
  },
  {
    id: 'sample-5',
    title: '토익 정기시험 대비서 (인하공전)',
    price_krw: 12000,
    is_free: false,
    category: '전공서적',
    department_tags: ['#항공경영', '#토익', '#졸업인증'],
    description:
      '졸업 인증 및 항공사 취업 준비용으로 산 토익 정기시험 대비서입니다. 답안지 마킹 없이 깨끗하고 MP3 음원 QR도 그대로 살아있습니다.',
    seller_name: '이*진',
    seller_dept_year: '23학번 항공경영',
    manner_gpa: 4.48,
    campus_zone: '학생회관',
    preferred_spots: ['학생회관', '도서관'],
    available_break_only: true,
    urgency_badge: null,
    likes_count: 9,
    status: '예약중',
    image_url: '/src/assets/images/listing_toeic_book_1796113211882.jpg',
    image_urls: ['/src/assets/images/listing_toeic_book_1796113211882.jpg'],
    created_at: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
  },
  {
    id: 'sample-6',
    title: '[무료나눔] 자취방 LED 스탠드 & 멀티탭 4구 세트',
    price_krw: 0,
    is_free: true,
    category: '자취용품',
    department_tags: ['#후문원룸', '#무료나눔', '#자취생'],
    description:
      '후문 자취방 이사하면서 상태 좋은 학습용 LED 스탠드랑 4구 개별스위치 멀티탭 같이 나눔합니다. 시험기간 밤샘 공부할 때 눈 안 피로하고 정말 좋아요. 후문 문화의거리나 정문 앞에서 드려요!',
    seller_name: '정유진',
    seller_dept_year: '항공운항 23학번',
    manner_gpa: 4.5,
    campus_zone: '후문 문화의거리',
    preferred_spots: ['후문 문화의거리', '캠퍼스 정문 버스정류장 앞'],
    available_break_only: false,
    urgency_badge: '🎁 무료나눔 — 선착순 1명 공강 시간 바로 전달 가능!',
    likes_count: 27,
    status: '판매중',
    image_url: '/src/assets/images/listing_toeic_book_1796113211882.jpg',
    image_urls: ['/src/assets/images/listing_toeic_book_1796113211882.jpg'],
    created_at: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
];

export const INITIAL_USER_PROFILE: UserProfile = {
  name: '인하보라돌이',
  deptYear: '컴퓨터정보과 22학번',
  email: '202244012@itc.ac.kr',
  avatarUrl: '',
  mannerGpa: 4.42,
  punctualityRate: 100,
  responseTimeText: '5분 이내',
  positiveRate: 98,
  verifiedMethod: 'webmail',
};

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'thread-toeic',
    listingId: 'sample-5',
    listingTitle: '토익 정기시험 대비서 (인하공전)',
    listingPriceKrw: 12000,
    listingIsFree: false,
    listingImageUrl: '/src/assets/images/listing_toeic_book_1796113211882.jpg',
    listingStatus: '예약중',
    partnerName: '이*진',
    partnerDeptYear: '23학번 항공경영',
    partnerMannerBadge: '매너 A+ 인증 학우',
    selectedSpot: '학생회관 1층 로비 안내데스크 앞',
    matchedBreakTime: '이번 주 수요일 13:00~14:00 (학관 로비 앞)',
    isConfirmed: true,
    isLockerRequested: false,
    messages: [
      {
        id: 'm1',
        sender: 'other',
        text: '학우님 안녕하세요! 수요일 3교시 끝나고 학관 1층에서 바로 뵐 수 있을까요?',
        timestamp: '12:14',
      },
      {
        id: 'm2',
        sender: 'me',
        text: '네 좋습니다! 그때 1층 로비 소파 앞에서 봬요 :)',
        timestamp: '12:16',
      },
      {
        id: 'm3',
        sender: 'system',
        text: '🔔 약속이 확정되었습니다. 거래 10분 전 알림을 보내드립니다.',
        timestamp: '12:16',
      },
    ],
  },
];

export const MANNER_REVIEW_TAGS = [
  { tag: '#공강시간_칼약속', count: 28, highlight: true },
  { tag: '#친절한_설명', count: 22, highlight: true },
  { tag: '#전공교재_새책수준', count: 19, highlight: false },
  { tag: '#물품상태_정직해요', count: 15, highlight: false },
];
