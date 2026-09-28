import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Camera,
  Image as ImageIcon,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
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

interface LineItem {
  id: string;
  name: string;
  price: string;
}

const MAX_IMAGES = 5;

function newItemId(): string {
  return `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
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
  const [images, setImages] = useState<string[]>([]);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<any | null>(null);

  const [isExtracting, setIsExtracting] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const aiPriceByNameRef = useRef<Map<string, string>>(new Map());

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
      setLineItems([]);
      setError(null);
      setSuccessInfo(null);
      setDate(new Date().toISOString().split('T')[0]);
      setIsExtracting(false);
      setAiNotice(null);
      aiPriceByNameRef.current = new Map();
    }
  }, [isOpen, selectedContact, initialFlow, initialType, contacts]);

  if (!isOpen) return null;

  const currentContact = contacts.find((c) => (c._id || c.id) === contactId);

  const hasLineItems = lineItems.length > 0;
  const computedDescription = lineItems.map((r) => r.name.trim()).filter(Boolean).join(', ');
  const lineItemsTotal = lineItems.reduce((sum, r) => sum + (parseFloat(r.price) || 0), 0);
  const computedAmountStr = lineItemsTotal > 0 ? String(lineItemsTotal) : '';

  const effectiveDescription = hasLineItems ? computedDescription : description;
  const effectiveAmountStr = hasLineItems ? computedAmountStr : amount;

  const numAmount = parseFloat(effectiveAmountStr) || 0;
  const currentBal = currentContact?.currentBalance || 0;
  const balanceModifier = flow === 'in' ? numAmount : -numAmount;
  const projectedBalance = currentBal + balanceModifier;

  const previewWhatsAppMessage =
    currentContact && numAmount > 0
      ? generateBakiMessage({
          contactName: currentContact.name,
          amount: numAmount,
          flow,
          newBalance: projectedBalance,
          shopName: settings.shopName || 'আপনার মুদি দোকান',
        })
      : '';

  const runAiExtraction = async (imageList: string[]) => {
    if (imageList.length === 0) {
      setAiNotice(null);
      return;
    }
    setIsExtracting(true);
    setAiNotice(null);
    try {
      const result = await api.extractTransactionDetails(imageList);
      if (result.items.length > 0) {
        setLineItems((prev) => {
          const next = [...prev];
          for (const found of result.items) {
            const trimmedName = found.name?.trim();
            if (!trimmedName) continue;
            const key = trimmedName.toLowerCase();
            const priceStr = found.price != null && found.price > 0 ? String(found.price) : '';
            const existingIdx = next.findIndex((row) => row.name.trim().toLowerCase() === key);
            if (existingIdx === -1) {
              next.push({ id: newItemId(), name: trimmedName, price: priceStr });
            } else if (
              next[existingIdx].price === '' ||
              next[existingIdx].price === aiPriceByNameRef.current.get(key)
            ) {
              next[existingIdx] = { ...next[existingIdx], price: priceStr };
            }
            aiPriceByNameRef.current.set(key, priceStr);
          }
          return next;
        });
      } else {
        if (result.error) console.error('AI extraction error:', result.error);
        setAiNotice('ছবিতে কোনো পণ্য শনাক্ত করা যায়নি। অনুগ্রহ করে নিচে ম্যানুয়ালি যোগ করুন।');
      }
    } catch {
      setAiNotice('ছবি বিশ্লেষণ করা যায়নি। অনুগ্রহ করে ম্যানুয়ালি যোগ করুন।');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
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

  const addLineItem = () => {
    setLineItems((prev) => [...prev, { id: newItemId(), name: '', price: '' }]);
  };

  const updateLineItemName = (id: string, name: string) => {
    setLineItems((prev) => prev.map((row) => (row.id === id ? { ...row, name } : row)));
  };

  const updateLineItemPrice = (id: string, price: string) => {
    setLineItems((prev) => prev.map((row) => (row.id === id ? { ...row, price } : row)));
  };

  const removeLineItem = (id: string) => {
    setLineItems((prev) => prev.filter((row) => row.id !== id));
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
        description: effectiveDescription,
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
          setLineItems([]);
          setAiNotice(null);
          aiPriceByNameRef.current = new Map();
        }}
        className="h-12 flex-1 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98]"
      >
        আরেকটি এন্ট্রি
      </button>
      <button
        type="button"
        onClick={onClose}
        className="h-12 flex-1 rounded-xl bg-slate-900 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98]"
      >
        সম্পন্ন হয়েছে
      </button>
    </div>
  ) : (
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
        form="form-transaction"
        id="btn-submit-transaction"
        disabled={isSubmitting}
        className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white shadow-sm transition-all active:scale-[0.98] ${
          flow === 'out'
            ? 'bg-rose-600 shadow-rose-600/25 hover:bg-rose-700'
            : 'bg-emerald-600 shadow-emerald-600/25 hover:bg-emerald-700'
        } ${isSubmitting ? 'cursor-not-allowed opacity-70' : ''}`}
      >
        {isSubmitting ? (
          <>
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            <span>সংরক্ষণ হচ্ছে...</span>
          </>
        ) : (
          <>
            <span>{flow === 'out' ? 'বাকি এন্ট্রি করুন' : 'জমা এন্ট্রি করুন'}</span>
            {numAmount > 0 && (
              <span className="rounded-md bg-black/20 px-2 py-0.5 text-xs font-bold">
                {formatCurrency(numAmount)}
              </span>
            )}
          </>
        )}
      </button>
    </div>
  );

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="নতুন লেনদেন"
      subtitle="বাকি খাতা বা নগদ ক্যাশবুক এন্ট্রি ও স্বয়ংক্রিয় নোটিফিকেশন"
      footer={footer}
    >
      {successInfo ? (
        /* ── Success view ── */
        <div className="space-y-5 p-5 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">লেনদেন সংরক্ষিত হয়েছে!</h3>
            <p className="mt-1 text-sm text-slate-500">
              {currentContact?.name}-এর নতুন ব্যালেন্স:{' '}
              <strong className={`${(successInfo.updatedContact?.currentBalance || 0) < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {formatCurrency(Math.abs(successInfo.updatedContact?.currentBalance || 0))}
              </strong>
            </p>
          </div>

          {successInfo.transaction?.type === 'credit' && (
            <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-left text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                <span>হোয়াটসঅ্যাপ নোটিফিকেশন প্রস্তুত</span>
              </div>
              <p className="whitespace-pre-line rounded-xl border border-emerald-100 bg-white p-3 font-sans leading-relaxed text-slate-700">
                {successInfo.transaction?.whatsAppMessage || previewWhatsAppMessage}
              </p>
              <a
                href={
                  successInfo.whatsAppResult?.waDirectUrl ||
                  `https://wa.me/?text=${encodeURIComponent(previewWhatsAppMessage)}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#20bd5a] active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp অ্যাপে পাঠান</span>
              </a>
            </div>
          )}
        </div>
      ) : (
        /* ── Form view ── */
        <form id="form-transaction" onSubmit={handleSubmit} className="divide-y divide-slate-100">

          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 bg-rose-50 px-5 py-3 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* ── Section 1: Customer ── */}
          <div className="px-5 py-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label htmlFor="select-contact-id" className="text-sm font-semibold text-slate-800">
                কাস্টমার
              </label>
              <button
                type="button"
                onClick={onOpenNewContact}
                className="flex items-center gap-0.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                নতুন কাস্টমার
              </button>
            </div>
            <select
              id="select-contact-id"
              value={contactId}
              onChange={(e) => setContactId(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            >
              <option value="">-- কাস্টমার নির্বাচন করুন --</option>
              {contacts.map((c) => (
                <option key={c._id || c.id} value={c._id || c.id}>
                  {c.name} ({c.phone}) — {c.currentBalance < 0 ? 'বাকি ' : 'জমা '}{formatCurrency(Math.abs(c.currentBalance))}
                </option>
              ))}
            </select>

            {/* Live balance preview */}
            {currentContact && (
              <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                <span className="text-slate-500">বর্তমান:</span>
                <span className={`font-bold ${currentContact.currentBalance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {formatCurrency(Math.abs(currentContact.currentBalance))}
                  {currentContact.currentBalance < 0 ? ' বাকি' : ' জমা'}
                </span>
                {numAmount > 0 && (
                  <>
                    <span className="text-slate-300">→</span>
                    <span className={`font-bold ${projectedBalance < 0 ? 'text-rose-600' : projectedBalance > 0 ? 'text-emerald-600' : 'text-slate-600'}`}>
                      {formatCurrency(Math.abs(projectedBalance))}
                      {projectedBalance < 0 ? ' বাকি' : projectedBalance > 0 ? ' জমা' : ' সমান'}
                    </span>
                    <span className="text-slate-400">(এন্ট্রির পরে)</span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* ── Section 2: Flow + Type ── */}
          <div className="px-5 py-4">
            <p className="mb-2 text-sm font-semibold text-slate-800">লেনদেনের ধরন</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="btn-flow-in"
                onClick={() => setFlow('in')}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl border text-center transition-all active:scale-[0.98] ${
                  flow === 'in'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1 text-sm font-bold">
                  <ArrowDownLeft className="h-4 w-4" />
                  পেয়েছি
                </span>
                <span className="text-[10px] font-normal opacity-70">টাকা জমা হয়েছে</span>
              </button>
              <button
                type="button"
                id="btn-flow-out"
                onClick={() => setFlow('out')}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl border text-center transition-all active:scale-[0.98] ${
                  flow === 'out'
                    ? 'border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1 text-sm font-bold">
                  <ArrowUpRight className="h-4 w-4" />
                  দিয়েছি
                </span>
                <span className="text-[10px] font-normal opacity-70">বাকিতে দেওয়া হয়েছে</span>
              </button>
            </div>

            {/* Type sub-toggle */}
            <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                id="btn-type-credit"
                onClick={() => setType('credit')}
                className={`flex h-9 flex-1 items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-all active:scale-[0.98] ${
                  type === 'credit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                💳 বাকি খাতা
              </button>
              <button
                type="button"
                id="btn-type-cash"
                onClick={() => setType('cash')}
                className={`flex h-9 flex-1 items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-all active:scale-[0.98] ${
                  type === 'cash' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                💵 নগদ ক্যাশ
              </button>
            </div>
          </div>

          {/* ── Section 3: Amount ── */}
          <div className="px-5 py-4">
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              টাকার পরিমাণ
              {hasLineItems && (
                <span className="ml-2 text-xs font-normal text-slate-400">— তালিকার যোগফল, উপরে সম্পাদনা করুন</span>
              )}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-2xl font-bold text-slate-300">
                ৳
              </span>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                id="input-tx-amount"
                placeholder="0"
                value={effectiveAmountStr}
                onChange={(e) => setAmount(e.target.value)}
                readOnly={hasLineItems}
                required
                className={`h-16 w-full rounded-xl border pl-10 pr-4 text-2xl font-bold tracking-tight focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                  hasLineItems
                    ? 'cursor-default border-slate-200 bg-slate-50 text-slate-600'
                    : flow === 'out'
                      ? 'border-rose-200 bg-white text-rose-700 focus:border-rose-400'
                      : 'border-emerald-200 bg-white text-emerald-700 focus:border-emerald-400'
                }`}
              />
            </div>

            {/* Quick amount chips */}
            {!hasLineItems && (
              <div className="scrollbar-none -mx-5 mt-2.5 flex gap-2 overflow-x-auto px-5">
                {[50, 100, 200, 500, 1000, 2000, 5000].map((quickVal) => (
                  <button
                    key={quickVal}
                    type="button"
                    onClick={() => {
                      const current = parseFloat(amount) || 0;
                      setAmount(String(current + quickVal));
                    }}
                    className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 active:scale-95"
                  >
                    +{quickVal}
                  </button>
                ))}
                {amount && (
                  <button
                    type="button"
                    onClick={() => setAmount('')}
                    className="shrink-0 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 active:scale-95"
                  >
                    মুছুন
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ── Section 4: Description ── */}
          <div className="px-5 py-4">
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              বিবরণ / পণ্যের নাম
              {hasLineItems && (
                <span className="ml-2 text-xs font-normal text-slate-400">— তালিকা থেকে তৈরি</span>
              )}
            </label>
            <input
              type="text"
              id="input-tx-description"
              placeholder="যেমন: মিনিকেট চাল ২৫ কেজি, সোয়াবিন তেল ৫ লিটার"
              value={effectiveDescription}
              onChange={(e) => setDescription(e.target.value)}
              readOnly={hasLineItems}
              className={`h-12 w-full rounded-xl border px-3 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                hasLineItems
                  ? 'cursor-default border-slate-200 bg-slate-50 text-slate-500'
                  : 'border-slate-300 bg-white text-slate-800 focus:border-emerald-500'
              }`}
            />
          </div>

          {/* ── Section 5: Date ── */}
          <div className="px-5 py-4">
            <label className="mb-2 block text-sm font-semibold text-slate-800">তারিখ</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          {/* ── Section 6: AI Photo + Line Items ── */}
          <div className="px-5 py-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-slate-800">
                ছবি ও পণ্য তালিকা
              </label>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                <Sparkles className="h-3 w-3" />
                AI স্বয়ংক্রিয় সনাক্তকরণ
              </span>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-slate-400">
              ছবি দিলে AI পণ্যের নাম ও দাম স্বয়ংক্রিয়ভাবে পূরণ করবে। প্রথম ছবিটি রসিদ হিসেবে সংরক্ষিত হয়।
            </p>

            {/* Hidden file inputs */}
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={handleImagesChange} className="hidden" />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleImagesChange} className="hidden" />

            {/* Upload buttons */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={images.length >= MAX_IMAGES}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera className="h-4 w-4 text-slate-500" />
                ক্যামেরা
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={images.length >= MAX_IMAGES}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImageIcon className="h-4 w-4 text-slate-500" />
                ছবি নির্বাচন
              </button>
            </div>

            {/* Thumbnails */}
            {images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {images.map((src, index) => (
                  <div key={index} className="relative">
                    <img
                      src={src}
                      alt={`ছবি ${index + 1}`}
                      className={`h-16 w-16 rounded-xl object-cover shadow-sm ${index === 0 ? 'ring-2 ring-emerald-500' : 'ring-1 ring-slate-200'}`}
                    />
                    {index === 0 && (
                      <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
                        রসিদ
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm hover:bg-rose-600"
                      aria-label={`ছবি ${index + 1} মুছুন`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* AI analyzing */}
            {isExtracting && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>AI ছবি বিশ্লেষণ করছে...</span>
              </div>
            )}

            {/* AI notice */}
            {!isExtracting && aiNotice && !hasLineItems && (
              <div className="mt-3 flex items-start justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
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

            {/* Line items */}
            <div className="mt-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600">পণ্যের তালিকা</span>
                <button
                  type="button"
                  onClick={addLineItem}
                  className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  পণ্য যোগ করুন
                </button>
              </div>

              {lineItems.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-3 text-center text-xs text-slate-400">
                  ছবি দিন বা ম্যানুয়ালি যোগ করুন
                </p>
              ) : (
                <div className="space-y-2">
                  {/* Column headers */}
                  <div className="flex items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <span className="flex-1">পণ্যের নাম</span>
                    <span className="w-24 shrink-0 text-right sm:w-28">দাম (৳)</span>
                    <span className="w-9 shrink-0" />
                  </div>
                  {lineItems.map((row) => (
                    <div key={row.id} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => updateLineItemName(row.id, e.target.value)}
                        placeholder="পণ্যের নাম"
                        className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                      <div className="relative w-24 shrink-0 sm:w-28">
                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-sm font-bold text-slate-400">
                          ৳
                        </span>
                        <input
                          type="number"
                          step="any"
                          inputMode="decimal"
                          value={row.price}
                          onChange={(e) => updateLineItemPrice(row.id, e.target.value)}
                          placeholder="0"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-6 pr-2 text-sm font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLineItem(row.id)}
                        className="flex h-11 w-9 shrink-0 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500"
                        aria-label="পণ্য মুছুন"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm font-bold text-white">
                    <span>সর্বমোট</span>
                    <span>{formatCurrency(lineItemsTotal)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Section 7: WhatsApp Preview (credit only) ── */}
          {type === 'credit' && currentContact && numAmount > 0 && (
            <div className="px-5 py-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                    WhatsApp প্রিভিউ
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {settings.twilioConfigured ? 'Twilio দিয়ে পাঠাবে' : 'সরাসরি লিঙ্ক রেডি'}
                  </span>
                </div>
                <div className="whitespace-pre-line rounded-xl border border-emerald-100 bg-white p-3 font-sans text-xs leading-relaxed text-slate-700">
                  {previewWhatsAppMessage}
                </div>
              </div>
            </div>
          )}
        </form>
      )}
    </Sheet>
  );
};
