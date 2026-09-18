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

  // Filter transactions for this customer
  const customerTxs = transactions
    .filter(t => t.contactId === (contact._id || contact.id))
    .filter(t => filterType === 'all' ? true : t.type === filterType)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // WhatsApp reminder message
  const reminderMessage = isBaki
    ? `প্রিয় ${contact.name},\nআসসালামু আলাইকুম। ${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান মোট বাকি হিসাব ৳${Math.abs(contact.currentBalance)} টাকা।\nঅনুগ্রহ করে সুবিধাজনক সময়ে বাকি টাকা পরিশোধ করার জন্য অনুরোধ করা হচ্ছে।\n- ধন্যবাদ, ${settings.shopName} (${settings.phone || ''})`
    : `প্রিয় ${contact.name},\n${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান হিসাব বিবরণী: ব্যালেন্স ৳${Math.abs(contact.currentBalance)} টাকা।\n- ধন্যবাদ, ${settings.shopName}।`;

  const waUrl = createWhatsAppUrl(contact.phone, reminderMessage);

  const handlePrint = () => {
    window.print();
  };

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
          onClick={handlePrint}
          title="খতিয়ান প্রিন্ট করুন"
          aria-label="খতিয়ান প্রিন্ট করুন"
          className="hidden h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800 sm:flex"
        >
          <Printer className="h-4 w-4" />
        </button>
      }
      footer={
        <div className="flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={() => {
              if (confirm(`আপনি কি সত্যিই '${contact.name}'-এর সম্পূর্ণ হিসাব মুছে ফেলতে চান?`)) {
                onDeleteContact(contact._id || contact.id);
                onClose();
              }
            }}
            className="flex h-11 items-center gap-1 rounded-xl px-3 font-medium text-rose-600 transition-colors hover:bg-rose-50 active:scale-95"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>একাউন্ট মুছুন</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl bg-slate-200 px-5 font-medium text-slate-700 transition-colors hover:bg-slate-300 active:scale-95"
          >
            বন্ধ করুন
          </button>
        </div>
      }
    >
      {/* Balance & Quick Actions */}
      <div className="border-b border-slate-200 bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-3 sm:gap-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 sm:col-span-1 sm:block">
            <div>
              <span className="block text-xs font-medium text-slate-500">বর্তমান ব্যালেন্স</span>
              <div
                className={`mt-0.5 text-2xl font-black ${
                  isBaki ? 'text-rose-600' : isAdvance ? 'text-emerald-600' : 'text-slate-700'
                }`}
              >
                {formatCurrency(contact.currentBalance)}
              </div>
            </div>
            <span className="mt-0.5 block shrink-0 text-right text-[11px] leading-snug text-slate-500 sm:text-left">
              {isBaki
                ? 'কাস্টমার থেকে বাকি পাওনা'
                : isAdvance
                  ? 'কাস্টমারের অগ্রিম জমা আছে'
                  : 'কোনো বাকি বা পাওনা নেই'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onAddTransaction(contact, 'in', 'credit')}
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.97]"
            >
              <ArrowDownLeft className="h-4 w-4 shrink-0" />
              <span>টাকা পেয়েছি</span>
            </button>

            <button
              type="button"
              onClick={() => onAddTransaction(contact, 'out', 'credit')}
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-rose-600 text-xs font-semibold text-white shadow-xs transition-all hover:bg-rose-700 active:scale-[0.97]"
            >
              <ArrowUpRight className="h-4 w-4 shrink-0" />
              <span>বাকি দিয়েছি</span>
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-2 flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#20bd5a] active:scale-[0.97] sm:col-span-1"
              title="হোয়াটসঅ্যাপে সরাসরি মেসেজ পাঠান"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>WhatsApp তাগাদা</span>
            </a>
          </div>
        </div>
      </div>

      {/* Ledger History */}
      <div className="p-4 sm:p-5">
        <div className="mb-3 flex flex-col gap-2.5 sm:mb-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <FileText className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>লেনদেনের খতিয়ান ({customerTxs.length})</span>
          </h3>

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
                  filterType === f.key ? 'bg-white font-semibold text-slate-900 shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {customerTxs.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <FileText className="mx-auto mb-2 h-10 w-10 opacity-40" />
            <p className="text-sm">এই কাস্টমারের এখনও কোনো লেনদেন রেকর্ড নেই।</p>
            <p className="mt-1 text-xs text-slate-400">
              উপরে 'টাকা পেয়েছি' বা 'বাকি দিয়েছি' বাটনে ক্লিক করে এন্ট্রি দিন।
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {customerTxs.map((tx) => {
              const isIn = tx.flow === 'in';
              return (
                <div
                  key={tx._id || tx.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs transition-all hover:border-slate-300 sm:p-3.5"
                >
                  <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isIn
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-600'
                          : 'border border-rose-200 bg-rose-50 text-rose-600'
                      }`}
                    >
                      {isIn ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-slate-900">
                          {isIn ? 'পেয়েছি (জমা)' : 'দিয়েছি (বাকি)'}
                        </span>
                        <span
                          className={`rounded px-1.5 py-px text-[10px] font-medium ${
                            tx.type === 'credit' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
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
                            className="flex items-center gap-0.5 font-medium text-emerald-600 underline hover:text-emerald-700"
                          >
                            <ImageIcon className="h-3 w-3" />
                            <span>রসিদের ছবি</span>
                          </button>
                        )}

                        {tx.whatsAppStatus && (
                          <span className="flex items-center gap-1 text-[10px] text-slate-400">
                            <MessageCircle className="h-3 w-3 text-emerald-500" />
                            <span>{tx.whatsAppStatus === 'sent' ? 'WhatsApp সেন্ড' : 'WhatsApp তৈরি'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Amount & Delete */}
                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
                    <div
                      className={`text-right text-[15px] font-bold tracking-tight sm:text-base ${
                        isIn ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isIn ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('আপনি কি এই লেনদেনটি বাতিল/মুছে ফেলতে চান? এতে কাস্টমারের ব্যালেন্স আগের অবস্থায় ফিরে যাবে।')) {
                          onDeleteTransaction(tx._id || tx.id);
                        }
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-600 active:scale-90"
                      title="লেনদেন বাতিল করুন"
                      aria-label="লেনদেন বাতিল করুন"
                    >
                      <Trash2 className="h-4 w-4" />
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
