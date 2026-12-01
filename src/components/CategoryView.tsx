import React from 'react';
import { BookOpen, Cpu, BedDouble, Shirt, Gift, Building2, ArrowRight } from 'lucide-react';
import type { Listing } from '../types';
import { INHATC_DEPARTMENTS } from '../data/sampleData';

interface CategoryViewProps {
  listings: Listing[];
  onPickCategory: (categoryId: string) => void;
  onPickDepartment: (keyword: string) => void;
}

const CATEGORY_CARDS = [
  {
    id: '전공서적',
    title: '전공서적',
    subtitle: '필기 없는 A급 교재 · ISBN 바코드 매물',
    icon: BookOpen,
    accent: 'bg-indigo-50 text-[#4F46E5]',
  },
  {
    id: '실습 기자재/노트북',
    title: '실습 기자재/노트북',
    subtitle: '공학용 계산기 · 정밀 계측기 · 태블릿',
    icon: Cpu,
    accent: 'bg-sky-50 text-sky-600',
  },
  {
    id: '자취용품',
    title: '자취용품',
    subtitle: '후문 원룸 스탠드 · 소형 가전 · 수납',
    icon: BedDouble,
    accent: 'bg-amber-50 text-amber-600',
  },
  {
    id: '과잠/실습복',
    title: '과잠/실습복',
    subtitle: '학과 점퍼 · 기내/정비 실습 유니폼',
    icon: Shirt,
    accent: 'bg-rose-50 text-[#FF5A36]',
  },
];

export const CategoryView: React.FC<CategoryViewProps> = ({
  listings,
  onPickCategory,
  onPickDepartment,
}) => {
  const freeCount = listings.filter((l) => l.is_free).length;

  return (
    <div className="pb-24">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-[17px] font-extrabold text-slate-900">캠퍼스 카테고리</h1>
          <span className="text-xs font-semibold text-slate-400 tabular-nums">
            총 {listings.length}건 등록됨
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-6">
        <section>
          <h2 className="text-sm font-extrabold text-slate-900 mb-3">물품별 바로 찾기</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CATEGORY_CARDS.map((card) => {
              const Icon = card.icon;
              const count = listings.filter((l) => l.category === card.id).length;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onPickCategory(card.id)}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs hover:border-indigo-200 hover:shadow-sm transition-all flex items-center gap-3.5 text-left cursor-pointer"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${card.accent}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">{card.title}</span>
                      <span className="text-xs font-bold text-[#4F46E5] tabular-nums">
                        {count}개
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{card.subtitle}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onPickDepartment('무료나눔')}
            className="mt-3 w-full rounded-2xl bg-[#FFF3EF] border border-[#FF5A36]/20 p-4 flex items-center justify-between text-left hover:bg-[#FFE8E0] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF5A36] text-white flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">인하공전 학우 무료나눔</p>
                <p className="text-xs text-slate-600">
                  졸업생·선배가 후배들에게 전하는 무료 나눔 ({freeCount}건)
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#FF5A36]" />
          </button>
        </section>

        <section>
          <h2 className="text-sm font-extrabold text-slate-900 mb-3">학과별 전공·실습 매물</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {INHATC_DEPARTMENTS.map((dept) => (
              <button
                key={dept.name}
                type="button"
                onClick={() => onPickDepartment(dept.tag.replace('#', ''))}
                className="bg-white rounded-2xl p-3.5 border border-slate-100 hover:border-[#4F46E5]/40 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-[#4F46E5] text-xs font-bold">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{dept.building}</span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-900">{dept.name}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{dept.tag} 매물 검색</p>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
