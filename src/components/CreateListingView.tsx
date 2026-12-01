import React, { useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ImagePlus,
  Loader2,
  ScanBarcode,
  Sparkles,
  X,
} from 'lucide-react';
import type { Listing, UserProfile } from '../types';
import { PREFERRED_SPOT_CHIPS, SAMPLE_ISBN_BOOKS } from '../data/sampleData';
import { createListingInSupabase, uploadListingImage } from '../lib/supabase';
import { CameraModal } from './CameraModal';

interface SelectedPhoto {
  id: string;
  file?: File;
  previewUrl: string;
}

interface CreateListingViewProps {
  userProfile: UserProfile;
  onClose: () => void;
  onCreated: (listing: Listing, persistedToDb: boolean) => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES = ['전공서적', '실습 기자재/노트북', '자취용품', '과잠/실습복', '기타'];

export const CreateListingView: React.FC<CreateListingViewProps> = ({
  userProfile,
  onClose,
  onCreated,
  onNotify,
}) => {
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('전공서적');
  const [tags, setTags] = useState<string[]>(['#항공운항과', '#2학년실습']);
  const [newTagInput, setNewTagInput] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [priceInput, setPriceInput] = useState('18,000');
  const [isFree, setIsFree] = useState(false);
  const [description, setDescription] = useState('');
  const [selectedSpots, setSelectedSpots] = useState<string[]>(['학생회관', '7호관 앞']);
  const [availableBreakOnly, setAvailableBreakOnly] = useState(true);

  const [isPhotoChoiceOpen, setIsPhotoChoiceOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isIsbnModalOpen, setIsIsbnModalOpen] = useState(false);
  const [isbnInput, setIsbnInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const addFiles = (files: FileList | File[]) => {
    const fileArr = Array.from(files);
    const remaining = 10 - photos.length;
    if (remaining <= 0) {
      onNotify('사진은 최대 10장까지 첨부할 수 있습니다.');
      return;
    }

    const toAdd = fileArr.slice(0, remaining).map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setPhotos((prev) => [...prev, ...toAdd]);
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handlePriceChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      setPriceInput('');
      return;
    }
    setPriceInput(Number(digits).toLocaleString());
  };

  const handleToggleFree = (checked: boolean) => {
    setIsFree(checked);
    if (checked) {
      setPriceInput('0');
    } else if (priceInput === '0' || !priceInput) {
      setPriceInput('18,000');
    }
  };

  const handleAddTag = () => {
    const trimmed = newTagInput.trim().replace(/^#+/, '');
    if (trimmed) {
      const formatted = `#${trimmed}`;
      if (!tags.includes(formatted)) {
        setTags((prev) => [...prev, formatted]);
      }
    }
    setNewTagInput('');
    setIsAddingTag(false);
  };

  const handleToggleSpot = (spot: string) => {
    setSelectedSpots((prev) => {
      if (prev.includes(spot)) {
        return prev.length > 1 ? prev.filter((s) => s !== spot) : prev;
      }
      return [...prev, spot];
    });
  };

  const applyIsbnBook = (book: (typeof SAMPLE_ISBN_BOOKS)[number]) => {
    setTitle(book.title);
    setCategory(book.category);
    setTags(book.tags);
    setIsFree(false);
    setPriceInput(book.suggestedPrice.toLocaleString());
    setDescription(book.description);
    setIsIsbnModalOpen(false);
    onNotify(`ISBN(${book.isbn}) 교재 정보가 자동으로 입력되었습니다!`);
  };

  const handleCustomIsbnLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = isbnInput.replace(/\D/g, '');
    if (!cleaned) {
      applyIsbnBook(SAMPLE_ISBN_BOOKS[0]);
      return;
    }
    const found =
      SAMPLE_ISBN_BOOKS.find((b) => b.isbn.includes(cleaned)) || {
        isbn: cleaned,
        title: `인하공전 전공 교재 (ISBN ${cleaned.slice(-4)})`,
        publisher: '인하출판사',
        originalPrice: 28000,
        suggestedPrice: 14000,
        category: '전공서적',
        tags: ['#전공서적', '#바코드인증'],
        description: `출판사: 인하출판사 (정가 28,000원)\nISBN: ${cleaned}\n\n깨끗하게 보관한 전공 교재입니다. 공강 시간 학생회관에서 직거래 가능합니다.`,
      };
    applyIsbnBook(found);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      onNotify('물품 제목을 입력해주세요.');
      return;
    }

    const numericPrice = isFree ? 0 : Number(priceInput.replace(/\D/g, '') || 0);
    if (!isFree && numericPrice <= 0) {
      onNotify('판매 가격을 입력하거나 무료나눔을 선택해주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      const uploadedUrls: string[] = [];
      for (const photo of photos) {
        if (photo.file) {
          const url = await uploadListingImage(photo.file);
          uploadedUrls.push(url);
        } else {
          uploadedUrls.push(photo.previewUrl);
        }
      }

      const fallbackImage = '/src/assets/images/listing_cpp_book_1796113210946.jpg';
      const primaryImage = uploadedUrls[0] || fallbackImage;

      const { listing, persistedToDb } = await createListingInSupabase({
        title: title.trim(),
        price_krw: numericPrice,
        is_free: isFree,
        category,
        department_tags: tags,
        description:
          description.trim() ||
          '인하공전 동문 직거래 매물입니다. 상태 양호하며 공강 시간 거래 가능합니다.',
        seller_name: userProfile.name,
        seller_dept_year: userProfile.deptYear.replace('컴퓨터정보과 ', '컴정 '),
        manner_gpa: userProfile.mannerGpa,
        campus_zone: selectedSpots[0] || '학생회관',
        preferred_spots: selectedSpots,
        available_break_only: availableBreakOnly,
        urgency_badge: null,
        likes_count: 0,
        status: '판매중',
        image_url: primaryImage,
        image_urls: uploadedUrls.length > 0 ? uploadedUrls : [primaryImage],
      });

      onCreated(listing, persistedToDb);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-6 h-6" />
          </button>
          <h1 className="text-[15.5px] font-extrabold text-slate-900">캠퍼스 물품 등록</h1>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="px-3 py-1.5 rounded-lg text-[15px] font-extrabold text-[#4F46E5] hover:bg-[#EEF0FF] disabled:opacity-50 transition-colors cursor-pointer inline-flex items-center gap-1"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{isSubmitting ? '등록중' : '완료'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-4 space-y-3.5">
        {/* Photo Upload & ISBN Scan Card */}
        <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xs border border-slate-100">
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={nativeCameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setIsPhotoChoiceOpen(true)}
              className="w-20 h-20 rounded-2xl border-2 border-dashed border-[#4F46E5]/60 bg-[#EEF0FF]/40 hover:bg-[#EEF0FF] flex flex-col items-center justify-center gap-1 text-[#4F46E5] shrink-0 transition-colors cursor-pointer"
            >
              <Camera className="w-6 h-6" />
              <span className="text-[11px] font-bold leading-tight text-center tabular-nums">
                사진 추가
                <br />({photos.length}/10)
              </span>
            </button>

            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0"
              >
                <img
                  src={photo.previewUrl}
                  alt={`등록 사진 ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-slate-900/80 text-white text-[9.5px] font-bold">
                    대표
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                  aria-label="사진 삭제"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsIsbnModalOpen(true)}
            className="mt-3.5 w-full h-12 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm shadow-indigo-500/20 transition-all cursor-pointer"
          >
            <ScanBarcode className="w-4 h-4" />
            <span>📷 전공서적 바코드(ISBN) 스캔</span>
          </button>

          <div className="mt-2 rounded-xl bg-[#EEF0FF]/70 py-2 px-3 text-center">
            <span className="text-[11.5px] font-semibold text-[#4338CA]">
              스캔 시 교재명 · 출판사 · 정가가 자동으로 입력됩니다
            </span>
          </div>
        </section>

        {/* Listing Details Card */}
        <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xs border border-slate-100 space-y-4">
          <div>
            <label htmlFor="listing-title" className="block text-[13px] font-bold text-slate-800 mb-2">
              제목
            </label>
            <input
              id="listing-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 항공운항과 기내서비스 실습 교재 (필기 없음)"
              className="w-full h-11 rounded-xl bg-[#F3F5F9] px-3.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white transition-all"
            />
          </div>

          <div>
            <label
              htmlFor="listing-category"
              className="block text-[13px] font-bold text-slate-800 mb-2"
            >
              카테고리
            </label>
            <div className="relative">
              <select
                id="listing-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 rounded-xl bg-[#F3F5F9] px-3.5 pr-10 text-[13.5px] font-semibold text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <span className="block text-[13px] font-bold text-slate-800 mb-2">연관 학과 태그</span>
            <div className="flex flex-wrap items-center gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-xs font-bold"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                    className="hover:text-indigo-900 cursor-pointer"
                    aria-label={`${tag} 태그 삭제`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}

              {isAddingTag ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddTag();
                  }}
                  className="inline-flex items-center gap-1"
                >
                  <input
                    type="text"
                    autoFocus
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onBlur={handleAddTag}
                    placeholder="학과/키워드"
                    className="w-28 h-8 px-2.5 rounded-full border border-[#4F46E5] text-xs focus:outline-none"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingTag(true)}
                  className="px-3 py-1.5 rounded-full border border-dashed border-slate-300 text-xs font-semibold text-slate-500 hover:border-[#4F46E5] hover:text-[#4F46E5] transition-colors cursor-pointer"
                >
                  + 태그 추가
                </button>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="listing-price" className="text-[13px] font-bold text-slate-800">
                판매 가격
              </label>
              <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFree}
                  onChange={(e) => handleToggleFree(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
                />
                <span>무료나눔</span>
              </label>
            </div>
            <div className="flex items-center rounded-xl bg-[#F3F5F9] px-3.5 h-11 focus-within:ring-2 focus-within:ring-[#4F46E5] focus-within:bg-white">
              <span className="text-xs font-extrabold text-slate-500 mr-3 shrink-0">KRW ₩</span>
              <input
                id="listing-price"
                type="text"
                inputMode="numeric"
                disabled={isFree}
                value={isFree ? '0 (무료나눔)' : priceInput}
                onChange={(e) => handlePriceChange(e.target.value)}
                className="flex-1 bg-transparent text-sm font-bold text-slate-900 tabular-nums focus:outline-none disabled:text-[#FF5A36]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="listing-desc" className="block text-[13px] font-bold text-slate-800 mb-2">
              상세 설명
            </label>
            <textarea
              id="listing-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="교재 필기 흔적, 모서리 구김, 실습복 사이즈 등 학우들이 궁금해할 상태를 자세히 적어주세요."
              className="w-full rounded-xl bg-[#F3F5F9] p-3.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white resize-none"
            />
          </div>
        </section>

        {/* Preferred Spots & Availability Card */}
        <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xs border border-slate-100 space-y-4">
          <div>
            <span className="block text-[13.5px] font-bold text-slate-900 mb-2.5">
              캠퍼스 내 희망 거래 장소 (다중 선택)
            </span>
            <div className="flex flex-wrap gap-2">
              {PREFERRED_SPOT_CHIPS.map((spot) => {
                const active = selectedSpots.includes(spot);
                return (
                  <button
                    key={spot}
                    type="button"
                    onClick={() => handleToggleSpot(spot)}
                    className={`h-9 px-4 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {spot}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            <div>
              <p className="text-[13.5px] font-bold text-slate-900">거래 가능 시간</p>
              <p className="text-[11.5px] text-slate-500 mt-0.5">
                수업 전후 및 공강 시간만 가능
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={availableBreakOnly}
              onClick={() => setAvailableBreakOnly((prev) => !prev)}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                availableBreakOnly ? 'bg-[#4F46E5]' : 'bg-slate-300'
              }`}
              aria-label="수업 전후 및 공강 시간만 가능 토글"
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                  availableBreakOnly ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>
      </main>

      {/* Photo Source Choice Bottom Sheet */}
      {isPhotoChoiceOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsPhotoChoiceOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-3 sm:hidden" />
            <h3 className="text-sm font-extrabold text-slate-900 px-1 mb-2">
              물품 사진 추가 (최대 10장)
            </h3>

            <button
              type="button"
              onClick={() => {
                setIsPhotoChoiceOpen(false);
                setIsCameraOpen(true);
              }}
              className="w-full h-12 rounded-2xl bg-[#EEF0FF] hover:bg-indigo-100 text-[#4F46E5] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>카메라로 직접 촬영하기 (웹캠/실시간)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPhotoChoiceOpen(false);
                nativeCameraInputRef.current?.click();
              }}
              className="w-full h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>모바일 기기 카메라 앱 열기</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPhotoChoiceOpen(false);
                galleryInputRef.current?.click();
              }}
              className="w-full h-12 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>앨범에서 여러 장 선택하기</span>
            </button>
          </div>
        </div>
      )}

      {/* Live Webcam Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        title="물품 사진 촬영"
        subtitle="깨끗한 자연광 아래서 물품 상태가 잘 보이게 촬영해주세요."
        onClose={() => setIsCameraOpen(false)}
        onCaptureFile={(file) => addFiles([file])}
      />

      {/* ISBN Barcode Scan & Lookup Modal */}
      {isIsbnModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsIsbnModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ScanBarcode className="w-5 h-5 text-[#4F46E5]" />
                <h3 className="text-base font-extrabold text-slate-900">전공서적 ISBN 스캔</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsIsbnModalOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-900 p-4 text-center text-white relative overflow-hidden">
              <div className="border-2 border-dashed border-indigo-400/80 rounded-xl py-6 px-4">
                <ScanBarcode className="w-10 h-10 mx-auto text-indigo-300 mb-2" />
                <p className="text-xs text-slate-200 font-medium">
                  교재 뒷면의 ISBN 바코드를 비추거나 아래 번호를 입력하세요
                </p>
              </div>
            </div>

            <form onSubmit={handleCustomIsbnLookup} className="mt-3 flex gap-2">
              <input
                type="text"
                value={isbnInput}
                onChange={(e) => setIsbnInput(e.target.value)}
                placeholder="ISBN 13자리 (예: 9791156645122)"
                className="flex-1 h-11 rounded-xl bg-slate-100 px-3 text-xs font-mono-num focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
              />
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-[#4F46E5] text-white text-xs font-bold hover:bg-[#4338CA] whitespace-nowrap cursor-pointer"
              >
                조회하기
              </button>
            </form>

            <div className="mt-4">
              <p className="text-[11.5px] font-bold text-slate-500 mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" />
                인하공전 인기 전공서적 즉시 자동완성
              </p>
              <div className="space-y-2">
                {SAMPLE_ISBN_BOOKS.map((book) => (
                  <button
                    key={book.isbn}
                    type="button"
                    onClick={() => applyIsbnBook(book)}
                    className="w-full p-3 rounded-2xl border border-slate-200 hover:border-[#4F46E5] hover:bg-[#EEF0FF]/40 text-left transition-all cursor-pointer"
                  >
                    <p className="text-xs font-extrabold text-slate-900">{book.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      {book.publisher} · 정가 {book.originalPrice.toLocaleString()}원 → 추천가{' '}
                      <span className="text-[#4F46E5] font-bold">
                        {book.suggestedPrice.toLocaleString()}원
                      </span>
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
