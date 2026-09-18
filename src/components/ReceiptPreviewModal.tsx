import React, { useEffect } from 'react';
import { X, Download } from 'lucide-react';

interface ReceiptPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
}

/** Full-bleed photo viewer, the way a native gallery presents an attachment. */
export const ReceiptPreviewModal: React.FC<ReceiptPreviewModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    // Capture phase + stopImmediatePropagation so Escape closes only this viewer,
    // not the ledger sheet underneath it.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen || !imageUrl) return null;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-slate-950/95 backdrop-blur-sm animate-fade-in">
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))]">
        <h3 className="truncate text-sm font-bold text-white">কাগজের রসিদ / মেমো ভাউচার</h3>
        <div className="flex shrink-0 items-center gap-1">
          <a
            href={imageUrl}
            download="receipt.jpg"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
            title="ডাউনলোড"
            aria-label="রসিদ ডাউনলোড করুন"
          >
            <Download className="h-5 w-5" />
          </a>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        className="flex flex-1 items-center justify-center overflow-auto p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"
        onClick={onClose}
      >
        <img
          src={imageUrl}
          alt="কাগজের রসিদ"
          onClick={(e) => e.stopPropagation()}
          className="max-h-full w-auto max-w-full rounded-xl object-contain shadow-2xl"
        />
      </div>
    </div>
  );
};
