import React from 'react';
import { BookOpen, Store, UserPlus, Settings, MessageCircleCode, CheckCircle2 } from 'lucide-react';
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
<<<<<<< HEAD
  const currentDate = new Intl.DateTimeFormat('bn-BD', {
=======
  const fullDate = new Intl.DateTimeFormat('bn-BD', {
>>>>>>> master
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

<<<<<<< HEAD
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm shadow-emerald-200">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold text-slate-900 leading-tight">
                  {settings.shopName || 'ডিজিটাল বাকি খাতা'}
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  খাতা বুক
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Store className="w-3 h-3 text-slate-400" />
                <span>{settings.ownerName || 'দোকান হিসাব'}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500">{currentDate}</span>
              </p>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* WhatsApp Integration Status Pill */}
            <div 
              onClick={onOpenSettings}
              className={`hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                settings.twilioConfigured 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100' 
                  : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
              }`}
              title="হোয়াটসঅ্যাপ সার্ভিস স্ট্যাটাস"
            >
              <MessageCircleCode className="w-3.5 h-3.5 text-emerald-600" />
              <span>{settings.twilioConfigured ? 'টুইলিও সক্রিয়' : 'হোয়াটসঅ্যাপ রেডি'}</span>
              {settings.twilioConfigured && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
            </div>

            {/* Quick New Contact */}
            <button
              onClick={onOpenNewContact}
              id="btn-add-customer"
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <UserPlus className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline">নতুন কাস্টমার</span>
              <span className="sm:hidden">কাস্টমার</span>
            </button>

            {/* Quick New Transaction Entry */}
            <button
              onClick={onOpenNewTransaction}
              id="btn-new-entry-nav"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-200 transition-all active:scale-98"
=======
  const shortDate = new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'short',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-3 sm:h-16">
          {/* Brand — tapping it opens shop settings, as on most native ledger apps */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left active:opacity-70 sm:gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 sm:h-10 sm:w-10">
              <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[15px] font-bold leading-tight text-slate-900 sm:text-lg">
                  {settings.shopName || 'ডিজিটাল বাকি খাতা'}
                </h1>
                <span className="hidden shrink-0 items-center rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 lg:inline-flex">
                  খাতা বুক
                </span>
              </div>

              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500 sm:text-xs">
                <Store className="h-3 w-3 shrink-0 text-slate-400" />
                <span className="truncate">{settings.ownerName || 'দোকান হিসাব'}</span>
                <span className="text-slate-300">•</span>
                <span className="shrink-0 whitespace-nowrap sm:hidden">{shortDate}</span>
                <span className="hidden whitespace-nowrap sm:inline">{fullDate}</span>
              </p>
            </div>
          </button>

          {/* Desktop actions — on phones these live in the bottom tab bar instead */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div
              onClick={onOpenSettings}
              className={`hidden cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors xl:flex ${
                settings.twilioConfigured
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
              title="হোয়াটসঅ্যাপ সার্ভিস স্ট্যাটাস"
            >
              <MessageCircleCode className="h-3.5 w-3.5 text-emerald-600" />
              <span>{settings.twilioConfigured ? 'টুইলিও সক্রিয়' : 'হোয়াটসঅ্যাপ রেডি'}</span>
              {settings.twilioConfigured && <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
            </div>

            <button
              onClick={onOpenNewContact}
              id="btn-add-customer"
              className="hidden items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 lg:inline-flex"
            >
              <UserPlus className="h-4 w-4 text-slate-600" />
              <span>নতুন কাস্টমার</span>
            </button>

            <button
              onClick={onOpenNewTransaction}
              id="btn-new-entry-nav"
              className="hidden items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition-all hover:bg-emerald-700 active:scale-95 lg:inline-flex"
>>>>>>> master
            >
              <span className="text-base leading-none">৳</span>
              <span>নতুন এন্ট্রি</span>
            </button>

<<<<<<< HEAD
            {/* Settings */}
            <button
              onClick={onOpenSettings}
              id="btn-open-settings"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="দোকান সেটিংস ও বিবরণ"
            >
              <Settings className="w-5 h-5" />
=======
            <button
              onClick={onOpenSettings}
              id="btn-open-settings"
              aria-label="দোকান সেটিংস"
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 active:scale-95"
              title="দোকান সেটিংস ও বিবরণ"
            >
              <Settings className="h-5 w-5" />
>>>>>>> master
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
