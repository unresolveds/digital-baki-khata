import React from 'react';
import { Phone, MessageCircle, ArrowDownLeft, ArrowUpRight, ChevronRight, MapPin } from 'lucide-react';
import { Contact, ShopSettings } from '../types';
import { formatCurrency, createWhatsAppUrl } from '../utils/helpers';

interface ContactCardProps {
  contact: Contact;
  settings: ShopSettings;
  onSelect: (contact: Contact) => void;
  onAddTransaction: (contact: Contact, defaultFlow: 'in' | 'out', defaultType: 'credit' | 'cash') => void;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  settings,
  onSelect,
  onAddTransaction,
}) => {
  const isBaki = contact.currentBalance < 0;
  const isAdvance = contact.currentBalance > 0;
<<<<<<< HEAD
  const isSettled = contact.currentBalance === 0;

  // Generate WhatsApp reminder message for this customer
  const reminderMessage = isBaki
    ? `প্রিয় ${contact.name},\nআসসালামু আলাইকুম। ${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান মোট বাকি হিসাব ৳${Math.abs(contact.currentBalance)} টাকা।\nঅনুগ্রহ করে সুবিধাজনক সময়ে বাকি টাকা পরিশোধ করার জন্য অনুরোধ করা হচ্ছে।\n- ধন্যবাদ, ${settings.shopName} (${settings.phone || ''})`
    : `প্রিয় ${contact.name},\n${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান হিসাব বিবরণী: মোট ব্যালেন্স ৳${Math.abs(contact.currentBalance)} টাকা (${isAdvance ? 'জমা' : 'পরিশোধিত'})।\n- ধন্যবাদ, ${settings.shopName}।`;
=======

  // Generate WhatsApp reminder message for this customer
  const reminderMessage = isBaki
    ? `প্রিয় ${contact.name},\nআসসালামু আলাইকুম। ${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান মোট বাকি হিসাব ৳${Math.abs(contact.currentBalance)} টাকা।\nঅনুগ্রহ করে সুবিধাজনক সময়ে বাকি টাকা পরিশোধ করার জন্য অনুরোধ করা হচ্ছে।\n- ধন্যবাদ, ${settings.shopName} (${settings.phone || ''})`
    : `প্রিয় ${contact.name},\n${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান হিসাব বিবরণী: মোট ব্যালেন্স ৳${Math.abs(contact.currentBalance)} টাকা (${isAdvance ? 'জমা' : 'পরিশোধিত'})।\n- ধন্যবাদ, ${settings.shopName}।`;
>>>>>>> master

  const waUrl = createWhatsAppUrl(contact.phone, reminderMessage);

  return (
<<<<<<< HEAD
    <div 
      id={`contact-card-${contact._id || contact.id}`}
      className="bg-white rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all p-4 flex flex-col justify-between"
    >
      <div>
        {/* Top Header: Avatar, Name, Balance */}
        <div className="flex items-start justify-between gap-3">
          <div 
            onClick={() => onSelect(contact)}
            className="flex items-start gap-3 cursor-pointer flex-1 min-w-0"
          >
            <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-base shrink-0">
              {contact.name.charAt(0) || 'ক'}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900 text-base truncate hover:text-emerald-700 transition-colors">
                {contact.name}
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                <Phone className="w-3 h-3 text-slate-400" />
                <a 
                  href={`tel:${contact.phone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 transition-colors"
                >
                  {contact.phone}
                </a>
              </div>
              {contact.address && (
                <div className="flex items-center gap-1 text-xs text-slate-400 mt-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{contact.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Balance Display */}
          <div className="text-right shrink-0">
            <div className="text-xs text-slate-400 font-medium">
              {isBaki ? 'বাকি পাবে' : (isAdvance ? 'অগ্রিম জমা' : 'হিসাব সমান')}
            </div>
            <div className={`text-lg font-bold tracking-tight ${
              isBaki ? 'text-rose-600' : (isAdvance ? 'text-emerald-600' : 'text-slate-600')
            }`}>
              {formatCurrency(contact.currentBalance)}
            </div>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold mt-0.5 ${
              isBaki ? 'bg-rose-50 text-rose-700 border border-rose-200' :
              isAdvance ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
              'bg-slate-100 text-slate-600'
            }`}>
              {isBaki ? 'বাকি আছে' : (isAdvance ? 'জমা আছে' : 'পরিশোধিত')}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons Bar */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
        {/* Quick Paici (Received Cash / Baki Payment) */}
        <button
          type="button"
          onClick={() => onAddTransaction(contact, 'in', 'credit')}
          className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          title="কাস্টমার থেকে টাকা পেলাম"
        >
          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
          <span>পেলাম</span>
        </button>

        {/* Quick Dici (Given Credit / Goods) */}
        <button
          type="button"
          onClick={() => onAddTransaction(contact, 'out', 'credit')}
          className="flex-1 py-1.5 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          title="কাস্টমারকে বাকি পণ্য দিলাম"
        >
          <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
          <span>দিলাম</span>
        </button>

        {/* WhatsApp Direct Notification / Reminder */}
=======
    <div
      id={`contact-card-${contact._id || contact.id}`}
      className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition-all hover:border-slate-300 hover:shadow-md sm:p-4"
    >
      {/* Tapping anywhere in the header opens the full ledger */}
      <button
        type="button"
        onClick={() => onSelect(contact)}
        className="flex w-full items-start justify-between gap-3 text-left active:opacity-70"
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-800">
            {contact.name.charAt(0) || 'ক'}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-semibold text-slate-900 sm:text-base">
              {contact.name}
            </h3>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Phone className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{contact.phone}</span>
            </div>
            {contact.address && (
              <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{contact.address}</span>
              </div>
            )}
          </div>
        </div>

        {/* Balance Display */}
        <div className="shrink-0 text-right">
          <div className="text-[11px] font-medium text-slate-400">
            {isBaki ? 'বাকি পাবে' : isAdvance ? 'অগ্রিম জমা' : 'হিসাব সমান'}
          </div>
          <div
            className={`text-lg font-bold tracking-tight ${
              isBaki ? 'text-rose-600' : isAdvance ? 'text-emerald-600' : 'text-slate-600'
            }`}
          >
            {formatCurrency(contact.currentBalance)}
          </div>
          <span
            className={`mt-0.5 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              isBaki
                ? 'border border-rose-200 bg-rose-50 text-rose-700'
                : isAdvance
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
            }`}
          >
            {isBaki ? 'বাকি আছে' : isAdvance ? 'জমা আছে' : 'পরিশোধিত'}
          </span>
        </div>
      </button>

      {/* Action Bar — 44px targets so they stay comfortable with a thumb */}
      <div className="mt-3.5 flex items-center gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onAddTransaction(contact, 'in', 'credit')}
          className="flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-50 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 active:scale-95"
          title="কাস্টমার থেকে টাকা পেলাম"
        >
          <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
          <span>পেলাম</span>
        </button>

        <button
          type="button"
          onClick={() => onAddTransaction(contact, 'out', 'credit')}
          className="flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-rose-50 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 active:scale-95"
          title="কাস্টমারকে বাকি পণ্য দিলাম"
        >
          <ArrowUpRight className="h-4 w-4 text-rose-600" />
          <span>দিলাম</span>
        </button>

        <a
          href={`tel:${contact.phone}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 active:scale-95"
          title="কল করুন"
        >
          <Phone className="h-4 w-4" />
        </a>

>>>>>>> master
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
<<<<<<< HEAD
          className="py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1 shadow-xs transition-colors"
          title="হোয়াটসঅ্যাপে তাগাদা / হিসাব পাঠান"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">মেসেজ</span>
        </a>

        {/* View Details Drawer Button */}
        <button
          type="button"
          onClick={() => onSelect(contact)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title="সম্পূর্ণ খতিয়ান ও লেনদেন তালিকা"
        >
          <ChevronRight className="w-4 h-4" />
=======
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-xs transition-colors hover:bg-[#20bd5a] active:scale-95"
          title="হোয়াটসঅ্যাপে তাগাদা / হিসাব পাঠান"
        >
          <MessageCircle className="h-4 w-4" />
        </a>

        <button
          type="button"
          onClick={() => onSelect(contact)}
          className="hidden h-10 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 sm:flex"
          title="সম্পূর্ণ খতিয়ান ও লেনদেন তালিকা"
        >
          <ChevronRight className="h-4 w-4" />
>>>>>>> master
        </button>
      </div>
    </div>
  );
};
