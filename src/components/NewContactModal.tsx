import React, { useState } from 'react';
import { User, Phone, MapPin, AlertCircle } from 'lucide-react';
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
    // In our logic: baki means negative balance (customer owes), advance means positive balance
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

  const inputClass =
    'h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500';

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="নতুন কাস্টমার যোগ করুন"
      subtitle="খাতায় নতুন খদ্দেরের নাম ও হিসাব এন্ট্রি করুন"
      maxWidthClass="sm:max-w-md"
      footer={
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl border border-slate-300 px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98]"
          >
            বাতিল
          </button>
          <button
            type="submit"
            form="form-new-contact"
            disabled={isSubmitting}
            id="btn-save-contact"
            className="h-12 flex-1 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-70"
          >
            {isSubmitting ? 'সেভ হচ্ছে...' : 'কাস্টমার সেভ করুন'}
          </button>
        </div>
      }
    >
      <form id="form-new-contact" onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* কাস্টমারের নাম */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            কাস্টমারের নাম <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              id="input-contact-name"
              placeholder="যেমন: মোঃ রফিকুল ইসলাম"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* মোবাইল নম্বর */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            মোবাইল নম্বর <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="tel"
              inputMode="tel"
              required
              id="input-contact-phone"
              placeholder="যেমন: 017XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            এই নম্বরে বাকি বা জমার পর স্বয়ংক্রিয় হোয়াটসঅ্যাপ মেসেজ পাঠানো যাবে।
          </p>
        </div>

        {/* ঠিকানা */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">ঠিকানা (ঐচ্ছিক)</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              id="input-contact-address"
              placeholder="যেমন: বাজার গলি, বাড়ি নং ১২"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* পূর্বের বাকি / প্রারম্ভিক হিসাব */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            পূর্বের কোনো বাকি বা জমা হিসাব থাকলে (ঐচ্ছিক)
          </label>
          <div className="mb-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setBalanceType('baki')}
              className={`h-11 rounded-xl border px-2 text-xs font-medium transition-colors active:scale-[0.98] ${
                balanceType === 'baki'
                  ? 'border-rose-300 bg-rose-50 font-bold text-rose-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              আগের বাকি আছে
            </button>
            <button
              type="button"
              onClick={() => setBalanceType('advance')}
              className={`h-11 rounded-xl border px-2 text-xs font-medium transition-colors active:scale-[0.98] ${
                balanceType === 'advance'
                  ? 'border-emerald-300 bg-emerald-50 font-bold text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              অগ্রিম জমা আছে
            </button>
          </div>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">৳</span>
            <input
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </form>
    </Sheet>
  );
};
