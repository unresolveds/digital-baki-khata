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

  const reminderMessage = isBaki
    ? `প্রিয় ${contact.name},\nআসসালামু আলাইকুম। ${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান মোট বাকি হিসাব ৳${Math.abs(contact.currentBalance)} টাকা।\nঅনুগ্রহ করে সুবিধাজনক সময়ে বাকি টাকা পরিশোধ করার জন্য অনুরোধ করা হচ্ছে।\n- ধন্যবাদ, ${settings.shopName} (${settings.phone || ''})`
    : `প্রিয় ${contact.name},\n${settings.shopName || 'আমাদের দোকান'} থেকে আপনার বর্তমান হিসাব বিবরণী: মোট ব্যালেন্স ৳${Math.abs(contact.currentBalance)} টাকা (${isAdvance ? 'জমা' : 'পরিশোধিত'})।\n- ধন্যবাদ, ${settings.shopName}।`;

  const waUrl = createWhatsAppUrl(contact.phone, reminderMessage);

  // Avatar color based on balance state
  const avatarClass = isBaki
    ? 'bg-rose-100 text-rose-700'
    : isAdvance
      ? 'bg-emerald-100 text-emerald-700'
      : 'bg-slate-100 text-slate-600';

  return (
    <div
      id={`contact-card-${contact._id || contact.id}`}
      className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all hover:border-slate-300 hover:shadow-md"
    >
      {/* Card header — tap to open full ledger */}
      <button
        type="button"
        onClick={() => onSelect(contact)}
        className="flex w-full items-start gap-3 p-4 text-left active:opacity-75 sm:p-4"
      >
        {/* Avatar */}
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold ${avatarClass}`}>
          {contact.name.charAt(0) || 'ক'}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="truncate text-[15px] font-semibold text-slate-900">
            {contact.name}
          </h3>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Phone className="h-3 w-3 shrink-0 text-slate-400" />
            <span>{contact.phone}</span>
          </div>
          {contact.address && (
            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
              <MapPin className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">{contact.address}</span>
            </div>
          )}
        </div>

        {/* Balance + badge */}
        <div className="shrink-0 text-right">
          <div className="text-[11px] font-medium text-slate-400">
            {isBaki ? 'বাকি পাবে' : isAdvance ? 'অগ্রিম জমা' : 'হিসাব সমান'}
          </div>
          <div
            className={`text-[17px] font-bold tracking-tight leading-tight ${
              isBaki ? 'text-rose-600' : isAdvance ? 'text-emerald-600' : 'text-slate-500'
            }`}
          >
            {formatCurrency(Math.abs(contact.currentBalance))}
          </div>
          <span
            className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isBaki
                ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/80'
                : isAdvance
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
                  : 'bg-slate-100 text-slate-500'
            }`}
          >
            {isBaki ? 'বাকি' : isAdvance ? 'জমা' : 'পরিশোধিত'}
          </span>
        </div>

        <ChevronRight className="mt-3 h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-slate-400" />
      </button>

      {/* Action row */}
      <div className="flex items-center gap-2 border-t border-slate-100 px-4 py-2.5">
        {/* Primary: পেলাম */}
        <button
          type="button"
          onClick={() => onAddTransaction(contact, 'in', 'credit')}
          className="flex h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-50 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 active:scale-95"
          title="কাস্টমার থেকে টাকা পেলাম"
        >
          <ArrowDownLeft className="h-3.5 w-3.5" />
          <span>পেলাম</span>
        </button>

        {/* Primary: দিলাম */}
        <button
          type="button"
          onClick={() => onAddTransaction(contact, 'out', 'credit')}
          className="flex h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-rose-50 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 active:scale-95"
          title="কাস্টমারকে বাকি পণ্য দিলাম"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          <span>দিলাম</span>
        </button>

        {/* Divider */}
        <div className="h-5 w-px shrink-0 bg-slate-200" />

        {/* Secondary: Call */}
        <a
          href={`tel:${contact.phone}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 active:scale-95"
          title="ফোন করুন"
          aria-label="ফোন করুন"
        >
          <Phone className="h-4 w-4" />
        </a>

        {/* Secondary: WhatsApp */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/10 text-[#25D366] transition-colors hover:bg-[#25D366]/20 active:scale-95"
          title="হোয়াটসঅ্যাপ বার্তা পাঠান"
          aria-label="হোয়াটসঅ্যাপ"
        >
          <MessageCircle className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
};
