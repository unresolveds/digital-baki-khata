import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Extra controls rendered to the left of the close button */
  headerActions?: React.ReactNode;
  /** Sticky footer, already padded for the iOS home indicator */
  footer?: React.ReactNode;
  /** Tailwind max-width class applied from the `sm` breakpoint up */
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Modal shell: drag-dismissable bottom sheet on phones, centred dialog on
 * tablets and desktop. Locks page scroll and closes on Escape / backdrop tap.
 */
export const Sheet: React.FC<SheetProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  headerActions,
  footer,
  maxWidthClass = 'sm:max-w-lg',
  children,
}) => {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);
  const dragStartRef = useRef<number | null>(null);

  // Lock page scroll behind the sheet
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setDragY(0);
    setIsDragging(false);
    setHasDragged(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartRef.current === null) return;
    const delta = e.touches[0].clientY - dragStartRef.current;
    if (delta > 0) {
      setHasDragged(true);
      setIsDragging(true);
      setDragY(delta);
    } else {
      setDragY(0);
    }
  };

  const handleTouchEnd = () => {
    if (dragY > 110) {
      onClose();
    }
    dragStartRef.current = null;
    setIsDragging(false);
    setDragY(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        className={`relative flex w-full ${maxWidthClass} max-h-[94dvh] sm:max-h-[90vh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl animate-sheet sm:rounded-3xl sm:border sm:border-slate-200/60`}
        style={
          hasDragged
            ? {
                transform: `translateY(${dragY}px)`,
                animation: 'none',
                transition: isDragging ? 'none' : 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
              }
            : undefined
        }
      >
        {/* Drag handle + header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="shrink-0 bg-white"
        >
          {/* Drag pill — phones only */}
          <div className="flex justify-center pb-1 pt-3 sm:hidden">
            <span className="h-1 w-10 rounded-full bg-slate-200" />
          </div>

          <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-3 sm:pt-5 sm:pb-4">
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
              {subtitle && (
                <p className="mt-0.5 text-xs leading-snug text-slate-500">
                  {subtitle}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1 pt-0.5">
              {headerActions}
              <button
                type="button"
                onClick={onClose}
                aria-label="বন্ধ করুন"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 active:scale-95"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Hairline divider */}
          <div className="h-px bg-slate-100" />
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto touch-scroll">{children}</div>

        {footer && (
          <div className="shrink-0 border-t border-slate-100 bg-white px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
