import React, { useState } from 'react';
import { X, User, Phone, MapPin, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { Contact } from '../types';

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
      setError(err.message || 'কাস্টমার যোগ করতে সমস্যা হয়েছে');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden"
        role="dialog"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h2 className="text-lg font-bold text-slate-900">নতুন কাস্টমার যোগ করুন</h2>
            <p className="text-xs text-slate-500 mt-0.5">খাতায় নতুন খদ্দেরের নাম ও হিসাব এন্ট্রি করুন</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* কাস্টমারের নাম */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              কাস্টমারের নাম <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                id="input-contact-name"
                placeholder="যেমন: মোঃ রফিকুল ইসলাম"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />
            </div>
          </div>

          {/* মোবাইল নম্বর (হোয়াটসঅ্যাপ এর জন্য অত্যন্ত গুরুত্বপূর্ণ) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              মোবাইল নম্বর <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="tel"
                required
                id="input-contact-phone"
                placeholder="যেমন: 017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              এই নম্বরে বাকি বা জমার পর স্বয়ংক্রিয় হোয়াটসঅ্যাপ মেসেজ পাঠানো যাবে।
            </p>
          </div>

          {/* ঠিকানা */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">ঠিকানা (ঐচ্ছিক)</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                id="input-contact-address"
                placeholder="যেমন: বাজার গলি, বাড়ি নং ১২"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />
            </div>
          </div>

          {/* পূর্বের বাকি / প্রারম্ভিক হিসাব */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              পূর্বের কোনো বাকি বা জমা হিসাব থাকলে (ঐচ্ছিক)
            </label>
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => setBalanceType('baki')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                  balanceType === 'baki'
                    ? 'bg-rose-50 border-rose-300 text-rose-700 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                আগের বাকি আছে (পাওয়া)
              </button>
              <button
                type="button"
                onClick={() => setBalanceType('advance')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                  balanceType === 'advance'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                অগ্রিম জমা আছে
              </button>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-400 font-bold">৳</span>
              <input
                type="number"
                placeholder="0"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              id="btn-save-contact"
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-all"
            >
              {isSubmitting ? 'সেভ হচ্ছে...' : 'কাস্টমার সেভ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
