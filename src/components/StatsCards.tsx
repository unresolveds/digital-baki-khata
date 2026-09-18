import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Users, WalletCards } from 'lucide-react';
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. মোট বাকি পাওনা */}
      <div 
        id="card-total-baki"
        className="bg-white rounded-xl p-4 sm:p-5 border border-rose-200/80 shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-medium text-slate-500">মোট বাকি পাওনা</span>
          <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
            <WalletCards className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <div className="text-2xl sm:text-3xl font-bold text-rose-600 tracking-tight">
            {formatCurrency(stats.totalBakiReceivable)}
          </div>
        </div>
        <div className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-rose-500"></span>
          <span>{stats.contactsWithBaki} জন কাস্টমারের কাছে বাকি আছে</span>
        </div>
      </div>

      {/* 2. আজকের জমা / পেয়েছি (Paici) */}
      <div 
        id="card-today-in"
        className="bg-white rounded-xl p-4 sm:p-5 border border-emerald-200/80 shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-medium text-slate-500">আজকের জমা (পেলাম)</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
            <ArrowDownLeft className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <div className="text-2xl sm:text-3xl font-bold text-emerald-600 tracking-tight">
            {formatCurrency(stats.todayInPaici)}
          </div>
        </div>
        <div className="mt-2 text-xs text-slate-500">
          নগদ ও বাকি পরিশোধ মিলিয়ে আজকের আদায়
        </div>
      </div>

      {/* 3. আজকের দেওয়া / বাকি (Dici) */}
      <div 
        id="card-today-out"
        className="bg-white rounded-xl p-4 sm:p-5 border border-amber-200/80 shadow-xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-medium text-slate-500">আজকের দেওয়া (বাকি)</span>
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <div className="text-2xl sm:text-3xl font-bold text-amber-700 tracking-tight">
            {formatCurrency(stats.todayOutDici)}
          </div>
        </div>
        <div className="mt-2 text-xs text-slate-500">
          আজকে পণ্য বা ক্যাশ দেওয়া হয়েছে
        </div>
      </div>

      {/* 4. মোট কাস্টমার ও কুইক অ্যাকশন */}
      <div 
        id="card-total-contacts"
        className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-slate-500">মোট কাস্টমার তালিকা</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-slate-800">
            {stats.totalContacts} <span className="text-sm font-normal text-slate-500">জন</span>
          </div>
        </div>

        {/* Quick entry shortcuts */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2">
          <button
            onClick={onQuickPaici}
            className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>টাকা পেলাম</span>
          </button>
          <button
            onClick={onQuickDici}
            className="flex-1 py-1.5 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>বাকি দিলাম</span>
          </button>
        </div>
      </div>
    </div>
  );
};
