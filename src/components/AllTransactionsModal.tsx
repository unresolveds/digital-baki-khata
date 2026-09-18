import React, { useState } from 'react';
import { X, Search, Calendar, ArrowDownLeft, ArrowUpRight, Image as ImageIcon, Trash2 } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, formatDate } from '../utils/helpers';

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

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden my-4"
        role="dialog"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">দোকানের সর্বমোট লেনদেন খাতা</h2>
            <p className="text-xs text-slate-500 mt-0.5">সব কাস্টমারের বাকি ও নগদ ক্যাশবুক হিসাব</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="p-4 border-b border-slate-200 bg-white space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="কাস্টমারের নাম, ফোন বা বিবরণ দিয়ে খুঁজুন..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />
            </div>

            {/* Filter Type */}
            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-xl text-slate-700"
              >
                <option value="all">সব মাধ্যম (ক্যাশ ও বাকি)</option>
                <option value="credit">শুধুমাত্র বাকি (Credit)</option>
                <option value="cash">শুধুমাত্র নগদ (Cash)</option>
              </select>

              {/* Filter Flow */}
              <select
                value={filterFlow}
                onChange={(e) => setFilterFlow(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-xl text-slate-700"
              >
                <option value="all">সব লেনদেন (পেলাম ও দিলাম)</option>
                <option value="in">পেয়েছি / জমা (In)</option>
                <option value="out">দিয়েছি / বাকি (Out)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transaction Table / List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-sm font-medium">কোনো লেনদেন পাওয়া যায়নি</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((tx) => {
                const isIn = tx.flow === 'in';
                return (
                  <div
                    key={tx._id || tx.id}
                    className="p-3.5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isIn ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-rose-50 text-rose-600 border border-rose-200'
                      }`}>
                        {isIn ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm truncate">
                            {tx.contactName}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                            tx.type === 'credit' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {tx.type === 'credit' ? 'বাকি' : 'নগদ'}
                          </span>
                        </div>

                        {tx.description && (
                          <p className="text-xs text-slate-600 truncate mt-0.5 max-w-md">
                            {tx.description}
                          </p>
                        )}

                        <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(tx.date || tx.createdAt)}
                          </span>

                          {tx.imageUrl && (
                            <button
                              type="button"
                              onClick={() => onViewReceipt(tx.imageUrl!)}
                              className="text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5 font-medium underline"
                            >
                              <ImageIcon className="w-3 h-3" />
                              <span>রসিদ</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-base font-bold ${isIn ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isIn ? '+' : '-'}{formatCurrency(tx.amount)}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('আপনি কি এই লেনদেনটি মুছে ফেলতে চান?')) {
                            onDeleteTransaction(tx._id || tx.id);
                          }
                        }}
                        className="text-slate-300 hover:text-rose-600 p-1 transition-colors"
                        title="মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>মোট প্রদর্শিত: {filtered.length} টি লেনদেন</span>
          <button
            onClick={onClose}
            className="py-1.5 px-4 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium transition-colors"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
