import React, { useRef, useState } from 'react';
import { BadgeCheck, Camera, ChevronDown, Heart, Settings, X } from 'lucide-react';
import type { Listing, ListingStatus, UserProfile } from '../types';
import { MANNER_REVIEW_TAGS } from '../data/sampleData';
import { ResilientImage } from './ResilientImage';
import { CameraModal } from './CameraModal';
import { fileToCompressedDataUrl } from '../lib/supabase';

interface MyCampusProfileViewProps {
  profile: UserProfile;
  listings: Listing[];
  likedIds: Set<string>;
  purchasedIds: Set<string>;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSelectListing: (id: string) => void;
  onUpdateListingStatus: (id: string, status: ListingStatus) => void;
  onToggleLike: (id: string) => void;
  onResetOnboarding: () => void;
}

export const MyCampusProfileView: React.FC<MyCampusProfileViewProps> = ({
  profile,
  listings,
  likedIds,
  purchasedIds,
  onUpdateProfile,
  onSelectListing,
  onUpdateListingStatus,
  onToggleLike,
  onResetOnboarding,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'selling' | 'buying' | 'liked'>('selling');
  const [isAvatarSheetOpen, setIsAvatarSheetOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editDeptYear, setEditDeptYear] = useState(profile.deptYear);

  const avatarFileRef = useRef<HTMLInputElement | null>(null);

  const mySellingListings = listings.filter(
    (l) => l.seller_name === profile.name || l.seller_dept_year.includes('컴정'),
  );
  const myBuyingListings = listings.filter(
    (l) => purchasedIds.has(l.id) || (l.status === '예약중' && l.seller_name !== profile.name),
  );
  const myLikedListings = listings.filter((l) => likedIds.has(l.id));

  const gpaPct = Math.min(100, Math.round((profile.mannerGpa / 4.5) * 100));

  const handleAvatarFile = async (file: File) => {
    const dataUrl = await fileToCompressedDataUrl(file, 480);
    onUpdateProfile({ avatarUrl: dataUrl });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: editName.trim() || profile.name,
      deptYear: editDeptYear.trim() || profile.deptYear,
    });
    setIsSettingsOpen(false);
  };

  const currentList =
    activeSubTab === 'selling'
      ? mySellingListings
      : activeSubTab === 'buying'
        ? myBuyingListings
        : myLikedListings;

  return (
    <div className="pb-24">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-[18px] font-extrabold text-slate-900">마이캠퍼스</h1>
          <button
            type="button"
            onClick={() => {
              setEditName(profile.name);
              setEditDeptYear(profile.deptYear);
              setIsSettingsOpen(true);
            }}
            className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="프로필 설정"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-3.5">
        {/* Profile Header Card */}
        <section className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-100 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsAvatarSheetOpen(true)}
            className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#EEF0FF] to-indigo-100 border border-indigo-100 flex items-center justify-center shrink-0 cursor-pointer group"
            aria-label="프로필 사진 변경"
          >
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-xl font-extrabold text-[#4F46E5]">
                {profile.name.slice(0, 1)}
              </span>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#4F46E5] text-white flex items-center justify-center ring-2 ring-white shadow-xs">
              <BadgeCheck className="w-3.5 h-3.5" />
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[20px] font-extrabold text-slate-900 truncate">
                {profile.name}
              </h2>
              <button
                type="button"
                onClick={() => setIsAvatarSheetOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#4F46E5] cursor-pointer shrink-0"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>사진 변경</span>
              </button>
            </div>
            <div className="mt-1.5 inline-block px-3 py-1 rounded-2xl bg-[#EEF0FF] text-[#4338CA] text-[12px] font-bold leading-snug">
              인하공업전문대학 {profile.deptYear} (웹메일 인증 완료)
            </div>
          </div>
        </section>

        {/* Manner GPA Card */}
        <section className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold text-slate-700">매너학점 (Manner GPA)</span>
            <span className="px-2.5 py-1 rounded-full bg-[#FFF1EE] text-[#FF5A36] text-[11px] font-extrabold whitespace-nowrap">
              최우수 동문 A+ 등급
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-[32px] font-extrabold text-slate-900 font-mono-num tracking-tight">
              {profile.mannerGpa.toFixed(2)}
            </span>
            <span className="text-base font-bold text-slate-400 font-mono-num">/ 4.5</span>
          </div>

          <div className="mt-2.5 h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4F46E5]"
              style={{ width: `${gpaPct}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-[#F6F7FB] py-3 px-2 text-center">
              <p className="text-[11px] font-semibold text-slate-500">시간 약속 엄수율</p>
              <p className="mt-1 text-[14px] font-extrabold text-[#4F46E5] tabular-nums">
                {profile.punctualityRate}%
              </p>
            </div>
            <div className="rounded-2xl bg-[#F6F7FB] py-3 px-2 text-center">
              <p className="text-[11px] font-semibold text-slate-500">응답 속도</p>
              <p className="mt-1 text-[14px] font-extrabold text-[#4F46E5]">
                {profile.responseTimeText}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F6F7FB] py-3 px-2 text-center">
              <p className="text-[11px] font-semibold text-slate-500">매너 평가</p>
              <p className="mt-1 text-[14px] font-extrabold text-[#4F46E5] tabular-nums">
                긍정 {profile.positiveRate}%
              </p>
            </div>
          </div>
        </section>

        {/* Manner Review Tags Card */}
        <section className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-100">
          <h3 className="text-[15px] font-extrabold text-slate-900 mb-3">
            학우들의 실제 매너 후기
          </h3>
          <div className="flex flex-wrap gap-2">
            {MANNER_REVIEW_TAGS.map((item) => (
              <span
                key={item.tag}
                className={`px-3 py-1.5 rounded-full text-[12.5px] font-bold tabular-nums ${
                  item.highlight
                    ? 'bg-[#EEF0FF] text-[#4F46E5]'
                    : 'bg-[#F3F5F9] text-slate-700'
                }`}
              >
                {item.tag} {item.count}
              </span>
            ))}
          </div>
        </section>

        {/* Activity List Tabs */}
        <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xs border border-slate-100">
          <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#F2F4F8] gap-1">
            <button
              type="button"
              onClick={() => setActiveSubTab('selling')}
              className={`h-10 rounded-xl text-[12.5px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                activeSubTab === 'selling'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              판매 내역 ({mySellingListings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('buying')}
              className={`h-10 rounded-xl text-[12.5px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                activeSubTab === 'buying'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              구매 내역 ({myBuyingListings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('liked')}
              className={`h-10 rounded-xl text-[12.5px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                activeSubTab === 'liked'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              관심 목록 ({myLikedListings.length})
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {currentList.length === 0 ? (
              <p className="py-8 text-center text-xs font-medium text-slate-400">
                해당 내역에 등록된 물품이 아직 없습니다.
              </p>
            ) : (
              currentList.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectListing(item.id)}
                  className="p-3 rounded-2xl border border-slate-100 hover:border-indigo-100 bg-white flex items-center justify-between gap-3 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <ResilientImage
                        src={item.image_url || item.image_urls[0]}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-extrabold text-slate-900 truncate">
                        {item.title}
                      </p>
                      <p className="text-[12px] text-slate-500 mt-0.5 tabular-nums">
                        {item.is_free ? '무료나눔' : `${item.price_krw.toLocaleString()}원`} ·{' '}
                        {item.campus_zone}
                      </p>
                    </div>
                  </div>

                  {activeSubTab === 'selling' ? (
                    <div
                      className="relative shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={item.status}
                        onChange={(e) =>
                          onUpdateListingStatus(item.id, e.target.value as ListingStatus)
                        }
                        aria-label={`${item.title} 거래 상태 변경`}
                        className={`h-8 pl-2.5 pr-6 rounded-full text-[11px] font-extrabold appearance-none cursor-pointer focus:outline-none ${
                          item.status === '거래완료'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.status === '예약중'
                              ? 'bg-[#FFF1EE] text-[#FF5A36]'
                              : 'bg-[#EEF0FF] text-[#4F46E5]'
                        }`}
                      >
                        <option value="판매중">판매중</option>
                        <option value="예약중">예약중</option>
                        <option value="거래완료">거래완료</option>
                      </select>
                      <ChevronDown className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                    </div>
                  ) : activeSubTab === 'liked' ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(item.id);
                      }}
                      className="w-9 h-9 rounded-full bg-rose-50 text-[#FF5A36] flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label="관심 해제"
                    >
                      <Heart className="w-4 h-4 fill-[#FF5A36]" />
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-[#FFF1EE] text-[#FF5A36] text-[11px] font-extrabold shrink-0">
                      {item.status}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      <input
        ref={avatarFileRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleAvatarFile(file);
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Avatar Choice Modal */}
      {isAvatarSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsAvatarSheetOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-2.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-extrabold text-slate-900 mb-2">프로필 사진 변경</h3>
            <button
              type="button"
              onClick={() => {
                setIsAvatarSheetOpen(false);
                setIsCameraOpen(true);
              }}
              className="w-full h-12 rounded-2xl bg-[#EEF0FF] text-[#4F46E5] font-bold text-sm cursor-pointer"
            >
              카메라로 직접 촬영하기
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAvatarSheetOpen(false);
                avatarFileRef.current?.click();
              }}
              className="w-full h-12 rounded-2xl border border-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
            >
              앨범에서 선택하기
            </button>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setIsSettingsOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">캠퍼스 계정 설정</h3>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">닉네임</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 rounded-xl bg-slate-100 px-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">학과 및 학번</label>
                <input
                  type="text"
                  value={editDeptYear}
                  onChange={(e) => setEditDeptYear(e.target.value)}
                  className="w-full h-11 rounded-xl bg-slate-100 px-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#4F46E5] text-white font-bold text-sm hover:bg-[#4338CA] cursor-pointer"
              >
                저장하기
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(false);
                  onResetOnboarding();
                }}
                className="w-full h-11 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                동문 인증 화면(온보딩) 다시 보기
              </button>
            </div>
          </div>
        </div>
      )}

      <CameraModal
        isOpen={isCameraOpen}
        title="프로필 사진 촬영"
        onClose={() => setIsCameraOpen(false)}
        onCaptureFile={handleAvatarFile}
      />
    </div>
  );
};
