import React, { useState } from 'react';
import { Store, User, Phone, MapPin, MessageCircle, CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { ShopSettings } from '../types';
import { api } from '../services/api';
import { Sheet } from './Sheet';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ShopSettings;
  onUpdateSettings: (newSettings: ShopSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [shopName, setShopName] = useState(settings.shopName || '');
  const [ownerName, setOwnerName] = useState(settings.ownerName || '');
  const [phone, setPhone] = useState(settings.phone || '');
  const [address, setAddress] = useState(settings.address || '');
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [testPhone, setTestPhone] = useState('01711223344');
  const [testResult, setTestResult] = useState<any | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg(null);
    try {
      const updated = await api.updateSettings({ shopName, ownerName, phone, address });
      onUpdateSettings(updated);
      setSuccessMsg('দোকানের সেটিংস সফলভাবে আপডেট হয়েছে!');
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      alert('সেটিংস আপডেট করতে ব্যর্থ: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestWhatsApp = async () => {
    if (!testPhone) return;
    setIsTesting(true);
    setTestResult(null);
    try {
      const msg = `টেস্ট বার্তা: ${shopName || 'আমাদের দোকান'} থেকে ডিজিটাল বাকি খাতার হোয়াটসঅ্যাপ নোটিফিকেশন সিস্টেম সফলভাবে পরীক্ষিত হয়েছে!`;
      const res = await api.sendWhatsAppMessage(testPhone, msg);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
    } finally {
      setIsTesting(false);
    }
  };

  const inputClass =
    'h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30';

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="দোকান সেটিংস"
      subtitle="রসিদের নাম, ফোন এবং হোয়াটসঅ্যাপ মেসেজিং কনফিগারেশন"
      maxWidthClass="sm:max-w-xl"
      footer={
        <div className="flex items-center gap-3">
          <button
            type="submit"
            form="form-shop-settings"
            disabled={isSaving}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-70"
          >
            {isSaving ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                <span>সংরক্ষণ হচ্ছে...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>সেটিংস সেভ করুন</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl border border-slate-200 px-5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 active:scale-[0.98]"
          >
            বন্ধ করুন
          </button>
        </div>
      }
    >
      <div className="space-y-6 p-5">
        {/* Success notification */}
        {successMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* ── Shop Profile Form ── */}
        <form id="form-shop-settings" onSubmit={handleSave} className="space-y-5">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <span className="h-px flex-1 bg-slate-200" />
              দোকানের তথ্য
              <span className="h-px flex-1 bg-slate-200" />
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  দোকান / ব্যবসার নাম
                </label>
                <div className="relative">
                  <Store className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="যেমন: মেসার্স সুজন স্টোর"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  মালিকের নাম
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="যেমন: মোঃ সুজন মিয়া"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  দোকানের মোবাইল নম্বর
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  ঠিকানা
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="যেমন: নতুন বাজার, ঢাকা"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* ── WhatsApp Integration ── */}
        <div>
          <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <span className="h-px flex-1 bg-slate-200" />
            WhatsApp নোটিফিকেশন
            <span className="h-px flex-1 bg-slate-200" />
          </h3>

          {/* Status badge */}
          <div className={`mb-3 flex items-center justify-between gap-2 rounded-xl border p-3 ${
            settings.twilioConfigured
              ? 'border-emerald-200 bg-emerald-50'
              : 'border-amber-200 bg-amber-50'
          }`}>
            <div className="flex items-center gap-2">
              <MessageCircle className={`h-4 w-4 ${settings.twilioConfigured ? 'text-emerald-600' : 'text-amber-600'}`} />
              <span className={`text-sm font-semibold ${settings.twilioConfigured ? 'text-emerald-800' : 'text-amber-800'}`}>
                {settings.twilioConfigured ? 'Twilio API কানেক্টেড' : 'সরাসরি লিঙ্ক মোড সক্রিয়'}
              </span>
            </div>
            {settings.twilioConfigured && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs leading-relaxed text-slate-600">
              {settings.twilioConfigured
                ? 'আপনার Twilio ক্রেডেনশিয়াল সক্রিয় থাকায় বার্তা ব্যাকএন্ড থেকে সরাসরি গ্রাহকের WhatsApp-এ পৌঁছে যাচ্ছে।'
                : 'পরিবেশের .env ফাইলে TWILIO_ACCOUNT_SID ও TWILIO_AUTH_TOKEN দিলে সরাসরি API ব্যবহার হবে। এখন "WhatsApp অ্যাপে পাঠান" বাটনে ক্লিক করলে ১-ক্লিকেই চ্যাটে বার্তা খুলে যায়।'}
            </p>

            {/* Test dispatcher */}
            <div className="mt-3.5 border-t border-slate-200 pt-3.5">
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                টেস্ট বার্তা পাঠান
              </label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  inputMode="tel"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
                <button
                  type="button"
                  onClick={handleTestWhatsApp}
                  disabled={isTesting}
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-95 disabled:opacity-70"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isTesting ? 'পাঠাচ্ছে...' : 'টেস্ট'}</span>
                </button>
              </div>

              {testResult && (
                <div className={`mt-2.5 rounded-xl border p-3 text-xs ${
                  testResult.success
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}>
                  <div className="flex items-center gap-1.5 font-semibold">
                    {testResult.success
                      ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      : <AlertCircle className="h-3.5 w-3.5 text-rose-600" />}
                    ফলাফল: {testResult.success ? 'সফল' : 'ব্যর্থ'}
                  </div>
                  {testResult.waDirectUrl && (
                    <a
                      href={testResult.waDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-block font-semibold text-emerald-700 underline"
                    >
                      WhatsApp-এ সরাসরি দেখুন ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  );
};
