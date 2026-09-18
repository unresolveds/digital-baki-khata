import React, { useState } from 'react';
<<<<<<< HEAD
import { X, Store, User, Phone, MapPin, MessageCircle, CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import { ShopSettings } from '../types';
import { api } from '../services/api';
=======
import { Store, User, Phone, MapPin, MessageCircle, CheckCircle2, Send } from 'lucide-react';
import { ShopSettings } from '../types';
import { api } from '../services/api';
import { Sheet } from './Sheet';
>>>>>>> master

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

  // Test WhatsApp simulator state
  const [testPhone, setTestPhone] = useState('01711223344');
  const [testResult, setTestResult] = useState<any | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg(null);
    try {
      const updated = await api.updateSettings({
        shopName,
        ownerName,
        phone,
        address,
      });
      onUpdateSettings(updated);
<<<<<<< HEAD
      setSuccessMsg('দোকানের সেটিংস সফলভাবে আপডেট হয়েছে!');
=======
      setSuccessMsg('দোকানের সেটিংস সফলভাবে আপডেট হয়েছে!');
>>>>>>> master
      setTimeout(() => setSuccessMsg(null), 3000);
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
<<<<<<< HEAD
      const msg = `টেস্ট বার্তা: ${shopName || 'আমাদের দোকান'} থেকে ডিজিটাল বাকি খাতার হোয়াটসঅ্যাপ নোটিফিকেশন সিস্টেম সফলভাবে পরীক্ষিত হয়েছে!`;
=======
      const msg = `টেস্ট বার্তা: ${shopName || 'আমাদের দোকান'} থেকে ডিজিটাল বাকি খাতার হোয়াটসঅ্যাপ নোটিফিকেশন সিস্টেম সফলভাবে পরীক্ষিত হয়েছে!`;
>>>>>>> master
      const res = await api.sendWhatsAppMessage(testPhone, msg);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message });
    } finally {
      setIsTesting(false);
    }
  };

<<<<<<< HEAD
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div 
        className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden max-h-[90vh] flex flex-col"
        role="dialog"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h2 className="text-lg font-bold text-slate-900">দোকান সেটিংস ও হোয়াটসঅ্যাপ কনফিগারেশন</h2>
            <p className="text-xs text-slate-500 mt-0.5">রসিদের নাম, ফোন এবং মেসেজিং প্যারামিটার</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6">
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Shop Profile Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              সাধারণ দোকানের তথ্য
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  দোকান / ব্যবসার নাম
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="যেমন: মেসার্স সুজন স্টোর"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  স্বত্বাধিকারী / মালিকের নাম
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="যেমন: মোঃ সুজন মিয়া"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  দোকানের মোবাইল নম্বর
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বাজার / দোকানের ঠিকানা
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="যেমন: নতুন বাজার, মিরপুর, ঢাকা"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={isSaving}
                className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                {isSaving ? 'সংরক্ষণ হচ্ছে...' : 'দোকানের তথ্য সেভ করুন'}
              </button>
            </div>
          </form>

          {/* Twilio WhatsApp Integration Section */}
          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-between">
              <span>WhatsApp নোটিফিকেশন ইঞ্জিন</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                settings.twilioConfigured ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {settings.twilioConfigured ? 'Twilio API কানেক্টেড' : 'সরাসরি লিঙ্ক ও টেস্ট মোড'}
              </span>
            </h3>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800">
                    স্বয়ংক্রিয় বাকি নোটিফিকেশন বার্তা
                  </p>
                  <p className="mt-0.5 text-slate-500 leading-relaxed">
                    যখনই কোনো কাস্টমারকে বাকি (Credit) পণ্য দেওয়া হয় বা জমা নেওয়া হয়, ব্যাকএন্ড স্বয়ংক্রিয়ভাবে নোটিফিকেশন তৈরি করে।
                    {settings.twilioConfigured
                      ? ' আপনার Twilio ক্রেডেনশিয়াল সক্রিয় থাকায় বার্তা ব্যাকএন্ড থেকে সরাসরি গ্রাহকের WhatsApp-এ চলে যাচ্ছে।'
                      : ' পরিবেশের .env ফাইলে TWILIO_ACCOUNT_SID ও TWILIO_AUTH_TOKEN প্রদান করলে এটি সরাসরি Twilio WhatsApp API ব্যবহার করবে। এছাড়া যেকোনো সময় "WhatsApp অ্যাপে পাঠান" বাটনে ক্লিক করলে ১-ক্লিকেই গ্রাহকের চ্যাটে বার্তাটি খুলে যায়।'}
                  </p>
                </div>
              </div>

              {/* Test Message Dispatcher */}
              <div className="pt-2 border-t border-slate-200 mt-2">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  টেস্ট বার্তা পাঠিয়ে যাচাই করুন:
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleTestWhatsApp}
                    disabled={isTesting}
                    className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center gap-1 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isTesting ? 'পাঠাচ্ছে...' : 'টেস্ট পাঠান'}</span>
                  </button>
                </div>

                {testResult && (
                  <div className="mt-2 p-2 bg-white rounded-lg border border-slate-200 text-[11px]">
                    <div className="font-semibold text-slate-700">
                      ফলাফল: {testResult.success ? 'সফল (Success)' : 'ব্যর্থ'}
                    </div>
                    {testResult.waDirectUrl && (
                      <a
                        href={testResult.waDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-1 text-emerald-600 font-semibold underline"
                      >
                        WhatsApp-এ সরাসরি দেখতে ক্লিক করুন ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
=======
  const inputClass =
    'h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500';

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="দোকান সেটিংস"
      subtitle="রসিদের নাম, ফোন এবং হোয়াটসঅ্যাপ মেসেজিং প্যারামিটার"
      maxWidthClass="sm:max-w-xl"
      footer={
        <div className="flex items-center gap-3">
          <button
            type="submit"
            form="form-shop-settings"
            disabled={isSaving}
            className="h-12 flex-1 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-70"
          >
            {isSaving ? 'সংরক্ষণ হচ্ছে...' : 'দোকানের তথ্য সেভ করুন'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98]"
>>>>>>> master
          >
            সম্পন্ন
          </button>
        </div>
<<<<<<< HEAD
      </div>
    </div>
=======
      }
    >
      <div className="space-y-6 p-4 sm:p-5">
        {successMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Shop Profile Form */}
        <form id="form-shop-settings" onSubmit={handleSave} className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            সাধারণ দোকানের তথ্য
          </h3>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                স্বত্বাধিকারী / মালিকের নাম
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                বাজার / দোকানের ঠিকানা
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="যেমন: নতুন বাজার, মিরপুর, ঢাকা"
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </form>

        {/* Twilio WhatsApp Integration Section */}
        <div className="border-t border-slate-200 pt-4">
          <h3 className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>WhatsApp নোটিফিকেশন ইঞ্জিন</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal ${
                settings.twilioConfigured ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {settings.twilioConfigured ? 'Twilio API কানেক্টেড' : 'সরাসরি লিঙ্ক ও টেস্ট মোড'}
            </span>
          </h3>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold text-slate-800">স্বয়ংক্রিয় বাকি নোটিফিকেশন বার্তা</p>
                <p className="mt-0.5 leading-relaxed text-slate-500">
                  যখনই কোনো কাস্টমারকে বাকি (Credit) পণ্য দেওয়া হয় বা জমা নেওয়া হয়, ব্যাকএন্ড স্বয়ংক্রিয়ভাবে নোটিফিকেশন তৈরি করে।
                  {settings.twilioConfigured
                    ? ' আপনার Twilio ক্রেডেনশিয়াল সক্রিয় থাকায় বার্তা ব্যাকএন্ড থেকে সরাসরি গ্রাহকের WhatsApp-এ চলে যাচ্ছে।'
                    : ' পরিবেশের .env ফাইলে TWILIO_ACCOUNT_SID ও TWILIO_AUTH_TOKEN প্রদান করলে এটি সরাসরি Twilio WhatsApp API ব্যবহার করবে। এছাড়া যেকোনো সময় "WhatsApp অ্যাপে পাঠান" বাটনে ক্লিক করলে ১-ক্লিকেই গ্রাহকের চ্যাটে বার্তাটি খুলে যায়।'}
                </p>
              </div>
            </div>

            {/* Test Message Dispatcher */}
            <div className="mt-2 border-t border-slate-200 pt-2.5">
              <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                টেস্ট বার্তা পাঠিয়ে যাচাই করুন:
              </label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  inputMode="tel"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleTestWhatsApp}
                  disabled={isTesting}
                  className="flex h-11 shrink-0 items-center gap-1 rounded-xl bg-emerald-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700 active:scale-95 disabled:opacity-70"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isTesting ? 'পাঠাচ্ছে...' : 'টেস্ট'}</span>
                </button>
              </div>

              {testResult && (
                <div className="mt-2 rounded-xl border border-slate-200 bg-white p-2.5 text-[11px]">
                  <div className="font-semibold text-slate-700">
                    ফলাফল: {testResult.success ? 'সফল (Success)' : 'ব্যর্থ'}
                  </div>
                  {testResult.waDirectUrl && (
                    <a
                      href={testResult.waDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-semibold text-emerald-600 underline"
                    >
                      WhatsApp-এ সরাসরি দেখতে ক্লিক করুন ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Sheet>
>>>>>>> master
  );
};
