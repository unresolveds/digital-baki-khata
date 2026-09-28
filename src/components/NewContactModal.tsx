import React, { useState } from 'react';
import { User, Phone, MapPin, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { Contact } from '../types';
import { Sheet } from './Sheet';

interface NewContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newContact: Contact) => void;
}

export const NewContactModal: React.FC<NewContactModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const [balanceType, setBalanceType] = useState<'baki' | 'advance'>('baki');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('কাস্টমারের নাম লিখুন');
      return;
    }
    if (!phone.trim()) {
      setError('কাস্টমারের মোবাইল নম্বর লিখুন');
      return;
    }

    const rawBal = parseFloat(initialBalance) || 0;
    const computedBal = balanceType === 'baki' ? -Math.abs(rawBal) : Math.abs(rawBal);

    setIsSubmitting(true);
    try {
      const contact = await api.createContact({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        note: note.trim(),
        initialBalance: computedBal,
      });

      setName('');
      setPhone('');
      setAddress('');
      setNote('');
      setInitialBalance('');
      onSuccess(contact);
      onClose();
    } catch (err: any) {
      setError(err.message || 'কাস্টমার যোগ করতে সমস্যা হয়েছে');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="নতুন কাস্টমার"
      subtitle="খাতায় নতুন খদ্দেরের নাম ও হিসাব এন্ট্রি করুন"
      maxWidthClass="sm:max-w-md"
      footer={
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl border border-slate-200 px-5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 active:scale-[0.98]"
          >
            বাতিল
          </button>
          <button
            type="submit"
            form="form-new-contact"
            disabled={isSubmitting}
            id="btn-save-contact"
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                <span>সেভ হচ্ছে...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>কাস্টমার সেভ করুন</span>
              </>
            )}
          </button>
        </div>
      }
    >
      <form id="form-new-contact" onSubmit={handleSubmit} className="space-y-5 p-5">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ── Required fields ── */}
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label htmlFor="input-contact-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
              কাস্টমারের নাম <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                id="input-contact-name"
                placeholder="যেমন: মোঃ রফিকুল ইসলাম"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="input-contact-phone" className="mb-1.5 block text-sm font-semibold text-slate-700">
              মোবাইল নম্বর <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                inputMode="tel"
                required
                id="input-contact-phone"
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              এই নম্বরে বাকি বা জমার পর স্বয়ংক্রিয় WhatsApp মেসেজ পাঠানো যাবে।
            </p>
          </div>

          {/* Address */}
          <div>
            <label htmlFor="input-contact-address" className="mb-1.5 block text-sm font-semibold text-slate-700">
              ঠিকানা <span className="text-slate-400 font-normal">(ঐচ্ছিক)</span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                id="input-contact-address"
                placeholder="যেমন: বাজার গলি, বাড়ি নং ১২"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>
        </div>

        {/* ── Opening balance (optional) ── */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            পূর্বের বাকি বা জমা হিসাব{' '}
            <span className="font-normal text-slate-400">(ঐচ্ছিক)</span>
          </label>

          <div className="mb-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setBalanceType('baki')}
              className={`h-11 rounded-xl border px-2 text-sm font-medium transition-colors active:scale-[0.98] ${
                balanceType === 'baki'
                  ? 'border-rose-200 bg-rose-50 font-semibold text-rose-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100'
              }`}
            >
              আগের বাকি আছে
            </button>
            <button
              type="button"
              onClick={() => setBalanceType('advance')}
              className={`h-11 rounded-xl border px-2 text-sm font-medium transition-colors active:scale-[0.98] ${
                balanceType === 'advance'
                  ? 'border-emerald-200 bg-emerald-50 font-semibold text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100'
              }`}
            >
              অগ্রিম জমা আছে
            </button>
          </div>

          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">
              ৳
            </span>
            <input
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm font-semibold text-slate-900 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
        </div>
      </form>
    </Sheet>
  );
};
