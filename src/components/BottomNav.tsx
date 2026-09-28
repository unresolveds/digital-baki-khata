import React from 'react';
import { BookOpen, WalletCards, History, Settings, Plus } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'all' | 'baki' | 'settled';
  onTabChange: (tab: 'all' | 'baki' | 'settled') => void;
  onNewEntry: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
  bakiCount: number;
}

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: number;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, badge, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative flex h-full min-w-0 flex-col items-center justify-center gap-0.5 px-1 pt-1 transition-all active:scale-95 ${
      active ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
    }`}
  >
    <span className="relative">
      {icon}
      {!!badge && badge > 0 && (
        <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </span>
    <span
      className={`text-[10px] font-semibold leading-none tracking-wide transition-colors ${
        active ? 'text-emerald-600' : 'text-slate-400'
      }`}
    >
      {label}
    </span>
    {/* Active indicator */}
    {active && (
      <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-t-full bg-emerald-500" />
    )}
  </button>
);

/** Native-style tab bar with a raised centre action. Phones and small tablets only. */
export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  onNewEntry,
  onOpenHistory,
  onOpenSettings,
  bakiCount,
}) => {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/98 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-2xl lg:hidden">
      <div className="mx-auto grid h-[60px] max-w-md grid-cols-5 items-stretch px-1">
        <NavItem
          icon={<BookOpen className="h-[22px] w-[22px]" strokeWidth={activeTab === 'all' ? 2.3 : 1.9} />}
          label="খাতা"
          active={activeTab === 'all'}
          onClick={() => onTabChange('all')}
        />
        <NavItem
          icon={<WalletCards className="h-[22px] w-[22px]" strokeWidth={activeTab === 'baki' ? 2.3 : 1.9} />}
          label="বাকি"
          active={activeTab === 'baki'}
          badge={bakiCount}
          onClick={() => onTabChange('baki')}
        />

        {/* Raised primary action — centred FAB */}
        <div className="flex items-start justify-center pt-1">
          <button
            type="button"
            onClick={onNewEntry}
            aria-label="নতুন এন্ট্রি"
            className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-600/35 ring-4 ring-slate-50 transition-all active:scale-95 hover:bg-emerald-700"
          >
            <Plus className="h-7 w-7" strokeWidth={2.5} />
          </button>
        </div>

        <NavItem
          icon={<History className="h-[22px] w-[22px]" strokeWidth={1.9} />}
          label="লেনদেন"
          onClick={onOpenHistory}
        />
        <NavItem
          icon={<Settings className="h-[22px] w-[22px]" strokeWidth={1.9} />}
          label="সেটিংস"
          onClick={onOpenSettings}
        />
      </div>
    </nav>
  );
};
