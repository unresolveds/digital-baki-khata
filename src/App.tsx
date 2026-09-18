'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  UserPlus,
  ArrowDownLeft,
  ArrowUpRight,
  History,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { Contact, Transaction, ShopSettings, DashboardStats } from './types';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { StatsCards } from './components/StatsCards';
import { ContactCard } from './components/ContactCard';
import { TransactionModal } from './components/TransactionModal';
import { CustomerDetailModal } from './components/CustomerDetailModal';
import { NewContactModal } from './components/NewContactModal';
import { SettingsModal } from './components/SettingsModal';
import { AllTransactionsModal } from './components/AllTransactionsModal';
import { ReceiptPreviewModal } from './components/ReceiptPreviewModal';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalBakiReceivable: 0,
    totalAdvanceHold: 0,
    todayInPaici: 0,
    todayOutDici: 0,
    todayCreditOut: 0,
    todayCashIn: 0,
    totalContacts: 0,
    contactsWithBaki: 0,
    totalTransactionsCount: 0,
  });
  const [settings, setSettings] = useState<ShopSettings>({
    shopName: 'মেসার্স সুজন স্টোর',
    ownerName: 'মোঃ সুজন মিয়া',
    phone: '01712345678',
    address: 'নতুন বাজার, ঢাকা',
    twilioConfigured: false,
    twilioWhatsAppNumber: 'whatsapp:+14155238886',
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'all' | 'baki' | 'settled'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txModalContact, setTxModalContact] = useState<Contact | null>(null);
  const [txModalFlow, setTxModalFlow] = useState<'in' | 'out'>('out');
  const [txModalType, setTxModalType] = useState<'credit' | 'cash'>('credit');

  const [isNewContactOpen, setIsNewContactOpen] = useState(false);
  const [isCustomerDetailOpen, setIsCustomerDetailOpen] = useState(false);
  const [selectedContactDetail, setSelectedContactDetail] = useState<Contact | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAllTxsOpen, setIsAllTxsOpen] = useState(false);
  const [receiptUrlToView, setReceiptUrlToView] = useState<string | null>(null);

  // Load initial data
  const loadData = async () => {
    try {
      setIsLoading(true);
      const [fetchedContacts, fetchedTxs, fetchedStats, fetchedSettings] = await Promise.all([
        api.getContacts(),
        api.getTransactions(),
        api.getStats(),
        api.getSettings(),
      ]);

      setContacts(fetchedContacts);
      setTransactions(fetchedTxs);
      setStats(fetchedStats);
      setSettings(fetchedSettings);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Filtered contacts
  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      // Tab filter
      if (activeTab === 'baki' && c.currentBalance >= 0) return false;
      if (activeTab === 'settled' && c.currentBalance !== 0) return false;

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = c.name.toLowerCase().includes(q);
        const matchPhone = c.phone.includes(q);
        const matchAddress = c.address?.toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchAddress) return false;
      }

      return true;
    });
  }, [contacts, activeTab, searchQuery]);

  // Handler for adding transaction
  const handleOpenTransaction = (
    contact?: Contact | null,
    flow: 'in' | 'out' = 'out',
    type: 'credit' | 'cash' = 'credit'
  ) => {
    setTxModalContact(contact || null);
    setTxModalFlow(flow);
    setTxModalType(type);
    setIsTxModalOpen(true);
  };

  const handleTransactionSuccess = async (result: any) => {
    await loadData();
    const flowText = result.transaction.flow === 'in' ? 'জমা (Paici)' : 'বাকি (Dici)';
    showToast(`${flowText} এন্ট্রি সফল হয়েছে!`);
  };

  const handleNewContactSuccess = async (newContact: Contact) => {
    await loadData();
    showToast(`কাস্টমার '${newContact.name}' সফলভাবে যুক্ত হয়েছে!`);
    // Optionally open transaction directly for this new customer
    handleOpenTransaction(newContact, 'out', 'credit');
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      const ok = await api.deleteTransaction(id);
      if (!ok) {
        alert('লেনদেনটি খুঁজে পাওয়া যায়নি — সম্ভবত ইতিমধ্যে মুছে ফেলা হয়েছে।');
        await loadData();
        return;
      }
      await loadData();
      showToast('লেনদেনটি মুছে ফেলা হয়েছে। ব্যালেন্স আপডেট করা হয়েছে।');
    } catch (err: any) {
      alert('লেনদেন মুছতে সমস্যা হয়েছে: ' + err.message);
    }
  };

  const handleDeleteContact = async (id: string) => {
    try {
      const ok = await api.deleteContact(id);
      if (!ok) {
        alert('কাস্টমারটি খুঁজে পাওয়া যায়নি — সম্ভবত ইতিমধ্যে মুছে ফেলা হয়েছে।');
        setIsCustomerDetailOpen(false);
        await loadData();
        return;
      }
      await loadData();
      setIsCustomerDetailOpen(false);
      showToast('কাস্টমার একাউন্ট ও সকল রেকর্ড মুছে ফেলা হয়েছে।');
    } catch (err: any) {
      alert('কাস্টমার মুছতে সমস্যা হয়েছে: ' + err.message);
    }
  };

  const tabs: { key: 'all' | 'baki' | 'settled'; label: string; count: number }[] = [
    { key: 'all', label: 'সব কাস্টমার', count: contacts.length },
    { key: 'baki', label: 'বাকি আছে', count: stats.contactsWithBaki },
    { key: 'settled', label: 'পরিশোধিত', count: contacts.length - stats.contactsWithBaki },
  ];

  return (
    <div className="flex min-h-[100dvh] flex-col bg-slate-50 font-sans text-slate-900">
      {/* Toast — above the tab bar on phones, top-right on desktop */}
      {toastMessage && (
        <div className="animate-toast fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-2xl bg-slate-900 px-4 py-3 text-xs text-white shadow-xl sm:text-sm lg:bottom-auto lg:left-auto lg:right-4 lg:top-20 lg:translate-x-0">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navigation */}
      <Navbar
        settings={settings}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenNewContact={() => setIsNewContactOpen(true)}
        onOpenNewTransaction={() => handleOpenTransaction(null, 'out', 'credit')}
      />

      {/* Main Content Body — bottom padding clears the fixed tab bar + home indicator */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10">
        {/* Top Summary Metric Cards */}
        <StatsCards
          stats={stats}
          onQuickPaici={() => handleOpenTransaction(null, 'in', 'credit')}
          onQuickDici={() => handleOpenTransaction(null, 'out', 'credit')}
        />

        {/* Primary actions — full-thumb targets, phones and tablets only */}
        <div className="mb-5 grid grid-cols-2 gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => handleOpenTransaction(null, 'in', 'credit')}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-bold text-white shadow-sm shadow-emerald-600/25 transition-transform active:scale-[0.97]"
          >
            <ArrowDownLeft className="h-5 w-5" />
            <span>টাকা পেলাম</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenTransaction(null, 'out', 'credit')}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-rose-600 text-sm font-bold text-white shadow-sm shadow-rose-600/25 transition-transform active:scale-[0.97]"
          >
            <ArrowUpRight className="h-5 w-5" />
            <span>বাকি দিলাম</span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="mb-5 space-y-3 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs sm:p-4 lg:mb-6">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                id="input-search-customers"
                placeholder="নাম বা মোবাইল নম্বর দিয়ে খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-900 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="খোঁজা বাতিল"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={loadData}
              disabled={isLoading}
              aria-label="তথ্য রিফ্রেশ করুন"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-700 active:scale-95"
              title="তথ্য রিফ্রেশ করুন"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
            </button>
          </div>

          {/* Segmented filter — scrolls sideways on narrow screens instead of wrapping */}
          <div className="flex items-center gap-2">
            <div className="scrollbar-none flex flex-1 items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 text-xs font-semibold text-slate-600">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 transition-colors ${
                    activeTab === tab.key
                      ? tab.key === 'baki'
                        ? 'bg-rose-50 text-rose-700 shadow-xs'
                        : 'bg-white text-slate-900 shadow-xs'
                      : 'hover:text-slate-900'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsAllTxsOpen(true)}
              id="btn-view-all-txs"
              className="hidden h-10 shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 lg:flex"
              title="দোকানের সকল লেনদেন তালিকা"
            >
              <History className="h-3.5 w-3.5 text-slate-500" />
              <span>সব লেনদেন ({transactions.length})</span>
            </button>
          </div>
        </div>

        {/* Customer Cards Grid */}
        {isLoading && contacts.length === 0 ? (
          <div className="space-y-3 py-20 text-center text-slate-400">
            <RefreshCw className="mx-auto h-8 w-8 animate-spin text-emerald-600" />
            <p className="text-sm">খাতার হিসাব লোড হচ্ছে...</p>
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <UserPlus className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">কোনো কাস্টমার পাওয়া যায়নি</h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
              {searchQuery
                ? `'${searchQuery}' দিয়ে কোনো খদ্দের পাওয়া যায়নি। অন্য নাম বা ফোন নম্বর দিয়ে চেষ্টা করুন।`
                : 'আপনার খাতা খাতায় এখনো কোনো কাস্টমার এন্ট্রি নেই। নিচের বাটনে ক্লিক করে প্রথম কাস্টমার যোগ করুন।'}
            </p>
            <button
              onClick={() => setIsNewContactOpen(true)}
              className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-xs transition-transform hover:bg-emerald-700 active:scale-95"
            >
              <UserPlus className="h-4 w-4" />
              <span>নতুন কাস্টমার যোগ করুন</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 lg:gap-4">
            {filteredContacts.map((contact) => (
              <ContactCard
                key={contact._id || contact.id}
                contact={contact}
                settings={settings}
                onSelect={(c) => {
                  setSelectedContactDetail(c);
                  setIsCustomerDetailOpen(true);
                }}
                onAddTransaction={(c, flow, type) => handleOpenTransaction(c, flow, type)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Native-style tab bar (phones / small tablets) */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewEntry={() => handleOpenTransaction(null, 'out', 'credit')}
        onOpenHistory={() => setIsAllTxsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        bakiCount={stats.contactsWithBaki}
      />

      {/* Modals */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        contacts={contacts}
        settings={settings}
        selectedContact={txModalContact}
        initialFlow={txModalFlow}
        initialType={txModalType}
        onSuccess={handleTransactionSuccess}
        onOpenNewContact={() => {
          setIsTxModalOpen(false);
          setIsNewContactOpen(true);
        }}
      />

      <CustomerDetailModal
        isOpen={isCustomerDetailOpen}
        onClose={() => setIsCustomerDetailOpen(false)}
        contact={selectedContactDetail}
        transactions={transactions}
        settings={settings}
        onAddTransaction={(c, flow, type) => {
          setIsCustomerDetailOpen(false);
          handleOpenTransaction(c, flow, type);
        }}
        onDeleteTransaction={handleDeleteTransaction}
        onDeleteContact={handleDeleteContact}
        onViewReceipt={(url) => setReceiptUrlToView(url)}
      />

      <NewContactModal
        isOpen={isNewContactOpen}
        onClose={() => setIsNewContactOpen(false)}
        onSuccess={handleNewContactSuccess}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(updated) => setSettings(updated)}
      />

      <AllTransactionsModal
        isOpen={isAllTxsOpen}
        onClose={() => setIsAllTxsOpen(false)}
        transactions={transactions}
        onDeleteTransaction={handleDeleteTransaction}
        onViewReceipt={(url) => setReceiptUrlToView(url)}
      />

      <ReceiptPreviewModal
        isOpen={!!receiptUrlToView}
        onClose={() => setReceiptUrlToView(null)}
        imageUrl={receiptUrlToView}
      />
    </div>
  );
}
