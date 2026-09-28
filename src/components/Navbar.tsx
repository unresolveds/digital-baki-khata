import React from 'react';
import { BookOpen, Store, UserPlus, Settings, MessageCircleCode, CheckCircle2, Plus } from 'lucide-react';
import { ShopSettings } from '../types';

interface NavbarProps {
  settings: ShopSettings;
  onOpenSettings: () => void;
  onOpenNewContact: () => void;
  onOpenNewTransaction: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  onOpenSettings,
  onOpenNewContact,
  onOpenNewTransaction,
}) => {
  const fullDate = new Intl.DateTimeFormat('bn-BD', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const shortDate = new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl shadow-sm shadow-slate-900/[0.04]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-3 sm:h-16">

          {/* Brand — tapping opens shop settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left active:opacity-70 sm:gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30 sm:h-10 sm:w-10 sm:rounded-2xl">
              <BookOpen className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[15px] font-bold leading-tight text-slate-900 sm:text-lg">
                  {settings.shopName || 'ডিজিটাল বাকি খাতা'}
                </h1>
                <span className="hidden shrink-0 items-center rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 lg:inline-flex">
                  খাতা
                </span>
              </div>

              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 sm:text-xs">
                <Store className="h-3 w-3 shrink-0 text-slate-400" />
                <span className="truncate">{settings.ownerName || 'দোকান হিসাব'}</span>
                <span className="text-slate-300" aria-hidden>·</span>
                <span className="shrink-0 whitespace-nowrap sm:hidden">{shortDate}</span>
                <span className="hidden whitespace-nowrap sm:inline">{fullDate}</span>
              </p>
            </div>
          </button>

          {/* Desktop action row */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* WhatsApp status indicator — xl only */}
            <div
              onClick={onOpenSettings}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onOpenSettings()}
              className={`hidden cursor-pointer select-none items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors xl:flex ${
                settings.twilioConfigured
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
              title="হোয়াটসঅ্যাপ সার্ভিস স্ট্যাটাস"
            >
              <MessageCircleCode className="h-3.5 w-3.5 text-emerald-600" />
              <span>{settings.twilioConfigured ? 'টুইলিও সক্রিয়' : 'WhatsApp রেডি'}</span>
              {settings.twilioConfigured && <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
            </div>

            {/* Add customer — lg+ */}
            <button
              onClick={onOpenNewContact}
              id="btn-add-customer"
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-95 lg:inline-flex"
            >
              <UserPlus className="h-4 w-4 text-slate-500" />
              <span>নতুন কাস্টমার</span>
            </button>

            {/* New entry — lg+ */}
            <button
              onClick={onOpenNewTransaction}
              id="btn-new-entry-nav"
              className="hidden items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 transition-all hover:bg-emerald-700 active:scale-95 lg:inline-flex"
            >
              <Plus className="h-4 w-4" />
              <span>নতুন এন্ট্রি</span>
            </button>

            {/* Settings icon — always visible */}
            <button
              onClick={onOpenSettings}
              id="btn-open-settings"
              aria-label="দোকান সেটিংস"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 active:scale-95"
              title="দোকান সেটিংস ও বিবরণ"
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
