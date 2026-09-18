import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, Image as ImageIcon, MessageCircle, AlertCircle, CheckCircle2, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Contact, ShopSettings, TransactionType, TransactionFlow } from '../types';
import { api } from '../services/api';
import { formatCurrency, compressImageFile, generateBakiMessage } from '../utils/helpers';
<<<<<<< HEAD
=======
import { Sheet } from './Sheet';
>>>>>>> master

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  settings: ShopSettings;
  selectedContact?: Contact | null;
  initialFlow?: TransactionFlow;
  initialType?: TransactionType;
  onSuccess: (data: any) => void;
  onOpenNewContact: () => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  contacts,
  settings,
  selectedContact,
  initialFlow = 'out',
  initialType = 'credit',
  onSuccess,
  onOpenNewContact,
}) => {
  const [contactId, setContactId] = useState<string>('');
  const [type, setType] = useState<TransactionType>(initialType);
  const [flow, setFlow] = useState<TransactionFlow>(initialFlow);
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (selectedContact) {
        setContactId(selectedContact._id || selectedContact.id);
      } else if (contacts.length > 0 && !contactId) {
        setContactId(contacts[0]._id || contacts[0].id);
      }
      setFlow(initialFlow);
      setType(initialType);
      setAmount('');
      setDescription('');
      setImageUrl('');
      setError(null);
      setSuccessInfo(null);
      setDate(new Date().toISOString().split('T')[0]);
    }
  }, [isOpen, selectedContact, initialFlow, initialType, contacts]);

  if (!isOpen) return null;

  const currentContact = contacts.find(c => (c._id || c.id) === contactId);

  // Dynamic balance preview calculation according to PDF logic:
  // If flow is 'in' (Paici), balance increases (+). If 'out' (Dici), balance decreases (-).
  const numAmount = parseFloat(amount) || 0;
  const currentBal = currentContact?.currentBalance || 0;
  const balanceModifier = flow === 'in' ? numAmount : -numAmount;
  const projectedBalance = currentBal + balanceModifier;

  // Live WhatsApp preview message
  const previewWhatsAppMessage = currentContact && numAmount > 0
    ? generateBakiMessage({
        contactName: currentContact.name,
        amount: numAmount,
        flow,
        newBalance: projectedBalance,
        shopName: settings.shopName || 'আপনার মুদি দোকান',
      })
    : '';

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressImageFile(file, 1000, 0.7);
      setImageUrl(compressed);
    } catch (err: any) {
<<<<<<< HEAD
      setError('ছবি প্রসেস করতে সমস্যা হয়েছে। অন্য ছবি নির্বাচন করুন।');
=======
      setError('ছবি প্রসেস করতে সমস্যা হয়েছে। অন্য ছবি নির্বাচন করুন।');
>>>>>>> master
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!contactId) {
      setError('অনুগ্রহ করে একজন কাস্টমার নির্বাচন করুন');
      return;
    }

    if (!numAmount || numAmount <= 0) {
      setError('সঠিক টাকার পরিমাণ উল্লেখ করুন');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.createTransaction({
        contactId,
        type,
        flow,
        amount: numAmount,
        description,
        imageUrl,
        date: new Date(date).toISOString(),
      });

      setSuccessInfo(response);
      onSuccess(response);
    } catch (err: any) {
<<<<<<< HEAD
      setError(err.message || 'লেনদেন সংরক্ষণ করতে ব্যর্থ হয়েছে');
=======
      setError(err.message || 'লেনদেন সংরক্ষণ করতে ব্যর্থ হয়েছে');
>>>>>>> master
    } finally {
      setIsSubmitting(false);
    }
  };

<<<<<<< HEAD
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden transition-all my-6"
        role="dialog"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              <span>নতুন লেনদেন এন্ট্রি</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              বাকি খাতা বা ক্যাশ ক্যাশবুক এন্ট্রি ও স্বয়ংক্রিয় নোটিফিকেশন
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {successInfo ? (
          /* Post-Submit Success View */
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">লেনদেন সফলভাবে সংরক্ষিত হয়েছে!</h3>
              <p className="text-sm text-slate-500 mt-1">
                {currentContact?.name}-এর নতুন ব্যালেন্স: <strong className="text-slate-800">{formatCurrency(successInfo.updatedContact?.currentBalance || 0)}</strong>
              </p>
            </div>

            {/* WhatsApp delivery result */}
            {successInfo.transaction?.type === 'credit' && (
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 text-left text-xs space-y-2">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>হোয়াটসঅ্যাপ নোটিফিকেশন প্রস্তুত</span>
                </div>
                <p className="text-slate-700 whitespace-pre-line leading-relaxed font-sans bg-white p-2.5 rounded-lg border border-emerald-100">
                  {successInfo.transaction?.whatsAppMessage || previewWhatsAppMessage}
                </p>

                <div className="pt-1 flex flex-col sm:flex-row gap-2">
                  <a
                    href={successInfo.whatsAppResult?.waDirectUrl || `https://wa.me/?text=${encodeURIComponent(previewWhatsAppMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp অ্যাপে সরাসরি পাঠান</span>
                  </a>
                </div>
              </div>
            )}

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setSuccessInfo(null);
                  setAmount('');
                  setDescription('');
                  setImageUrl('');
                }}
                className="flex-1 py-2 px-4 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
              >
                আরেকটি এন্ট্রি দিন
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 px-4 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-sm font-medium transition-colors"
              >
                সম্পন্ন হয়েছে
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* 1. কাস্টমার নির্বাচন */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">কাস্টমার / খদ্দের</label>
                <button
                  type="button"
                  onClick={onOpenNewContact}
                  className="text-xs font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
                >
                  + নতুন কাস্টমার তৈরি করুন
                </button>
              </div>
              <select
                id="select-contact-id"
                value={contactId}
                onChange={(e) => setContactId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
              >
                <option value="">-- কাস্টমার নির্বাচন করুন --</option>
                {contacts.map((c) => (
                  <option key={c._id || c.id} value={c._id || c.id}>
                    {c.name} ({c.phone}) - বর্তমান ব্যালেন্স: {formatCurrency(c.currentBalance)}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Flow Toggle: পেয়েছি (In) vs দিয়েছি (Out) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">লেনদেনের ধরন (ফ্লো)</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="btn-flow-in"
                  onClick={() => setFlow('in')}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    flow === 'in'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  <span>পেয়েছি (জমা / Paici)</span>
                </button>
                <button
                  type="button"
                  id="btn-flow-out"
                  onClick={() => setFlow('out')}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    flow === 'out'
                      ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>দিয়েছি (বাকি / Dici)</span>
                </button>
              </div>
            </div>

            {/* 3. Transaction Type: বাকি (Credit) vs নগদ (Cash) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">হিসাবের মাধ্যম (Type)</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="btn-type-credit"
                  onClick={() => setType('credit')}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                    type === 'credit'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>💳 বাকি খাতা (Credit)</span>
                </button>
                <button
                  type="button"
                  id="btn-type-cash"
                  onClick={() => setType('cash')}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                    type === 'cash'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>💵 নগদ ক্যাশ (Cash)</span>
                </button>
              </div>
            </div>

            {/* 4. টাকার পরিমাণ ও কুইক চিপস */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                টাকার পরিমাণ (৳) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-lg font-bold">
                  ৳
                </span>
                <input
                  type="number"
                  step="any"
                  id="input-tx-amount"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full pl-9 pr-4 py-2.5 text-lg font-bold bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900"
                />
              </div>

              {/* Quick Amount Buttons */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[50, 100, 500, 1000, 2000, 5000].map((quickVal) => (
                  <button
                    key={quickVal}
                    type="button"
                    onClick={() => {
                      const current = parseFloat(amount) || 0;
                      setAmount(String(current + quickVal));
                    }}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors"
                  >
                    +৳{quickVal}
                  </button>
                ))}
                {amount && (
                  <button
                    type="button"
                    onClick={() => setAmount('')}
                    className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-medium transition-colors"
                  >
                    মুছে দিন
                  </button>
                )}
              </div>
            </div>

            {/* 5. বিবরণ / মালের ফর্দ / নোট */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                বিবরণ / পণ্যের নাম (ঐচ্ছিক)
              </label>
              <input
                type="text"
                id="input-tx-description"
                placeholder="যেমন: মিনিকেট চাল ২৫ কেজি, সোয়াবিন তেল ৫ লিটার বা নগদ"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
              />
            </div>

            {/* 6. তারিখ ও ছবি / রসিদ সংযুক্তি */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">তারিখ</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">কাগজের রসিদ / মেমো ছবি</label>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex-1 py-2 px-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-slate-500" />
                    <span>ক্যামেরা</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2 px-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                    <span>ফাইল</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Attached Image Preview */}
            {imageUrl && (
              <div className="relative inline-block mt-2">
                <img
                  src={imageUrl}
                  alt="রসিদের ছবি"
                  className="w-20 h-20 object-cover rounded-lg border border-slate-300 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1 shadow-xs hover:bg-rose-700"
                  title="ছবি মুছুন"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* 7. Live WhatsApp Notification Preview (PDF requirement) */}
            {type === 'credit' && currentContact && numAmount > 0 && (
              <div className="bg-emerald-50/70 border border-emerald-200/90 rounded-xl p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-emerald-800 font-semibold">
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    হোয়াটসঅ্যাপ অটো নোটিফিকেশন প্রিভিউ
                  </span>
                  <span className="text-[11px] font-normal text-slate-500">
                    {settings.twilioConfigured ? 'টুইলিও এপিআই দিয়ে যাবে' : 'সরাসরি সেন্ড রেডি'}
                  </span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-emerald-100 text-slate-700 font-sans whitespace-pre-line leading-relaxed text-[12px]">
                  {previewWhatsAppMessage}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
              >
                বাতিল
              </button>
              <button
                type="submit"
                id="btn-submit-transaction"
                disabled={isSubmitting}
                className={`flex-1 py-2.5 px-4 rounded-xl text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 ${
                  flow === 'out' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                } ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isSubmitting ? (
                  <span>সংরক্ষণ হচ্ছে...</span>
                ) : (
                  <>
                    <span>{flow === 'out' ? 'বাকি এন্ট্রি করুন' : 'জমা এন্ট্রি করুন'}</span>
                    <span className="text-xs bg-black/20 px-1.5 py-0.5 rounded">
                      {numAmount > 0 ? formatCurrency(numAmount) : '৳'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
=======
  const footer = successInfo ? (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => {
          setSuccessInfo(null);
          setAmount('');
          setDescription('');
          setImageUrl('');
        }}
        className="h-12 flex-1 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98]"
      >
        আরেকটি এন্ট্রি দিন
      </button>
      <button
        type="button"
        onClick={onClose}
        className="h-12 flex-1 rounded-xl bg-slate-900 text-sm font-medium text-white transition-colors hover:bg-slate-800 active:scale-[0.98]"
      >
        সম্পন্ন হয়েছে
      </button>
    </div>
  ) : (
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
        form="form-transaction"
        id="btn-submit-transaction"
        disabled={isSubmitting}
        className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] ${
          flow === 'out' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
        } ${isSubmitting ? 'cursor-not-allowed opacity-70' : ''}`}
      >
        {isSubmitting ? (
          <span>সংরক্ষণ হচ্ছে...</span>
        ) : (
          <>
            <span>{flow === 'out' ? 'বাকি এন্ট্রি করুন' : 'জমা এন্ট্রি করুন'}</span>
            <span className="rounded bg-black/20 px-1.5 py-0.5 text-xs">
              {numAmount > 0 ? formatCurrency(numAmount) : '৳'}
            </span>
          </>
        )}
      </button>
    </div>
  );

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="নতুন লেনদেন এন্ট্রি"
      subtitle="বাকি খাতা বা ক্যাশ ক্যাশবুক এন্ট্রি ও স্বয়ংক্রিয় নোটিফিকেশন"
      footer={footer}
    >
      {successInfo ? (
        /* Post-Submit Success View */
        <div className="space-y-4 p-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">লেনদেন সফলভাবে সংরক্ষিত হয়েছে!</h3>
            <p className="mt-1 text-sm text-slate-500">
              {currentContact?.name}-এর নতুন ব্যালেন্স:{' '}
              <strong className="text-slate-800">
                {formatCurrency(successInfo.updatedContact?.currentBalance || 0)}
              </strong>
            </p>
          </div>

          {/* WhatsApp delivery result */}
          {successInfo.transaction?.type === 'credit' && (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-left text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                <span>হোয়াটসঅ্যাপ নোটিফিকেশন প্রস্তুত</span>
              </div>
              <p className="whitespace-pre-line rounded-lg border border-emerald-100 bg-white p-2.5 font-sans leading-relaxed text-slate-700">
                {successInfo.transaction?.whatsAppMessage || previewWhatsAppMessage}
              </p>

              <a
                href={successInfo.whatsAppResult?.waDirectUrl || `https://wa.me/?text=${encodeURIComponent(previewWhatsAppMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#20bd5a] active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp অ্যাপে সরাসরি পাঠান</span>
              </a>
            </div>
          )}
        </div>
      ) : (
        /* Form View */
        <form id="form-transaction" onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. কাস্টমার নির্বাচন */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700">কাস্টমার / খদ্দের</label>
              <button
                type="button"
                onClick={onOpenNewContact}
                className="text-xs font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
              >
                + নতুন কাস্টমার
              </button>
            </div>
            <select
              id="select-contact-id"
              value={contactId}
              onChange={(e) => setContactId(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">-- কাস্টমার নির্বাচন করুন --</option>
              {contacts.map((c) => (
                <option key={c._id || c.id} value={c._id || c.id}>
                  {c.name} ({c.phone}) — {formatCurrency(c.currentBalance)}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Flow Toggle: পেয়েছি (In) vs দিয়েছি (Out) */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              লেনদেনের ধরন (ফ্লো)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="btn-flow-in"
                onClick={() => setFlow('in')}
                className={`flex h-12 items-center justify-center gap-1.5 rounded-xl border text-[13px] font-semibold transition-all active:scale-[0.98] ${
                  flow === 'in'
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowDownLeft className="h-4 w-4 shrink-0" />
                <span>পেয়েছি (জমা)</span>
              </button>
              <button
                type="button"
                id="btn-flow-out"
                onClick={() => setFlow('out')}
                className={`flex h-12 items-center justify-center gap-1.5 rounded-xl border text-[13px] font-semibold transition-all active:scale-[0.98] ${
                  flow === 'out'
                    ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowUpRight className="h-4 w-4 shrink-0" />
                <span>দিয়েছি (বাকি)</span>
              </button>
            </div>
          </div>

          {/* 3. Transaction Type: বাকি (Credit) vs নগদ (Cash) */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              হিসাবের মাধ্যম (Type)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="btn-type-credit"
                onClick={() => setType('credit')}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-all active:scale-[0.98] ${
                  type === 'credit'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>💳 বাকি খাতা</span>
              </button>
              <button
                type="button"
                id="btn-type-cash"
                onClick={() => setType('cash')}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-all active:scale-[0.98] ${
                  type === 'cash'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>💵 নগদ ক্যাশ</span>
              </button>
            </div>
          </div>

          {/* 4. টাকার পরিমাণ ও কুইক চিপস */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              টাকার পরিমাণ (৳) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-lg font-bold text-slate-400">
                ৳
              </span>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                id="input-tx-amount"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="h-14 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-4 text-xl font-bold text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Quick Amount Buttons */}
            <div className="scrollbar-none -mx-4 mt-2 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {[50, 100, 500, 1000, 2000, 5000].map((quickVal) => (
                <button
                  key={quickVal}
                  type="button"
                  onClick={() => {
                    const current = parseFloat(amount) || 0;
                    setAmount(String(current + quickVal));
                  }}
                  className="shrink-0 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 active:scale-95"
                >
                  +৳{quickVal}
                </button>
              ))}
              {amount && (
                <button
                  type="button"
                  onClick={() => setAmount('')}
                  className="shrink-0 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 active:scale-95"
                >
                  মুছে দিন
                </button>
              )}
            </div>
          </div>

          {/* 5. বিবরণ / মালের ফর্দ / নোট */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              বিবরণ / পণ্যের নাম (ঐচ্ছিক)
            </label>
            <input
              type="text"
              id="input-tx-description"
              placeholder="যেমন: মিনিকেট চাল ২৫ কেজি, সোয়াবিন তেল ৫ লিটার"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* 6. তারিখ ও ছবি / রসিদ সংযুক্তি */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">তারিখ</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                কাগজের রসিদ / মেমো ছবি
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex h-12 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98]"
                >
                  <Camera className="h-4 w-4 text-slate-500" />
                  <span>ক্যামেরা</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-12 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98]"
                >
                  <ImageIcon className="h-4 w-4 text-slate-500" />
                  <span>ফাইল</span>
                </button>
              </div>
            </div>
          </div>

          {/* Attached Image Preview */}
          {imageUrl && (
            <div className="relative inline-block">
              <img
                src={imageUrl}
                alt="রসিদের ছবি"
                className="h-20 w-20 rounded-lg border border-slate-300 object-cover shadow-xs"
              />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="absolute -right-2 -top-2 rounded-full bg-rose-600 p-1.5 text-white shadow-xs hover:bg-rose-700"
                title="ছবি মুছুন"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* 7. Live WhatsApp Notification Preview */}
          {type === 'credit' && currentContact && numAmount > 0 && (
            <div className="space-y-1.5 rounded-xl border border-emerald-200/90 bg-emerald-50/70 p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-1 font-semibold text-emerald-800">
                <span className="flex items-center gap-1">
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                  হোয়াটসঅ্যাপ অটো নোটিফিকেশন প্রিভিউ
                </span>
                <span className="text-[11px] font-normal text-slate-500">
                  {settings.twilioConfigured ? 'টুইলিও এপিআই দিয়ে যাবে' : 'সরাসরি সেন্ড রেডি'}
                </span>
              </div>
              <div className="whitespace-pre-line rounded-lg border border-emerald-100 bg-white p-2.5 font-sans text-[12px] leading-relaxed text-slate-700">
                {previewWhatsAppMessage}
              </div>
            </div>
          )}
        </form>
      )}
    </Sheet>
>>>>>>> master
  );
};
