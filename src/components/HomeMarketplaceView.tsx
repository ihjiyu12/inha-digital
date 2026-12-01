import React, { useEffect, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { Listing } from '../types';
import { CATEGORY_OPTIONS, LIVE_TICKER_ITEMS } from '../data/sampleData';
import { ResilientImage } from './ResilientImage';

interface HomeMarketplaceViewProps {
  listings: Listing[];
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  onSelectListing: (id: string) => void;
  selectedCategory: string;
  onChangeCategory: (cat: string) => void;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
}

const CAMPUS_ZONES = ['인하공전 캠퍼스', '학생회관 일대', '7호관·실습동', '도서관·후문'];

export const HomeMarketplaceView: React.FC<HomeMarketplaceViewProps> = ({
  listings,
  likedIds,
  onToggleLike,
  onSelectListing,
  selectedCategory,
  onChangeCategory,
  searchQuery,
  onChangeSearchQuery,
}) => {
  const [selectedZone, setSelectedZone] = useState(CAMPUS_ZONES[0]);
  const [isZoneMenuOpen, setIsZoneMenuOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [tickerIndex, setTickerIndex] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [focusSearch, setFocusSearch] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % LIVE_TICKER_ITEMS.length);
    }, 4500);
    return () => window.clearInterval(interval);
  }, []);

  const filteredListings = listings
    .filter((item) => {
      if (selectedCategory !== '전체' && item.category !== selectedCategory) {
        return false;
      }
      if (selectedZone !== '인하공전 캠퍼스') {
        const zoneKeyword = selectedZone.split('·')[0].replace(' 일대', '');
        const matchZone =
          item.campus_zone.includes(zoneKeyword) ||
          item.preferred_spots.some((s) => s.includes(zoneKeyword));
        if (!matchZone) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = [
          item.title,
          item.description,
          item.seller_dept_year,
          item.campus_zone,
          ...item.department_tags,
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'popular') {
        return b.likes_count - a.likes_count;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div className="pb-24">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 pt-3 pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsZoneMenuOpen((prev) => !prev)}
                className="flex items-center gap-1 text-[17px] font-extrabold text-slate-900 tracking-tight whitespace-nowrap cursor-pointer min-h-[40px]"
              >
                <span>{selectedZone}</span>
                <ChevronDown className="w-4 h-4 text-slate-600" />
              </button>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold whitespace-nowrap">
                반경 1km
              </span>

              {isZoneMenuOpen && (
                <div className="absolute left-0 top-11 w-48 rounded-2xl bg-white shadow-xl border border-slate-100 py-1.5 z-40">
                  {CAMPUS_ZONES.map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => {
                        setSelectedZone(zone);
                        setIsZoneMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        selectedZone === zone
                          ? 'bg-[#EEF0FF] text-[#4F46E5]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {zone}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setFocusSearch(true);
                  document.getElementById('home-search-input')?.focus();
                }}
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="검색하기"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setIsNotificationsOpen((prev) => !prev)}
                className="relative w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="알림"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF5A36] ring-2 ring-white" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-2.5">
            <div
              className={`flex items-center gap-2.5 rounded-xl bg-[#F2F4F8] px-3.5 h-11 border transition-colors ${
                focusSearch ? 'border-[#4F46E5] bg-white' : 'border-transparent'
              }`}
            >
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="home-search-input"
                type="text"
                value={searchQuery}
                onFocus={() => setFocusSearch(true)}
                onBlur={() => setFocusSearch(false)}
                onChange={(e) => onChangeSearchQuery(e.target.value)}
                placeholder="전공 교재명, 실습복, 기자재를 검색해보세요"
                className="flex-1 bg-transparent text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none min-w-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onChangeSearchQuery('')}
                  className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center hover:bg-slate-300"
                  aria-label="검색어 지우기"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-3.5 space-y-4">
        {/* Live Transaction Ticker Banner */}
        <div className="rounded-xl bg-[#4F46E5] text-white px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm shadow-indigo-500/20">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A36] shrink-0" />
          <p className="text-[12.5px] font-semibold truncate">{LIVE_TICKER_ITEMS[tickerIndex]}</p>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {CATEGORY_OPTIONS.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChangeCategory(cat.id)}
                className={`h-9 px-3.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Section Header & Sort */}
        <div className="flex items-center justify-between pt-1">
          <h2 className="text-[16px] font-extrabold text-slate-900 tracking-tight">
            캠퍼스 방금 올라온 매물
          </h2>
          <button
            type="button"
            onClick={() => setSortBy((prev) => (prev === 'latest' ? 'popular' : 'latest'))}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer py-1 px-2 rounded-lg"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{sortBy === 'popular' ? '인기순' : '최신순'}</span>
          </button>
        </div>

        {/* 2-Column Mobile / 3-4 Column Desktop Grid */}
        {filteredListings.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-100">
            <p className="text-sm font-semibold text-slate-700">
              조건에 맞는 캠퍼스 매물이 없습니다.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              검색어나 카테고리 필터를 초기화해보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                onChangeCategory('전체');
                onChangeSearchQuery('');
                setSelectedZone(CAMPUS_ZONES[0]);
              }}
              className="mt-4 h-10 px-4 rounded-xl bg-[#EEF0FF] text-[#4F46E5] text-xs font-bold hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              전체 매물 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {filteredListings.map((item) => {
              const isLiked = likedIds.has(item.id);
              return (
                <article
                  key={item.id}
                  onClick={() => onSelectListing(item.id)}
                  className="bg-white rounded-2xl overflow-hidden shadow-2xs border border-slate-100 hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <ResilientImage
                      src={item.image_url || item.image_urls[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      fallbackLabel={item.title}
                    />
                    {item.status !== '판매중' && (
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[11px] font-bold shadow-xs ${
                          item.status === '예약중'
                            ? 'bg-[#FF5A36] text-white'
                            : 'bg-slate-900/80 text-white'
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#EEF0FF] text-[#4F46E5] text-[10.5px] font-bold">
                        {item.seller_dept_year}
                      </span>
                      <h3 className="mt-1.5 text-[13.5px] font-bold text-slate-900 leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                    </div>

                    <div className="mt-2.5">
                      <p className="text-[14.5px] font-extrabold text-slate-900 tabular-nums">
                        {item.is_free ? (
                          <span className="text-[#FF5A36]">무료나눔</span>
                        ) : (
                          `KRW ${item.price_krw.toLocaleString()}`
                        )}
                      </p>

                      <div className="mt-2 flex items-center justify-between text-[11.5px] text-slate-500">
                        <span className="inline-flex items-center gap-1 truncate max-w-[70%]">
                          <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                          <span className="truncate">{item.campus_zone}</span>
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLike(item.id);
                          }}
                          className="inline-flex items-center gap-1 py-1 px-1.5 -mr-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                          aria-label={`찜하기 ${item.likes_count}개`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 transition-colors ${
                              isLiked
                                ? 'fill-[#FF5A36] text-[#FF5A36]'
                                : 'text-[#FF5A36]'
                            }`}
                          />
                          <span className="font-semibold text-slate-600 tabular-nums">
                            {item.likes_count}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Notifications Drawer */}
      {isNotificationsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-end bg-black/40 backdrop-blur-xs p-4"
          onClick={() => setIsNotificationsOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl mt-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-slate-900">캠퍼스 알림</h3>
              <button
                type="button"
                onClick={() => setIsNotificationsOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-[#EEF0FF]/70">
                <p className="font-bold text-[#4F46E5]">🔔 공강 거래 약속 알림</p>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  이번 주 수요일 13:00 학생회관 1층 로비에서 '토익 정기시험 대비서' 거래가 예정되어 있습니다.
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50">
                <p className="font-bold text-slate-800">⚡ 관심 키워드 새 매물</p>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  항공정비과 공학 계산기 매물이 7호관 앞 직거래 조건으로 방금 올라왔습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
