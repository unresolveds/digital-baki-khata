export type TransactionType = 'cash' | 'credit'; // cash = nagad, credit = baki
export type TransactionFlow = 'in' | 'out'; // in = paici (received), out = dici (given)

export interface Contact {
  _id: string;
  id: string;
  name: string;
  phone: string;
  currentBalance: number; // balanceModifier: in = +amount, out = -amount. Negative means customer owes money.
  address?: string;
  note?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Transaction {
  _id: string;
  id: string;
  contactId: string;
  contactName?: string;
  contactPhone?: string;
  type: TransactionType;
  flow: TransactionFlow;
  amount: number;
  description: string;
  imageUrl?: string;
  date: string;
  createdAt: string;
  whatsAppStatus?: 'sent' | 'simulated' | 'pending' | 'failed' | 'direct_ready' | 'skipped';
  whatsAppMessage?: string;
}

export interface ShopSettings {
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
  twilioConfigured: boolean;
  twilioWhatsAppNumber: string;
}

export interface DashboardStats {
  totalBakiReceivable: number; // total absolute balance owed by customers
  totalAdvanceHold: number;
  todayInPaici: number; // received today
  todayOutDici: number; // given out today
  todayCreditOut: number; // baki given today
  todayCashIn: number; // nagad received today
  totalContacts: number;
  contactsWithBaki: number;
  totalTransactionsCount: number;
}
