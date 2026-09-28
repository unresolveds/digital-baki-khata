import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Users, TrendingDown } from 'lucide-react';
import { DashboardStats } from '../types';
import { formatCurrency } from '../utils/helpers';

interface StatsCardsProps {
  stats: DashboardStats;
  onQuickPaici: () => void;
  onQuickDici: () => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  stats,
  onQuickPaici,
  onQuickDici,
}) => {
  return (
    <div className="mb-5 space-y-3 sm:mb-6">
      {/* ── Primary hero card: Total Baki ── */}
      <div
        id="card-total-baki"
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-600 to-rose-700 p-5 text-white shadow-lg shadow-rose-600/25 sm:p-6"
      >
        {/* Decorative circle */}
        <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-8 right-10 h-24 w-24 rounded-full bg-white/[0.06]" />

        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-rose-100">মোট বাকি পাওনা</p>
              <div className="mt-1.5 text-3xl font-black tracking-tight sm:text-4xl">
                {formatCurrency(stats.totalBakiReceivable)}
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <TrendingDown className="h-5 w-5 text-rose-100" />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-xs text-rose-200">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-300" />
              <span>{stats.contactsWithBaki} জন কাস্টমারের কাছে বাকি আছে</span>
            </p>
            {/* Desktop-only shortcuts inside the hero card */}
            <div className="hidden gap-2 lg:flex">
              <button
                onClick={onQuickPaici}
                className="flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25 active:scale-95"
              >
                <ArrowDownLeft className="h-3.5 w-3.5" />
                <span>টাকা পেলাম</span>
              </button>
              <button
                onClick={onQuickDici}
                className="flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25 active:scale-95"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
                <span>বাকি দিলাম</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Secondary 3-across row ── */}
      <div className="grid grid-cols-3 gap-3">
        {/* Today In */}
        <div
          id="card-today-in"
          className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-3.5 shadow-xs sm:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium leading-tight text-slate-500 sm:text-xs">
              আজ পেলাম
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
              <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600" />
            </div>
          </div>
          <div className="mt-2 text-lg font-bold leading-none tracking-tight text-emerald-700 sm:text-xl">
            {formatCurrency(stats.todayInPaici)}
          </div>
          <p className="mt-1.5 hidden text-[10px] leading-tight text-slate-400 sm:block">
            নগদ ও বাকি মিলিয়ে
          </p>
        </div>

        {/* Today Out */}
        <div
          id="card-today-out"
          className="relative overflow-hidden rounded-2xl border border-amber-100 bg-white p-3.5 shadow-xs sm:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium leading-tight text-slate-500 sm:text-xs">
              আজ দিলাম
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50">
              <ArrowUpRight className="h-3.5 w-3.5 text-amber-600" />
            </div>
          </div>
          <div className="mt-2 text-lg font-bold leading-none tracking-tight text-amber-700 sm:text-xl">
            {formatCurrency(stats.todayOutDici)}
          </div>
          <p className="mt-1.5 hidden text-[10px] leading-tight text-slate-400 sm:block">
            আজকের মোট বাকি
          </p>
        </div>

        {/* Total Contacts */}
        <div
          id="card-total-contacts"
          className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium leading-tight text-slate-500 sm:text-xs">
              কাস্টমার
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100">
              <Users className="h-3.5 w-3.5 text-slate-600" />
            </div>
          </div>
          <div className="mt-2 text-lg font-bold leading-none tracking-tight text-slate-800 sm:text-xl">
            {stats.totalContacts}
            <span className="ml-1 text-xs font-normal text-slate-400">জন</span>
          </div>
          <p className="mt-1.5 hidden text-[10px] leading-tight text-slate-400 sm:block">
            মোট নিবন্ধিত
          </p>
        </div>
      </div>
    </div>
  );
};
