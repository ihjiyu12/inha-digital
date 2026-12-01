import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronLeft,
  Clock,
  MoreVertical,
  Plus,
  Send,
} from 'lucide-react';
import type { ChatThread, ListingStatus } from '../types';
import { ResilientImage } from './ResilientImage';
import { CameraModal } from './CameraModal';
import { fileToCompressedDataUrl } from '../lib/supabase';

interface ChatSchedulerViewProps {
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onBack: () => void;
  onSendMessage: (threadId: string, text: string, imageUrl?: string) => void;
  onConfirmBreakTime: (threadId: string, chosenSlot: string) => void;
  onRequestLocker: (threadId: string) => void;
  onUpdateStatus: (listingId: string, status: ListingStatus) => void;
}

const BREAK_SLOT_OPTIONS = [
  '이번 주 수요일 13:00~14:00 (학관 로비 앞)',
  '이번 주 목요일 11:30~12:30 (7호관 중앙홀)',
  '금요일 15:00~16:00 (도서관 정문 벤치)',
];

const QUICK_REPLIES = ['지금 가는 중이에요', '도착했습니다', '잠시 후 봬요!'];

export const ChatSchedulerView: React.FC<ChatSchedulerViewProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onBack,
  onSendMessage,
  onConfirmBreakTime,
  onRequestLocker,
  onUpdateStatus,
}) => {
  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];
  const [showListMode, setShowListMode] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSlotPickerOpen, setIsSlotPickerOpen] = useState(false);
  const [isPhotoSheetOpen, setIsPhotoSheetOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const chatFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length]);

  if (!activeThread || showListMode) {
    return (
      <div className="min-h-screen bg-[#F6F7FB] pb-24">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
          <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="홈으로 돌아가기"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h1 className="text-[17px] font-extrabold text-slate-900">1:1 공강 채팅</h1>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              {threads.length}개의 대화
            </span>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 pt-4 space-y-2.5">
          {threads.map((thread) => {
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  onSelectThread(thread.id);
                  setShowListMode(false);
                }}
                className="w-full bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs hover:border-indigo-200 flex items-center gap-3 text-left transition-all cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <ResilientImage
                    src={thread.listingImageUrl}
                    alt={thread.listingTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-slate-900 truncate">
                      {thread.partnerDeptYear} {thread.partnerName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#FF5A36] shrink-0">
                      {thread.listingStatus}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#4F46E5] truncate mt-0.5">
                    {thread.listingTitle}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {lastMsg?.text || '대화를 시작해보세요'}
                  </p>
                </div>
              </button>
            );
          })}
        </main>
      </div>
    );
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    onSendMessage(activeThread.id, messageInput.trim());
    setMessageInput('');
  };

  const handleImageFile = async (file: File) => {
    const dataUrl = await fileToCompressedDataUrl(file, 900);
    onSendMessage(activeThread.id, '사진을 전송했습니다.', dataUrl);
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (threads.length > 1) {
                  setShowListMode(true);
                } else {
                  onBack();
                }
              }}
              className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              aria-label="뒤로 가기"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[15px] font-extrabold text-slate-900 truncate">
                {activeThread.partnerDeptYear} {activeThread.partnerName}
              </h1>
              <p className="text-[11.5px] font-bold text-[#4F46E5]">
                {activeThread.partnerMannerBadge}
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-1">
            {threads.length > 1 && (
              <button
                type="button"
                onClick={() => setShowListMode(true)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                목록 ({threads.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="채팅 메뉴"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-11 w-44 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-40">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(activeThread.listingId, '거래완료');
                    setIsMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                >
                  거래 완료로 변경하기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowListMode(true);
                    setIsMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  전체 채팅 목록 보기
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Listing Summary Bar */}
        <div className="max-w-3xl mx-auto px-4 py-2.5 border-t border-slate-100 flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 border border-slate-100 shrink-0">
              <ResilientImage
                src={activeThread.listingImageUrl}
                alt={activeThread.listingTitle}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-slate-900 truncate">
                {activeThread.listingTitle}
              </p>
              <p className="text-[13px] font-extrabold text-slate-900 tabular-nums mt-0.5">
                {activeThread.listingIsFree
                  ? '무료나눔'
                  : `${activeThread.listingPriceKrw.toLocaleString()}원`}
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-[#FFF1EE] text-[#FF5A36] text-[11px] font-extrabold whitespace-nowrap shrink-0">
            거래 상태: {activeThread.listingStatus}
          </span>
        </div>
      </header>

      {/* Main Scrollable Chat & Scheduler Body */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-3.5 pb-36 space-y-4">
        {/* Break-time Smart Scheduler Card */}
        <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xs border border-slate-100">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13.5px] font-extrabold text-slate-900 leading-snug">
              💡 서로의 공강 시간이 일치하는 최적의 거래 시간대를 찾았습니다!
            </p>
            <button
              type="button"
              onClick={() => setIsSlotPickerOpen((prev) => !prev)}
              className="w-8 h-8 rounded-lg bg-[#EEF0FF] text-[#4F46E5] flex items-center justify-center shrink-0 hover:bg-indigo-100 cursor-pointer"
              aria-label="다른 공강 시간 선택"
            >
              <Calendar className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsSlotPickerOpen((prev) => !prev)}
            className="mt-3 w-full rounded-xl bg-[#EEF0FF] px-3.5 py-2.5 flex items-center gap-2 text-left cursor-pointer hover:bg-indigo-100/80 transition-colors"
          >
            <Clock className="w-4 h-4 text-[#4F46E5] shrink-0" />
            <span className="text-[13px] font-bold text-[#4338CA]">
              {activeThread.matchedBreakTime}
            </span>
          </button>

          {isSlotPickerOpen && (
            <div className="mt-2 space-y-1.5">
              {BREAK_SLOT_OPTIONS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    onConfirmBreakTime(activeThread.id, slot);
                    setIsSlotPickerOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#4F46E5] hover:text-[#4F46E5] cursor-pointer"
                >
                  {slot}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onConfirmBreakTime(activeThread.id, activeThread.matchedBreakTime)}
            className="mt-3 w-full h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white font-bold text-sm transition-all shadow-sm shadow-indigo-500/20 cursor-pointer"
          >
            이 시간으로 약속 확정하기
          </button>

          <p className="mt-3 text-center text-[11.5px] text-slate-500">
            시간이 도저히 안 맞나요? ☞{' '}
            <button
              type="button"
              onClick={() => onRequestLocker(activeThread.id)}
              className="font-bold text-[#4F46E5] underline underline-offset-2 hover:text-[#4338CA] cursor-pointer"
            >
              학생회관 무인 사물함 비대면 거래 신청
            </button>
          </p>
        </section>

        {/* Chat Message Bubbles */}
        <section className="space-y-3">
          {activeThread.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div key={msg.id} className="flex justify-center my-2">
                  <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200/80 shadow-2xs text-[11.5px] font-semibold text-slate-600 text-center">
                    <Bell className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                    <span>{msg.text.replace(/^🔔\s*/, '')}</span>
                  </div>
                </div>
              );
            }

            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                {isMe && (
                  <span className="text-[10.5px] text-slate-400 font-mono-num pb-1">
                    {msg.timestamp}
                  </span>
                )}

                <div
                  className={`max-w-[76%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed shadow-2xs ${
                    isMe
                      ? 'bg-[#4F46E5] text-white rounded-br-xs'
                      : 'bg-white text-slate-800 border border-slate-100 rounded-bl-xs'
                  }`}
                >
                  {msg.image_url && (
                    <img
                      src={msg.image_url}
                      alt="채팅 첨부 사진"
                      className="rounded-xl mb-2 max-h-56 w-full object-cover"
                    />
                  )}
                  <p>{msg.text}</p>
                </div>

                {!isMe && (
                  <span className="text-[10.5px] text-slate-400 font-mono-num pb-1">
                    {msg.timestamp}
                  </span>
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </section>
      </main>

      {/* Bottom Input Dock */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-3 pt-2.5 pb-3">
        <div className="max-w-3xl mx-auto">
          {/* Quick Reply Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
            {QUICK_REPLIES.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => onSendMessage(activeThread.id, reply)}
                className="px-3.5 py-1.5 rounded-full bg-[#EEF0FF] hover:bg-indigo-100 text-[#4F46E5] text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {reply}
              </button>
            ))}
          </div>

          <input
            ref={chatFileRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageFile(file);
              e.target.value = '';
            }}
            className="hidden"
          />

          <form onSubmit={handleSend} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPhotoSheetOpen(true)}
              className="w-10 h-10 rounded-full bg-[#F2F4F8] hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="사진 첨부하기"
            >
              <Plus className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="메시지를 입력하세요"
              className="flex-1 h-10 rounded-full bg-[#F2F4F8] px-4 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:bg-white"
            />

            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="메시지 보내기"
            >
              <Send className="w-4 h-4 -ml-0.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Chat Photo Choice Modal */}
      {isPhotoSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsPhotoSheetOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-2.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-extrabold text-slate-900 mb-2">채팅방에 사진 전송</h3>
            <button
              type="button"
              onClick={() => {
                setIsPhotoSheetOpen(false);
                setIsCameraOpen(true);
              }}
              className="w-full h-12 rounded-2xl bg-[#EEF0FF] text-[#4F46E5] font-bold text-sm cursor-pointer"
            >
              카메라로 바로 촬영하기
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPhotoSheetOpen(false);
                chatFileRef.current?.click();
              }}
              className="w-full h-12 rounded-2xl border border-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
            >
              앨범에서 사진 선택하기
            </button>
          </div>
        </div>
      )}

      <CameraModal
        isOpen={isCameraOpen}
        title="채팅 사진 촬영"
        subtitle="거래 장소 도착 인증이나 물품 상세 사진을 보내보세요."
        onClose={() => setIsCameraOpen(false)}
        onCaptureFile={handleImageFile}
      />
    </div>
  );
};
