import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, Image as ImageIcon, MessageCircle, AlertCircle, CheckCircle2, ArrowDownLeft, ArrowUpRight, Sparkles, Loader2 } from 'lucide-react';
import { Contact, ShopSettings, TransactionType, TransactionFlow } from '../types';
import { api } from '../services/api';
import { formatCurrency, compressImageFile, generateBakiMessage } from '../utils/helpers';
import { Sheet } from './Sheet';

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

const MAX_IMAGES = 5;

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
  const [images, setImages] = useState<string[]>([]);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<any | null>(null);

  // AI auto-fill state. The last AI-suggested values are tracked so a
  // later re-analysis (e.g. after adding/removing an image) only refills
  // a field the user hasn't since edited by hand — auto-fill should help,
  // never silently overwrite a deliberate manual correction.
  const [isExtracting, setIsExtracting] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const lastAiDescriptionRef = useRef<string>('');
  const lastAiAmountRef = useRef<string>('');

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
      setImages([]);
      setError(null);
      setSuccessInfo(null);
      setDate(new Date().toISOString().split('T')[0]);
      setIsExtracting(false);
      setAiNotice(null);
      lastAiDescriptionRef.current = '';
      lastAiAmountRef.current = '';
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

  // Runs AI extraction across the full current image set and auto-fills
  // description/amount — but only into fields still "pristine" (empty, or
  // exactly equal to the last AI suggestion), so a value the user typed by
  // hand is never silently overwritten by a later re-analysis.
  const runAiExtraction = async (imageList: string[]) => {
    if (imageList.length === 0) {
      setAiNotice(null);
      return;
    }
    setIsExtracting(true);
    setAiNotice(null);
    try {
      const result = await api.extractTransactionDetails(imageList);
      if (result.detected) {
        setDescription((prev) => (prev === '' || prev === lastAiDescriptionRef.current ? result.description : prev));
        lastAiDescriptionRef.current = result.description;

        if (result.amount != null && result.amount > 0) {
          const suggested = String(result.amount);
          setAmount((prev) => (prev === '' || prev === lastAiAmountRef.current ? suggested : prev));
          lastAiAmountRef.current = suggested;
        } else {
          // Confidence threshold not met (FRS §3): leave the amount field
          // as-is for manual entry instead of guessing.
          lastAiAmountRef.current = '';
        }
      } else {
        setAiNotice('ছবিতে কোনো বিবরণ শনাক্ত করা যায়নি। অনুগ্রহ করে ম্যানুয়ালি লিখুন।');
      }
    } catch {
      setAiNotice('ছবি বিশ্লেষণ করা যায়নি। অনুগ্রহ করে ম্যানুয়ালি লিখুন।');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // allow re-selecting the same file(s) later
    if (files.length === 0) return;

    if (images.length + files.length > MAX_IMAGES) {
      setError(`একবারে সর্বোচ্চ ${MAX_IMAGES}টি ছবি যোগ করা যাবে।`);
      return;
    }

    try {
      const compressed = await Promise.all(files.map((f) => compressImageFile(f, 1200, 0.75)));
      const nextImages = [...images, ...compressed];
      setImages(nextImages);
      setError(null);
      await runAiExtraction(nextImages);
    } catch {
      setError('ছবি প্রসেস করতে সমস্যা হয়েছে। অন্য ছবি নির্বাচন করুন।');
    }
  };

  const removeImage = (index: number) => {
    const nextImages = images.filter((_, i) => i !== index);
    setImages(nextImages);
    runAiExtraction(nextImages);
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
        // The upload UI accepts several images to give the AI recognizer
        // more to work with, but the transaction record keeps a single
        // representative receipt image, matching the rest of the app
        // (customer ledger, receipt viewer) — the first photo is saved.
        imageUrl: images[0] || '',
        date: new Date(date).toISOString(),
      });

      setSuccessInfo(response);
      onSuccess(response);
    } catch (err: any) {
      setError(err.message || 'লেনদেন সংরক্ষণ করতে ব্যর্থ হয়েছে');
    } finally {
      setIsSubmitting(false);
    }
  };

  const footer = successInfo ? (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => {
          setSuccessInfo(null);
          setAmount('');
          setDescription('');
          setImages([]);
          setAiNotice(null);
          lastAiDescriptionRef.current = '';
          lastAiAmountRef.current = '';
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

          {/* 4. তারিখ ও ছবি / রসিদ সংযুক্তি — AI বিশ্লেষণ এর জন্য একাধিক ছবি নেওয়া যায় */}
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-700">
                পণ্য বা রসিদের ছবি (ঐচ্ছিক)
              </label>
              <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                <Sparkles className="h-3 w-3" />
                <span>AI স্বয়ংক্রিয় বিবরণ ও দাম সনাক্তকরণ</span>
              </span>
            </div>
            <p className="mb-2 text-[11px] leading-snug text-slate-400">
              একাধিক ছবি দিলে (যেমন কয়েকটি পণ্যের প্যাকেট বা রসিদের একাধিক অংশ) AI সবগুলো
              বিশ্লেষণ করে বিবরণ ও দাম আন্দাজ করবে — প্রথম ছবিটি লেনদেনের সাথে সংরক্ষিত হবে।
            </p>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={handleImagesChange}
                className="hidden"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImagesChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={images.length >= MAX_IMAGES}
                className="flex h-12 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera className="h-4 w-4 text-slate-500" />
                <span>ক্যামেরা</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={images.length >= MAX_IMAGES}
                className="flex h-12 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImageIcon className="h-4 w-4 text-slate-500" />
                <span>ফাইল (একাধিক)</span>
              </button>
            </div>

            {/* Thumbnails with per-image delete */}
            {images.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {images.map((src, index) => (
                  <div key={index} className="relative">
                    <img
                      src={src}
                      alt={`ছবি ${index + 1}`}
                      className="h-16 w-16 rounded-lg border border-slate-300 object-cover shadow-xs"
                    />
                    {index === 0 && (
                      <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-slate-900/80 px-1 text-[9px] font-medium leading-tight text-white">
                        সংরক্ষিত হবে
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -right-1.5 -top-1.5 rounded-full bg-rose-600 p-1 text-white shadow-xs hover:bg-rose-700"
                      title="ছবি মুছুন"
                      aria-label={`ছবি ${index + 1} মুছুন`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Loading state while Claude analyzes the images */}
            {isExtracting && (
              <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>AI ছবি বিশ্লেষণ করছে, একটু অপেক্ষা করুন...</span>
              </div>
            )}

            {/* Non-blocking fallback notice — recognition failing or finding
                nothing never prevents manually filling in the form. */}
            {!isExtracting && aiNotice && (
              <div className="mt-2.5 flex items-start justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <span>{aiNotice}</span>
                <button
                  type="button"
                  onClick={() => setAiNotice(null)}
                  className="shrink-0 text-amber-400 hover:text-amber-600"
                  aria-label="বন্ধ করুন"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* 5. বিবরণ / মালের ফর্দ / নোট */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              বিবরণ / পণ্যের নাম (ঐচ্ছিক)
              {isExtracting && <span className="ml-1 font-normal text-emerald-600">— AI দিয়ে পূরণ হচ্ছে...</span>}
            </label>
            <input
              type="text"
              id="input-tx-description"
              placeholder="যেমন: মিনিকেট চাল ২৫ কেজি, সোয়াবিন তেল ৫ লিটার — অথবা ছবি দিন, AI নিজে পূরণ করবে"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* 6. টাকার পরিমাণ ও কুইক চিপস */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              টাকার পরিমাণ (৳) <span className="text-rose-500">*</span>
              {isExtracting && <span className="ml-1 font-normal text-emerald-600">— AI দিয়ে পূরণ হচ্ছে...</span>}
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

          {/* 7. তারিখ */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">তারিখ</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* 8. Live WhatsApp Notification Preview */}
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
  );
};
