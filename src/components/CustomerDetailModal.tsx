import React, { useState } from 'react';
import { Phone, MapPin, MessageCircle, ArrowDownLeft, ArrowUpRight, Printer, Trash2, Calendar, FileText, Image as ImageIcon } from 'lucide-react';
import { Contact, Transaction, ShopSettings } from '../types';
import { formatCurrency, formatDate, createWhatsAppUrl } from '../utils/helpers';
import { Sheet } from './Sheet';

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  contact: Contact | null;
  transactions: Transaction[];
  settings: ShopSettings;
  onAddTransaction: (contact: Contact, flow: 'in' | 'out', type: 'credit' | 'cash') => void;
  onDeleteTransaction: (id: string) => void;
  onDeleteContact: (id: string) => void;
  onViewReceipt: (imageUrl: string) => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  isOpen,
  onClose,
  contact,
  transactions,
  settings,
  onAddTransaction,
  onDeleteTransaction,
  onDeleteContact,
  onViewReceipt,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'credit' | 'cash'>('all');

  if (!isOpen || !contact) return null;

  const isBaki = contact.currentBalance < 0;
  const isAdvance = contact.currentBalance > 0;

  const customerTxs = transactions
    .filter((t) => t.contactId === (contact._id || contact.id))
    .filter((t) => filterType === 'all' ? true : t.type === filterType)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const reminderMessage = isBaki
    ? `প্রিয় ${contact.name},\nআসসালামু আলাইকুম। ${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান মোট বাকি হিসাব ৳${Math.abs(contact.currentBalance)} টাকা।\nঅনুগ্রহ করে সুবিধাজনক সময়ে বাকি টাকা পরিশোধ করার জন্য অনুরোধ করা হচ্ছে।\n- ধন্যবাদ, ${settings.shopName} (${settings.phone || ''})`
    : `প্রিয় ${contact.name},\n${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান হিসাব বিবরণী: ব্যালেন্স ৳${Math.abs(contact.currentBalance)} টাকা।\n- ধন্যবাদ, ${settings.shopName}।`;

  const waUrl = createWhatsAppUrl(contact.phone, reminderMessage);

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={contact.name}
      subtitle={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
          <span className="flex items-center gap-1">
            <Phone className="h-3 w-3 shrink-0 text-slate-400" />
            <a href={`tel:${contact.phone}`} className="font-medium hover:text-emerald-600">
              {contact.phone}
            </a>
          </span>
          {contact.address && (
            <span className="flex min-w-0 items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{contact.address}</span>
            </span>
          )}
        </span>
      }
      maxWidthClass="sm:max-w-3xl"
      headerActions={
        <button
          onClick={() => window.print()}
          title="খতিয়ান প্রিন্ট করুন"
          aria-label="খতিয়ান প্রিন্ট করুন"
          className="hidden h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 sm:flex"
        >
          <Printer className="h-4 w-4" />
        </button>
      }
      footer={
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (confirm(`আপনি কি সত্যিই '${contact.name}'-এর সম্পূর্ণ হিসাব মুছে ফেলতে চান?`)) {
                onDeleteContact(contact._id || contact.id);
                onClose();
              }
            }}
            className="flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 active:scale-95"
          >
            <Trash2 className="h-4 w-4" />
            <span>একাউন্ট মুছুন</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl bg-slate-100 px-6 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200 active:scale-95"
          >
            বন্ধ করুন
          </button>
        </div>
      }
    >
      {/* ── Balance & Quick Actions ── */}
      <div className="border-b border-slate-100 p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {/* Balance tile */}
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl p-4 sm:block sm:p-4 ${
              isBaki
                ? 'bg-rose-50 ring-1 ring-rose-200/80'
                : isAdvance
                  ? 'bg-emerald-50 ring-1 ring-emerald-200/80'
                  : 'bg-slate-50 ring-1 ring-slate-200/80'
            }`}
          >
            <div>
              <span className="block text-xs font-medium text-slate-500">বর্তমান ব্যালেন্স</span>
              <div
                className={`mt-1 text-2xl font-black tracking-tight ${
                  isBaki ? 'text-rose-600' : isAdvance ? 'text-emerald-600' : 'text-slate-600'
                }`}
              >
                {formatCurrency(Math.abs(contact.currentBalance))}
              </div>
            </div>
            <span className="block shrink-0 text-right text-xs leading-snug text-slate-500 sm:mt-1 sm:text-left">
              {isBaki
                ? 'কাস্টমার থেকে বাকি পাওনা'
                : isAdvance
                  ? 'কাস্টমারের অগ্রিম জমা'
                  : 'কোনো বাকি বা পাওনা নেই'}
            </span>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onAddTransaction(contact, 'in', 'credit')}
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 transition-all hover:bg-emerald-700 active:scale-[0.97]"
            >
              <ArrowDownLeft className="h-4 w-4 shrink-0" />
              <span>টাকা পেয়েছি</span>
            </button>

            <button
              type="button"
              onClick={() => onAddTransaction(contact, 'out', 'credit')}
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-rose-600 text-sm font-semibold text-white shadow-sm shadow-rose-600/25 transition-all hover:bg-rose-700 active:scale-[0.97]"
            >
              <ArrowUpRight className="h-4 w-4 shrink-0" />
              <span>বাকি দিয়েছি</span>
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-2 flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-sm font-semibold text-white shadow-sm shadow-[#25D366]/25 transition-all hover:bg-[#20bd5a] active:scale-[0.97] sm:col-span-1"
              title="হোয়াটসঅ্যাপে সরাসরি মেসেজ পাঠান"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>WhatsApp তাগাদা</span>
            </a>
          </div>
        </div>
      </div>

      {/* ── Ledger History ── */}
      <div className="p-5">
        <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100">
              <FileText className="h-3.5 w-3.5 text-emerald-600" />
            </span>
            লেনদেনের খতিয়ান
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {customerTxs.length}
            </span>
          </h3>

          {/* Filter tabs */}
          <div className="scrollbar-none flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 text-xs font-medium text-slate-600">
            {([
              { key: 'all', label: 'সব' },
              { key: 'credit', label: 'বাকি খাতা' },
              { key: 'cash', label: 'নগদ' },
            ] as const).map((f) => (
              <button
                key={f.key}
                onClick={() => setFilterType(f.key)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 transition-colors ${
                  filterType === f.key
                    ? 'bg-white font-semibold text-slate-900 shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {customerTxs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-14 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <FileText className="h-6 w-6 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-500">এখনও কোনো লেনদেন নেই</p>
            <p className="mt-1 text-xs text-slate-400">
              উপরে বাটনে ক্লিক করে প্রথম এন্ট্রি দিন।
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {customerTxs.map((tx) => {
              const isIn = tx.flow === 'in';
              return (
                <div
                  key={tx._id || tx.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xs transition-shadow hover:shadow-sm"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    {/* Flow icon */}
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isIn
                          ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60'
                          : 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/60'
                      }`}
                    >
                      {isIn ? <ArrowDownLeft className="h-4.5 w-4.5" /> : <ArrowUpRight className="h-4.5 w-4.5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-slate-900">
                          {isIn ? 'পেয়েছি' : 'দিয়েছি'}
                        </span>
                        <span
                          className={`rounded-md px-1.5 py-px text-[10px] font-semibold ${
                            tx.type === 'credit'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-violet-100 text-violet-800'
                          }`}
                        >
                          {tx.type === 'credit' ? 'বাকি' : 'নগদ'}
                        </span>
                      </div>

                      {tx.description && (
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{tx.description}</p>
                      )}

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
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
                            <span>রসিদ দেখুন</span>
                          </button>
                        )}

                        {tx.whatsAppStatus && (
                          <span className="flex items-center gap-1 text-[10px] text-slate-400">
                            <MessageCircle className="h-3 w-3 text-emerald-500" />
                            <span>{tx.whatsAppStatus === 'sent' ? 'WhatsApp সেন্ট' : 'WhatsApp রেডি'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Amount & delete */}
                  <div className="flex shrink-0 items-center gap-2">
                    <div
                      className={`text-right text-base font-bold tracking-tight ${
                        isIn ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isIn ? '+' : '-'}{formatCurrency(tx.amount)}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('এই লেনদেনটি বাতিল করলে কাস্টমারের ব্যালেন্স আগের অবস্থায় ফিরে যাবে। নিশ্চিত?')) {
                          onDeleteTransaction(tx._id || tx.id);
                        }
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500 active:scale-90"
                      title="লেনদেন বাতিল করুন"
                      aria-label="লেনদেন বাতিল করুন"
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
