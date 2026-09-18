import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  UserPlus, 
  WalletCards, 
  ArrowDownLeft, 
  ArrowUpRight, 
  History, 
  RefreshCw, 
  CheckCircle2, 
  MessageCircle,
  AlertCircle
} from 'lucide-react';
import { Contact, Transaction, ShopSettings, DashboardStats } from './types';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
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
    ownerName: 'মোঃ সুজন মিয়া',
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
    showToast(`${flowText} এন্ট্রি সফল হয়েছে!`);
  };

  const handleNewContactSuccess = async (newContact: Contact) => {
    await loadData();
    showToast(`কাস্টমার '${newContact.name}' সফলভাবে যুক্ত হয়েছে!`);
    // Optionally open transaction directly for this new customer
    handleOpenTransaction(newContact, 'out', 'credit');
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      await api.deleteTransaction(id);
      await loadData();
      showToast('লেনদেনটি মুছে ফেলা হয়েছে। ব্যালেন্স আপডেট করা হয়েছে।');
    } catch (err: any) {
      alert('লেনদেন মুছতে সমস্যা হয়েছে: ' + err.message);
    }
  };

  const handleDeleteContact = async (id: string) => {
    try {
      await api.deleteContact(id);
      await loadData();
      setIsCustomerDetailOpen(false);
      showToast('কাস্টমার একাউন্ট ও সকল রেকর্ড মুছে ফেলা হয়েছে।');
    } catch (err: any) {
      alert('কাস্টমার মুছতে সমস্যা হয়েছে: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 pb-20 sm:pb-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs sm:text-sm animate-in fade-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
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

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Summary Metric Cards */}
        <StatsCards
          stats={stats}
          onQuickPaici={() => handleOpenTransaction(null, 'in', 'credit')}
          onQuickDici={() => handleOpenTransaction(null, 'out', 'credit')}
        />

        {/* Action Header & Filter Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                id="input-search-customers"
                placeholder="কাস্টমারের নাম বা মোবাইল নম্বর দিয়ে খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-900 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filter Tabs & History Button */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    activeTab === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'hover:text-slate-900'
                  }`}
                >
                  সব কাস্টমার ({contacts.length})
                </button>
                <button
                  onClick={() => setActiveTab('baki')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    activeTab === 'baki'
                      ? 'bg-rose-50 text-rose-700 shadow-xs'
                      : 'hover:text-slate-900'
                  }`}
                >
                  বাকি আছে ({stats.contactsWithBaki})
                </button>
                <button
                  onClick={() => setActiveTab('settled')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    activeTab === 'settled'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'hover:text-slate-900'
                  }`}
                >
                  পরিশোধিত ({contacts.length - stats.contactsWithBaki})
                </button>
              </div>

              {/* View All Ledger History */}
              <button
                onClick={() => setIsAllTxsOpen(true)}
                id="btn-view-all-txs"
                className="py-1.5 px-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="দোকানের সকল লেনদেন তালিকা"
              >
                <History className="w-3.5 h-3.5 text-slate-500" />
                <span>সব লেনদেন ({transactions.length})</span>
              </button>

              {/* Refresh Data */}
              <button
                onClick={loadData}
                disabled={isLoading}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="তথ্য রিফ্রেশ করুন"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Customer Cards Grid */}
        {isLoading && contacts.length === 0 ? (
          <div className="py-20 text-center text-slate-400 space-y-3">
            <RefreshCw className="w-8 h-8 mx-auto animate-spin text-emerald-600" />
            <p className="text-sm">খাতার হিসাব লোড হচ্ছে...</p>
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
              <UserPlus className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">কোনো কাস্টমার পাওয়া যায়নি</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery 
                ? `'${searchQuery}' দিয়ে কোনো খদ্দের পাওয়া যায়নি। অন্য নাম বা ফোন নম্বর দিয়ে চেষ্টা করুন।`
                : 'আপনার খাতা খাতায় এখনো কোনো কাস্টমার এন্ট্রি নেই। নিচের বাটনে ক্লিক করে প্রথম কাস্টমার যোগ করুন।'}
            </p>
            <button
              onClick={() => setIsNewContactOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
            >
              <UserPlus className="w-4 h-4" />
              <span>নতুন কাস্টমার যোগ করুন</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

      {/* Floating Bottom Quick Action Bar on Mobile / Desktop */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 bg-slate-900/90 backdrop-blur text-white px-3 py-2 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-700/50">
        <button
          onClick={() => handleOpenTransaction(null, 'in', 'credit')}
          className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <ArrowDownLeft className="w-4 h-4" />
          <span>টাকা পেলাম</span>
        </button>

        <button
          onClick={() => handleOpenTransaction(null, 'out', 'credit')}
          className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <ArrowUpRight className="w-4 h-4" />
          <span>বাকি দিলাম</span>
        </button>

        <div className="w-px h-5 bg-slate-700"></div>

        <button
          onClick={() => setIsNewContactOpen(true)}
          className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          title="নতুন কাস্টমার"
        >
          <UserPlus className="w-4 h-4" />
        </button>

        <button
          onClick={() => setIsAllTxsOpen(true)}
          className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          title="সকল লেনদেন"
        >
          <History className="w-4 h-4" />
        </button>
      </div>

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
