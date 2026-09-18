import React, { useState } from 'react';
<<<<<<< HEAD
import { X, Phone, MapPin, MessageCircle, ArrowDownLeft, ArrowUpRight, Printer, Trash2, Calendar, FileText, Image as ImageIcon, Send } from 'lucide-react';
import { Contact, Transaction, ShopSettings } from '../types';
import { formatCurrency, formatDate, createWhatsAppUrl } from '../utils/helpers';
import { api } from '../services/api';
=======
import { Phone, MapPin, MessageCircle, ArrowDownLeft, ArrowUpRight, Printer, Trash2, Calendar, FileText, Image as ImageIcon } from 'lucide-react';
import { Contact, Transaction, ShopSettings } from '../types';
import { formatCurrency, formatDate, createWhatsAppUrl } from '../utils/helpers';
import { Sheet } from './Sheet';
>>>>>>> master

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
<<<<<<< HEAD
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);
  const [whatsAppFeedback, setWhatsAppFeedback] = useState<string | null>(null);
=======
>>>>>>> master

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
<<<<<<< HEAD
    ? `প্রিয় ${contact.name},\nআসসালামু আলাইকুম। ${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান মোট বাকি হিসাব ৳${Math.abs(contact.currentBalance)} টাকা।\nঅনুগ্রহ করে সুবিধাজনক সময়ে বাকি টাকা পরিশোধ করার জন্য অনুরোধ করা হচ্ছে।\n- ধন্যবাদ, ${settings.shopName} (${settings.phone || ''})`
    : `প্রিয় ${contact.name},\n${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান হিসাব বিবরণী: ব্যালেন্স ৳${Math.abs(contact.currentBalance)} টাকা।\n- ধন্যবাদ, ${settings.shopName}।`;

  const waUrl = createWhatsAppUrl(contact.phone, reminderMessage);

  const handleSendTwilioWhatsApp = async () => {
    setIsSendingWhatsApp(true);
    setWhatsAppFeedback(null);
    try {
      const res = await api.sendWhatsAppMessage(contact.phone, reminderMessage);
      if (res.success) {
        setWhatsAppFeedback(res.simulated ? 'সরাসরি হোয়াটসঅ্যাপ মেসেজ রেডি!' : 'হোয়াটসঅ্যাপ মেসেজ পাঠানো হয়েছে!');
      } else {
        setWhatsAppFeedback('মেসেজ পাঠাতে সমস্যা হয়েছে। নিচে সরাসরি লিঙ্ক ব্যবহার করুন।');
      }
    } catch (err: any) {
      setWhatsAppFeedback('ব্যর্থ হয়েছে: ' + (err.message || 'ত্রুটি'));
    } finally {
      setIsSendingWhatsApp(false);
    }
  };

=======
    ? `প্রিয় ${contact.name},\nআসসালামু আলাইকুম। ${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান মোট বাকি হিসাব ৳${Math.abs(contact.currentBalance)} টাকা।\nঅনুগ্রহ করে সুবিধাজনক সময়ে বাকি টাকা পরিশোধ করার জন্য অনুরোধ করা হচ্ছে।\n- ধন্যবাদ, ${settings.shopName} (${settings.phone || ''})`
    : `প্রিয় ${contact.name},\n${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান হিসাব বিবরণী: ব্যালেন্স ৳${Math.abs(contact.currentBalance)} টাকা।\n- ধন্যবাদ, ${settings.shopName}।`;

  const waUrl = createWhatsAppUrl(contact.phone, reminderMessage);

>>>>>>> master
  const handlePrint = () => {
    window.print();
  };

  return (
<<<<<<< HEAD
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden my-4"
        role="dialog"
      >
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-bold text-xl flex items-center justify-center shadow-xs">
              {contact.name.charAt(0) || 'খ'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">{contact.name}</h2>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  isBaki ? 'bg-rose-100 text-rose-700' : (isAdvance ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700')
                }`}>
                  {isBaki ? 'বাকি খদ্দের' : (isAdvance ? 'অগ্রিম জমা' : 'হিসাব পরিশোধিত')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <a href={`tel:${contact.phone}`} className="hover:text-emerald-600 font-medium">
                    {contact.phone}
                  </a>
                </span>
                {contact.address && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{contact.address}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              title="খতিয়ান প্রিন্ট করুন"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Balance Card & Quick Actions */}
        <div className="p-5 border-b border-slate-200 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            {/* Balance Stat */}
            <div className="sm:col-span-1 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-xs font-medium text-slate-500 block">বর্তমান ব্যালেন্স</span>
              <div className={`text-2xl font-black mt-0.5 ${
                isBaki ? 'text-rose-600' : (isAdvance ? 'text-emerald-600' : 'text-slate-700')
              }`}>
                {formatCurrency(contact.currentBalance)}
              </div>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                {isBaki ? 'কাস্টমার থেকে বাকি পাওনা' : (isAdvance ? 'কাস্টমারের অগ্রিম জমা আছে' : 'কোনো বাকি বা পাওনা নেই')}
              </span>
            </div>

            {/* Quick Action Buttons */}
            <div className="sm:col-span-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAddTransaction(contact, 'in', 'credit')}
                className="flex-1 min-w-[130px] py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>টাকা পেয়েছি (জমা)</span>
              </button>

              <button
                type="button"
                onClick={() => onAddTransaction(contact, 'out', 'credit')}
                className="flex-1 min-w-[130px] py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>বাকি দিয়েছি (মাল)</span>
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                title="হোয়াটসঅ্যাপে সরাসরি মেসেজ পাঠান"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp তাগাদা</span>
              </a>
            </div>
          </div>

          {/* WhatsApp feedback toast if any */}
          {whatsAppFeedback && (
            <div className="mt-3 p-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs flex items-center justify-between border border-emerald-200">
              <span>{whatsAppFeedback}</span>
              <button onClick={() => setWhatsAppFeedback(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Ledger Transaction History Section */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>লেনদেনের খতিয়ান বিবরণী ({customerTxs.length})</span>
            </h3>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium text-slate-600">
              <button
                onClick={() => setFilterType('all')}
                className={`px-2.5 py-1 rounded-md transition-colors ${filterType === 'all' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'}`}
              >
                সব
              </button>
              <button
                onClick={() => setFilterType('credit')}
                className={`px-2.5 py-1 rounded-md transition-colors ${filterType === 'credit' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'}`}
              >
                বাকি খাতা
              </button>
              <button
                onClick={() => setFilterType('cash')}
                className={`px-2.5 py-1 rounded-md transition-colors ${filterType === 'cash' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'}`}
              >
                নগদ
              </button>
            </div>
          </div>

          {customerTxs.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <FileText className="w-10 h-10 mx-auto opacity-40 mb-2" />
              <p className="text-sm">এই কাস্টমারের এখনও কোনো লেনদেন রেকর্ড নেই।</p>
              <p className="text-xs text-slate-400 mt-1">উপরে 'টাকা পেয়েছি' বা 'বাকি দিয়েছি' বাটনে ক্লিক করে এন্ট্রি দিন।</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {customerTxs.map((tx) => {
                const isIn = tx.flow === 'in';
                return (
                  <div
                    key={tx._id || tx.id}
                    className="bg-white border border-slate-200/90 rounded-xl p-3.5 hover:border-slate-300 transition-all flex items-start justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isIn ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-rose-50 text-rose-600 border border-rose-200'
                      }`}>
                        {isIn ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 text-sm">
                            {isIn ? 'পেয়েছি (জমা)' : 'দিয়েছি (বাকি)'}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-medium ${
                            tx.type === 'credit' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {tx.type === 'credit' ? 'বাকি' : 'নগদ'}
                          </span>
                        </div>

                        {tx.description && (
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {tx.description}
                          </p>
                        )}

                        <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1.5">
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
                              <span>রসিদের ছবি</span>
                            </button>
                          )}

                          {tx.whatsAppStatus && (
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <MessageCircle className="w-3 h-3 text-emerald-500" />
                              <span>{tx.whatsAppStatus === 'sent' ? 'WhatsApp সেন্ড' : 'WhatsApp তৈরি'}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Amount & Delete */}
                    <div className="text-right shrink-0 flex items-center gap-3">
                      <div>
                        <div className={`text-base font-bold tracking-tight ${
                          isIn ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {isIn ? '+' : '-'}{formatCurrency(tx.amount)}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('আপনি কি এই লেনদেনটি বাতিল/মুছে ফেলতে চান? এতে কাস্টমারের ব্যালেন্স আগের অবস্থায় ফিরে যাবে।')) {
                            onDeleteTransaction(tx._id || tx.id);
                          }
                        }}
                        className="text-slate-300 hover:text-rose-600 p-1 rounded transition-colors"
                        title="লেনদেন বাতিল করুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer: Delete Contact */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
=======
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
>>>>>>> master
          <button
            type="button"
            onClick={() => {
              if (confirm(`আপনি কি সত্যিই '${contact.name}'-এর সম্পূর্ণ হিসাব মুছে ফেলতে চান?`)) {
                onDeleteContact(contact._id || contact.id);
                onClose();
              }
            }}
<<<<<<< HEAD
            className="text-rose-600 hover:text-rose-800 flex items-center gap-1 font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>কাস্টমার একাউন্ট মুছুন</span>
=======
            className="flex h-11 items-center gap-1 rounded-xl px-3 font-medium text-rose-600 transition-colors hover:bg-rose-50 active:scale-95"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>একাউন্ট মুছুন</span>
>>>>>>> master
          </button>

          <button
            type="button"
            onClick={onClose}
<<<<<<< HEAD
            className="py-1.5 px-4 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium transition-colors"
=======
            className="h-11 rounded-xl bg-slate-200 px-5 font-medium text-slate-700 transition-colors hover:bg-slate-300 active:scale-95"
>>>>>>> master
          >
            বন্ধ করুন
          </button>
        </div>
<<<<<<< HEAD
      </div>
    </div>
=======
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
>>>>>>> master
  );
};
