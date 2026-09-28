import React, { useState } from 'react';
import { Search, Calendar, ArrowDownLeft, ArrowUpRight, Image as ImageIcon, Trash2, SlidersHorizontal } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, formatDate } from '../utils/helpers';
import { Sheet } from './Sheet';

interface AllTransactionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onViewReceipt: (url: string) => void;
}

export const AllTransactionsModal: React.FC<AllTransactionsModalProps> = ({
  isOpen,
  onClose,
  transactions,
  onDeleteTransaction,
  onViewReceipt,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterFlow, setFilterFlow] = useState<string>('all');

  if (!isOpen) return null;

  const filtered = transactions.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterFlow !== 'all' && t.flow !== filterFlow) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = t.contactName?.toLowerCase().includes(q);
      const matchPhone = t.contactPhone?.includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      if (!matchName && !matchPhone && !matchDesc) return false;
    }
    return true;
  });

  const totalIn = filtered.filter((t) => t.flow === 'in').reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter((t) => t.flow === 'out').reduce((s, t) => s + t.amount, 0);

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="সকল লেনদেন"
      subtitle={`দোকানের বাকি ও নগদ ক্যাশবুক — ${transactions.length} টি মোট`}
      maxWidthClass="sm:max-w-4xl"
      footer={
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1 font-semibold text-emerald-700">
              <ArrowDownLeft className="h-3.5 w-3.5" />
              {formatCurrency(totalIn)}
            </span>
            <span className="text-slate-300" aria-hidden>|</span>
            <span className="flex items-center gap-1 font-semibold text-rose-600">
              <ArrowUpRight className="h-3.5 w-3.5" />
              {formatCurrency(totalOut)}
            </span>
          </div>
          <button
            onClick={onClose}
            className="h-11 shrink-0 rounded-xl bg-slate-100 px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200 active:scale-95"
          >
            বন্ধ করুন
          </button>
        </div>
      }
    >
      {/* ── Sticky filters ── */}
      <div className="sticky top-0 z-10 space-y-3 border-b border-slate-100 bg-white/98 p-4 backdrop-blur-xl">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="নাম, ফোন বা বিবরণ দিয়ে খুঁজুন..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 transition-all focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>

        {/* Filter chips */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <div className="scrollbar-none flex flex-1 items-center gap-1.5 overflow-x-auto">
            {/* Type */}
            {[
              { val: 'all', label: 'সব মাধ্যম' },
              { val: 'credit', label: 'বাকি' },
              { val: 'cash', label: 'নগদ' },
            ].map(({ val, label }) => (
              <button
                key={val}
                onClick={() => setFilterType(val)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  filterType === val
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}

            <div className="h-4 w-px shrink-0 bg-slate-200" />

            {/* Flow */}
            {[
              { val: 'all', label: 'সব ফ্লো' },
              { val: 'in', label: 'পেয়েছি' },
              { val: 'out', label: 'দিয়েছি' },
            ].map(({ val, label }) => (
              <button
                key={val}
                onClick={() => setFilterFlow(val)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  filterFlow === val
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Transaction list ── */}
      <div className="p-4 sm:p-5">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center">
            <Search className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-sm font-medium text-slate-500">কোনো লেনদেন পাওয়া যায়নি</p>
            <p className="mt-1 text-xs text-slate-400">ফিল্টার বা সার্চ পরিবর্তন করুন।</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((tx) => {
              const isIn = tx.flow === 'in';
              return (
                <div
                  key={tx._id || tx.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xs transition-shadow hover:shadow-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isIn
                          ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60'
                          : 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/60'
                      }`}
                    >
                      {isIn ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900">{tx.contactName}</span>
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-px text-[10px] font-semibold ${
                            tx.type === 'credit'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-violet-100 text-violet-800'
                          }`}
                        >
                          {tx.type === 'credit' ? 'বাকি' : 'নগদ'}
                        </span>
                      </div>

                      {tx.description && (
                        <p className="mt-0.5 truncate text-xs text-slate-500">{tx.description}</p>
                      )}

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 shrink-0" />
                          {formatDate(tx.date || tx.createdAt)}
                        </span>

                        {tx.imageUrl && (
                          <button
                            type="button"
                            onClick={() => onViewReceipt(tx.imageUrl!)}
                            className="flex items-center gap-0.5 font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
                          >
                            <ImageIcon className="h-3 w-3" />
                            <span>রসিদ</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`text-right text-base font-bold tracking-tight ${
                        isIn ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isIn ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('এই লেনদেনটি মুছে ফেলবেন?')) {
                          onDeleteTransaction(tx._id || tx.id);
                        }
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500 active:scale-90"
                      title="মুছুন"
                      aria-label="লেনদেন মুছুন"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Sheet>
  );
};
