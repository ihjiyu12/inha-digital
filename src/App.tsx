import { useEffect, useState } from 'react';
import type {
  ActiveScreen,
  ChatThread,
  Listing,
  ListingStatus,
  MainTab,
  UserProfile,
} from './types';
import {
  INITIAL_CHAT_THREADS,
  INITIAL_LISTINGS,
  INITIAL_USER_PROFILE,
} from './data/sampleData';
import {
  fetchListingsFromSupabase,
  updateListingLikesInSupabase,
  updateListingStatusInSupabase,
} from './lib/supabase';
import { OnboardingView } from './components/OnboardingView';
import { HomeMarketplaceView } from './components/HomeMarketplaceView';
import { CategoryView } from './components/CategoryView';
import { ProductDetailView } from './components/ProductDetailView';
import { CreateListingView } from './components/CreateListingView';
import { ChatSchedulerView } from './components/ChatSchedulerView';
import { MyCampusProfileView } from './components/MyCampusProfileView';
import { BottomNav } from './components/BottomNav';

const STORAGE_VERIFIED_KEY = 'inhatc_market_verified_v1';

function formatCurrentTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [isVerified, setIsVerified] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_VERIFIED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [screen, setScreen] = useState<ActiveScreen>(() =>
    isVerified ? { type: 'tabs', tab: 'home' } : { type: 'onboarding' },
  );

  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set(['sample-4', 'sample-5']));
  const [purchasedIds, setPurchasedIds] = useState<Set<string>>(() => new Set(['sample-5']));
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_CHAT_THREADS[0].id);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);

  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Load real listings from Supabase and merge smoothly with fallback sample listings
  useEffect(() => {
    let active = true;
    const load = async () => {
      const { listings: dbListings } = await fetchListingsFromSupabase();
      if (!active || !dbListings || dbListings.length === 0) return;

      setListings((prev) => {
        const dbIds = new Set(dbListings.map((l) => l.id));
        const remainingSamples = prev.filter((item) => !dbIds.has(item.id));
        return [...dbListings, ...remainingSamples];
      });
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleVerified = ({
    email,
    method,
  }: {
    email: string;
    method: 'webmail' | 'student_id';
  }) => {
    try {
      localStorage.setItem(STORAGE_VERIFIED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setIsVerified(true);
    setUserProfile((prev) => ({
      ...prev,
      email,
      verifiedMethod: method,
    }));
    setScreen({ type: 'tabs', tab: 'home' });
    showToast('인하공전 동문 인증이 완료되었습니다! 안전하게 거래해보세요.');
  };

  const handleToggleLike = (id: string) => {
    const alreadyLiked = likedIds.has(id);
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (alreadyLiked) next.delete(id);
      else next.add(id);
      return next;
    });

    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextCount = Math.max(0, item.likes_count + (alreadyLiked ? -1 : 1));
        void updateListingLikesInSupabase(id, nextCount);
        return { ...item, likes_count: nextCount };
      }),
    );
  };

  const openOrCreateChatThread = (
    listing: Listing,
    selectedSpot: string,
    asReservation: boolean,
  ) => {
    const existing = threads.find((t) => t.listingId === listing.id);
    const nowTime = formatCurrentTime();

    if (existing) {
      if (asReservation && existing.listingStatus !== '예약중') {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === existing.id
              ? {
                  ...t,
                  listingStatus: '예약중',
                  selectedSpot,
                  messages: [
                    ...t.messages,
                    {
                      id: `sys-${Date.now()}`,
                      sender: 'system',
                      text: `🔔 '${selectedSpot}'에서 안전거래가 예약되었습니다.`,
                      timestamp: nowTime,
                    },
                  ],
                }
              : t,
          ),
        );
      }
      setActiveThreadId(existing.id);
      setScreen({ type: 'chat_room', threadId: existing.id });
      return;
    }

    const newThread: ChatThread = {
      id: `thread-${listing.id}-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      listingPriceKrw: listing.price_krw,
      listingIsFree: listing.is_free,
      listingImageUrl: listing.image_url || listing.image_urls[0] || '',
      listingStatus: asReservation ? '예약중' : listing.status,
      partnerName: listing.seller_name,
      partnerDeptYear: listing.seller_dept_year,
      partnerMannerBadge: `매너 A+ (${listing.manner_gpa.toFixed(2)}) 인증 학우`,
      selectedSpot,
      matchedBreakTime: `이번 주 수요일 13:00~14:00 (${selectedSpot})`,
      isConfirmed: false,
      isLockerRequested: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'other',
          text: `안녕하세요! '${listing.title}' 관심 가져주셔서 감사합니다. 희망하시는 '${selectedSpot}'에서 공강 시간에 뵐까요?`,
          timestamp: nowTime,
        },
        ...(asReservation
          ? [
              {
                id: `sys-${Date.now() + 1}`,
                sender: 'system' as const,
                text: `🔔 안전거래 예약이 완료되었습니다. 거래 장소: ${selectedSpot}`,
                timestamp: nowTime,
              },
            ]
          : []),
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setScreen({ type: 'chat_room', threadId: newThread.id });
  };

  const handleReserveSafeTrade = (listing: Listing, selectedSpot: string) => {
    setListings((prev) =>
      prev.map((item) => (item.id === listing.id ? { ...item, status: '예약중' } : item)),
    );
    setPurchasedIds((prev) => new Set(prev).add(listing.id));
    void updateListingStatusInSupabase(listing.id, '예약중');
    openOrCreateChatThread({ ...listing, status: '예약중' }, selectedSpot, true);
    showToast('안전거래 예약이 완료되었습니다! 공강 시간을 확정해보세요.');
  };

  const handleUpdateListingStatus = (id: string, status: ListingStatus) => {
    setListings((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    setThreads((prev) =>
      prev.map((t) => (t.listingId === id ? { ...t, listingStatus: status } : t)),
    );
    void updateListingStatusInSupabase(id, status);
    showToast(`거래 상태가 '${status}'(으)로 변경되었습니다.`);
  };

  const handleSendMessage = (threadId: string, text: string, imageUrl?: string) => {
    const nowTime = formatCurrentTime();
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text,
                  timestamp: nowTime,
                  image_url: imageUrl,
                },
              ],
            }
          : t,
      ),
    );
  };

  const handleConfirmBreakTime = (threadId: string, chosenSlot: string) => {
    const nowTime = formatCurrentTime();
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              matchedBreakTime: chosenSlot,
              isConfirmed: true,
              messages: [
                ...t.messages,
                {
                  id: `sys-confirm-${Date.now()}`,
                  sender: 'system',
                  text: '🔔 약속이 확정되었습니다. 거래 10분 전 알림을 보내드립니다.',
                  timestamp: nowTime,
                },
              ],
            }
          : t,
      ),
    );
    showToast('공강 시간 거래 약속이 확정되었습니다!');
  };

  const handleRequestLocker = (threadId: string) => {
    const nowTime = formatCurrentTime();
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              isLockerRequested: true,
              messages: [
                ...t.messages,
                {
                  id: `sys-locker-${Date.now()}`,
                  sender: 'system',
                  text: '🔔 학생회관 1층 무인 사물함(B-14호) 비대면 거래가 신청되었습니다. 보관 시 1회용 비밀번호가 발급됩니다.',
                  timestamp: nowTime,
                },
              ],
            }
          : t,
      ),
    );
    showToast('학생회관 무인 사물함 비대면 거래가 신청되었습니다.');
  };

  const handleSelectBottomTab = (tab: MainTab) => {
    if (tab === 'create') {
      setScreen({ type: 'create' });
      return;
    }
    if (tab === 'chat') {
      setScreen({ type: 'tabs', tab: 'chat' });
      return;
    }
    setScreen({ type: 'tabs', tab });
  };

  const handleCreatedListing = (listing: Listing, persistedToDb: boolean) => {
    setListings((prev) => [listing, ...prev]);
    setScreen({ type: 'tabs', tab: 'home' });
    setSelectedCategory('전체');
    showToast(
      persistedToDb
        ? '캠퍼스 마켓에 물품이 등록되었습니다!'
        : '물품이 등록되어 홈 피드에 즉시 반영되었습니다!',
    );
  };

  const renderContent = () => {
    if (!isVerified || screen.type === 'onboarding') {
      return <OnboardingView onVerified={handleVerified} />;
    }

    if (screen.type === 'create') {
      return (
        <CreateListingView
          userProfile={userProfile}
          onClose={() => setScreen({ type: 'tabs', tab: 'home' })}
          onCreated={handleCreatedListing}
          onNotify={showToast}
        />
      );
    }

    if (screen.type === 'detail') {
      const target = listings.find((l) => l.id === screen.listingId) || listings[0];
      return (
        <ProductDetailView
          listing={target}
          isLiked={likedIds.has(target.id)}
          onToggleLike={handleToggleLike}
          onBack={() => setScreen({ type: 'tabs', tab: 'home' })}
          onStartChat={(item, spot) => openOrCreateChatThread(item, spot, false)}
          onReserveSafeTrade={handleReserveSafeTrade}
          onNotify={showToast}
        />
      );
    }

    if (screen.type === 'chat_room') {
      return (
        <ChatSchedulerView
          threads={threads}
          activeThreadId={screen.threadId}
          onSelectThread={(tid) => {
            setActiveThreadId(tid);
            setScreen({ type: 'chat_room', threadId: tid });
          }}
          onBack={() => setScreen({ type: 'tabs', tab: 'home' })}
          onSendMessage={handleSendMessage}
          onConfirmBreakTime={handleConfirmBreakTime}
          onRequestLocker={handleRequestLocker}
          onUpdateStatus={handleUpdateListingStatus}
        />
      );
    }

    const activeTab = screen.tab;
    return (
      <>
        {activeTab === 'home' && (
          <HomeMarketplaceView
            listings={listings}
            likedIds={likedIds}
            onToggleLike={handleToggleLike}
            onSelectListing={(id) => setScreen({ type: 'detail', listingId: id })}
            selectedCategory={selectedCategory}
            onChangeCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
          />
        )}

        {activeTab === 'category' && (
          <CategoryView
            listings={listings}
            onPickCategory={(cat) => {
              setSelectedCategory(cat);
              setSearchQuery('');
              setScreen({ type: 'tabs', tab: 'home' });
            }}
            onPickDepartment={(keyword) => {
              setSelectedCategory('전체');
              setSearchQuery(keyword);
              setScreen({ type: 'tabs', tab: 'home' });
            }}
          />
        )}

        {activeTab === 'chat' && (
          <ChatSchedulerView
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={(tid) => setActiveThreadId(tid)}
            onBack={() => setScreen({ type: 'tabs', tab: 'home' })}
            onSendMessage={handleSendMessage}
            onConfirmBreakTime={handleConfirmBreakTime}
            onRequestLocker={handleRequestLocker}
            onUpdateStatus={handleUpdateListingStatus}
          />
        )}

        {activeTab === 'profile' && (
          <MyCampusProfileView
            profile={userProfile}
            listings={listings}
            likedIds={likedIds}
            purchasedIds={purchasedIds}
            onUpdateProfile={(patch) => {
              setUserProfile((prev) => ({ ...prev, ...patch }));
              showToast('프로필 정보가 업데이트되었습니다.');
            }}
            onSelectListing={(id) => setScreen({ type: 'detail', listingId: id })}
            onUpdateListingStatus={handleUpdateListingStatus}
            onToggleLike={handleToggleLike}
            onResetOnboarding={() => {
              try {
                localStorage.removeItem(STORAGE_VERIFIED_KEY);
              } catch {
                // Ignore
              }
              setIsVerified(false);
              setScreen({ type: 'onboarding' });
            }}
          />
        )}

        {activeTab !== 'chat' && (
          <BottomNav
            activeTab={activeTab}
            unreadCount={threads.length}
            onSelectTab={handleSelectBottomTab}
          />
        )}
      </>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB]">
      {renderContent()}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-5 left-1/2 -translate-x-1/2 z-[60] max-w-sm w-[calc(100%-2rem)] rounded-2xl bg-slate-900/95 text-white px-4 py-3 text-xs font-bold text-center shadow-xl backdrop-blur-xs pointer-events-none"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
