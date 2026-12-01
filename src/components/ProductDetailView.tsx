import React, { useState } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Share2,
  Star,
} from 'lucide-react';
import type { Listing } from '../types';
import { SAFE_SPOTS } from '../data/sampleData';
import { ResilientImage } from './ResilientImage';

interface ProductDetailViewProps {
  listing: Listing;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  onBack: () => void;
  onStartChat: (listing: Listing, selectedSpot: string) => void;
  onReserveSafeTrade: (listing: Listing, selectedSpot: string) => void;
  onNotify: (msg: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  listing,
  isLiked,
  onToggleLike,
  onBack,
  onStartChat,
  onReserveSafeTrade,
  onNotify,
}) => {
  const images =
    listing.image_urls.length > 0
      ? listing.image_urls
      : listing.image_url
        ? [listing.image_url]
        : [''];
  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedSpot, setSelectedSpot] = useState(SAFE_SPOTS[0].name);

  const gpaPct = Math.min(100, Math.round((listing.manner_gpa / 4.5) * 100));

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard may be restricted in iframe
    }
    onNotify('상품 링크가 복사되었습니다. 학우에게 공유해보세요!');
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-28">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="뒤로 가기"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-[15px] font-bold text-slate-900">상품 상세</h1>
          <button
            type="button"
            onClick={handleShare}
            className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="공유하기"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto lg:grid lg:grid-cols-12 lg:gap-6 lg:px-4 lg:pt-6">
        {/* Image Carousel */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] sm:aspect-square lg:rounded-3xl overflow-hidden bg-slate-100">
            <ResilientImage
              src={images[slideIdx]}
              alt={`${listing.title} 사진 ${slideIdx + 1}`}
              className="w-full h-full object-cover"
              fallbackLabel={listing.title}
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + images.length) % images.length)
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-xs hover:bg-black/60 cursor-pointer"
                  aria-label="이전 사진"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center backdrop-blur-xs hover:bg-black/60 cursor-pointer"
                  aria-label="다음 사진"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-xs">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === slideIdx ? 'bg-white w-4' : 'bg-white/50'
                      }`}
                      aria-label={`${idx + 1}번 사진 보기`}
                    />
                  ))}
                </div>
              </>
            )}

            {listing.status !== '판매중' && (
              <span
                className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold shadow-sm ${
                  listing.status === '예약중'
                    ? 'bg-[#FF5A36] text-white'
                    : 'bg-slate-900/85 text-white'
                }`}
              >
                {listing.status}
              </span>
            )}
          </div>
        </div>

        {/* Details & Safe Spots */}
        <div className="lg:col-span-6 px-4 lg:px-0 -mt-3 lg:mt-0 space-y-3.5 relative z-10">
          {/* Seller Profile Card */}
          <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xs border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#EEF0FF] to-indigo-100 border border-indigo-100 flex items-center justify-center text-[#4F46E5] font-extrabold text-base shrink-0">
                {listing.seller_name.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-extrabold text-slate-900 truncate">
                  {listing.seller_dept_year} {listing.seller_name}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#4F46E5]">
                  <BadgeCheck className="w-3.5 h-3.5 fill-[#4F46E5] text-white" />
                  인하공전 정식 인증 마크
                </p>
              </div>
            </div>

            <div className="mt-3.5 rounded-2xl bg-[#F6F7FB] p-3.5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-500">매너학점</span>
                <span className="inline-flex items-center gap-1 font-extrabold text-[#4F46E5] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#4F46E5] text-[#4F46E5]" />
                  A+ ({listing.manner_gpa.toFixed(2)} / 4.5)
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#4F46E5] transition-all"
                  style={{ width: `${gpaPct}%` }}
                />
              </div>
            </div>
          </section>

          {/* Product Details Card */}
          <section className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-100">
            {listing.urgency_badge && (
              <div className="mb-3.5 rounded-xl bg-[#FFF1EE] px-3.5 py-2.5 text-[12px] font-bold text-[#E14320] leading-snug">
                {listing.urgency_badge}
              </div>
            )}

            <h2 className="text-[19px] font-extrabold text-slate-900 leading-snug text-balance">
              {listing.title}
            </h2>

            <div className="mt-2.5 flex items-baseline gap-2.5 flex-wrap">
              <span className="text-[24px] font-extrabold text-slate-900 tabular-nums">
                {listing.is_free ? '무료나눔' : `${listing.price_krw.toLocaleString()}원`}
              </span>
              {!listing.is_free && (
                <span className="text-[12.5px] font-bold text-[#FF5A36]">
                  (정가 대비 약 60% 절약)
                </span>
              )}
            </div>

            <p className="mt-3.5 text-[13.5px] text-slate-600 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {listing.department_tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-[11.5px] font-semibold"
                >
                  {tag.startsWith('#') ? tag : `#${tag}`}
                </span>
              ))}
              {listing.available_break_only && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11.5px] font-semibold">
                  <Clock className="w-3 h-3" />
                  공강/수업 전후 거래 가능
                </span>
              )}
            </div>
          </section>

          {/* Safe Spot Selection Card */}
          <section className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-100">
            <h3 className="text-[14.5px] font-extrabold text-slate-900">
              🏫 인하공전 공식 안전거래 안심 스팟 선택
            </h3>
            <p className="mt-1 text-[12px] text-slate-500 leading-relaxed">
              학우들의 94%가 주간 CCTV가 완비된 아래 장소에서 안전하게 만납니다.
            </p>

            <div className="mt-3.5 space-y-2.5">
              {SAFE_SPOTS.map((spot) => {
                const isSelected = selectedSpot === spot.name;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedSpot(spot.name)}
                    className={`w-full min-h-[48px] px-3.5 py-3 rounded-2xl border flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#4F46E5] bg-[#EEF0FF]/45 ring-1 ring-[#4F46E5]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-[#4F46E5]' : 'border-slate-300'
                        }`}
                      >
                        {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />}
                      </span>
                      <span
                        className={`text-[13px] font-bold truncate ${
                          isSelected ? 'text-[#4338CA]' : 'text-slate-700'
                        }`}
                      >
                        {spot.name}
                      </span>
                    </div>

                    {spot.popular && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#4F46E5] text-white text-[10.5px] font-bold whitespace-nowrap shrink-0">
                        가장 인기
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Bottom Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleLike(listing.id)}
            className="w-12 h-12 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
            aria-label="관심 매물 찜하기"
          >
            <Heart
              className={`w-5 h-5 ${
                isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-[#FF5A36]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => onStartChat(listing, selectedSpot)}
            className="flex-1 h-12 rounded-xl border-[1.5px] border-[#4F46E5] bg-white text-[#4F46E5] font-extrabold text-sm hover:bg-[#EEF0FF]/50 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
          >
            1:1 공강 채팅
          </button>

          <button
            type="button"
            onClick={() => onReserveSafeTrade(listing, selectedSpot)}
            className="flex-[1.2] h-12 rounded-xl bg-[#FF5A36] hover:bg-[#EA4926] active:scale-[0.99] text-white font-extrabold text-sm shadow-md shadow-orange-500/20 transition-all cursor-pointer whitespace-nowrap"
          >
            {listing.status === '예약중' ? '예약중 · 채팅 이동' : '안전거래 예약하기'}
          </button>
        </div>
      </div>
    </div>
  );
};
