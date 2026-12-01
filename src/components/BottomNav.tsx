import React from 'react';
import { Home, LayoutGrid, Plus, MessageSquare, User } from 'lucide-react';
import type { MainTab } from '../types';

interface BottomNavProps {
  activeTab: MainTab;
  unreadCount: number;
  onSelectTab: (tab: MainTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  unreadCount,
  onSelectTab,
}) => {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80"
      aria-label="주요 메뉴"
    >
      <div className="max-w-xl mx-auto grid grid-cols-5 items-end h-[66px] pb-1.5 px-2">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={`flex flex-col items-center justify-center h-full transition-colors cursor-pointer ${
            activeTab === 'home' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <Home className={`w-5 h-5 ${activeTab === 'home' ? 'fill-[#4F46E5]/15' : ''}`} />
          <span className="text-[10.5px] font-bold mt-1 whitespace-nowrap">홈</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('category')}
          className={`flex flex-col items-center justify-center h-full transition-colors cursor-pointer ${
            activeTab === 'category' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[10.5px] font-bold mt-1 whitespace-nowrap">카테고리</span>
        </button>

        <div className="flex flex-col items-center justify-end h-full">
          <button
            type="button"
            onClick={() => onSelectTab('create')}
            className="-mt-6 w-12 h-12 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] active:scale-95 text-white shadow-lg shadow-indigo-500/35 flex items-center justify-center transition-all cursor-pointer"
            aria-label="물품 판매 등록"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
          <span className="text-[10.5px] font-bold text-slate-500 mt-1 whitespace-nowrap">
            판매
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('chat')}
          className={`relative flex flex-col items-center justify-center h-full transition-colors cursor-pointer ${
            activeTab === 'chat' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF5A36] text-white text-[9.5px] font-extrabold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10.5px] font-bold mt-1 whitespace-nowrap">채팅</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`flex flex-col items-center justify-center h-full transition-colors cursor-pointer ${
            activeTab === 'profile' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10.5px] font-bold mt-1 whitespace-nowrap">마이캠퍼스</span>
        </button>
      </div>
    </nav>
  );
};
