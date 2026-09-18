import { Contact, Transaction, ShopSettings, DashboardStats } from '../types';

export const api = {
  async getStats(): Promise<DashboardStats> {
    const res = await fetch('/api/stats');
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch stats');
    return data.stats;
  },

  async getContacts(): Promise<Contact[]> {
    const res = await fetch('/api/contacts');
    const data = await res.json();
    return data.contacts || [];
  },

  async getContact(id: string): Promise<{ contact: Contact; transactions: Transaction[] }> {
    const res = await fetch(`/api/contacts/${id}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch contact');
    return { contact: data.contact, transactions: data.transactions || [] };
  },

  async createContact(payload: {
    name: string;
    phone: string;
    address?: string;
    note?: string;
    initialBalance?: number;
  }): Promise<Contact> {
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to create contact');
    return data.contact;
  },

  async updateContact(id: string, payload: Partial<Contact>): Promise<Contact> {
    const res = await fetch(`/api/contacts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to update contact');
    return data.contact;
  },

  async deleteContact(id: string): Promise<boolean> {
    const res = await fetch(`/api/contacts/${id}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    return !!data.success;
  },

  async getTransactions(filters?: {
    contactId?: string;
    type?: string;
    flow?: string;
    search?: string;
  }): Promise<Transaction[]> {
    const params = new URLSearchParams();
    if (filters?.contactId) params.set('contactId', filters.contactId);
    if (filters?.type) params.set('type', filters.type);
    if (filters?.flow) params.set('flow', filters.flow);
    if (filters?.search) params.set('search', filters.search);

    const res = await fetch(`/api/transactions?${params.toString()}`);
    const data = await res.json();
    return data.transactions || [];
  },

  async createTransaction(payload: {
    contactId: string;
    type: 'cash' | 'credit';
    flow: 'in' | 'out';
    amount: number;
    description?: string;
    imageUrl?: string;
    date?: string;
  }): Promise<{
    success: boolean;
    transaction: Transaction;
    updatedContact?: Contact;
    whatsAppResult?: any;
  }> {
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to save transaction');
    return data;
  },

  async deleteTransaction(id: string): Promise<boolean> {
    const res = await fetch(`/api/transactions/${id}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    return !!data.success;
  },

  async sendWhatsAppMessage(toPhone: string, message: string): Promise<any> {
    const res = await fetch('/api/whatsapp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toPhone, message }),
    });
    return res.json();
  },

  async getSettings(): Promise<ShopSettings> {
    const res = await fetch('/api/settings');
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to fetch settings');
    return data.settings;
  },

  async updateSettings(payload: Partial<ShopSettings>): Promise<ShopSettings> {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return data.settings;
  },

  /**
   * AI-powered auto-fill: sends one or more base64 receipt/product images to
   * Claude for OCR + product/price recognition. Never throws on a "nothing
   * detected" or backend-error outcome — both resolve with detected:false so
   * the caller can show a non-blocking fallback notice instead of treating
   * this optional convenience feature as a hard failure.
   */
  async extractTransactionDetails(images: string[]): Promise<{
    detected: boolean;
    description: string;
    amount: number | null;
    error?: string;
  }> {
    try {
      const res = await fetch('/api/ai/extract-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images }),
      });
      const data = await res.json();
      if (!data.success) {
        return { detected: false, description: '', amount: null, error: data.error };
      }
      return { detected: data.detected, description: data.description || '', amount: data.amount ?? null };
    } catch (err: any) {
      return { detected: false, description: '', amount: null, error: err?.message };
    }
  },
};
