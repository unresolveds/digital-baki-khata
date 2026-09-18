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
 * Modal shell: a drag-dismissable bottom sheet on phones, a centered dialog on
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
  // Once a drag begins we keep the inline transform in play: a running CSS
  // animation outranks inline styles, and re-enabling it would replay the
  // slide-up instead of snapping the sheet back.
  const [hasDragged, setHasDragged] = useState(false);
  const dragStartRef = useRef<number | null>(null);

  // Lock the page behind the sheet so only the sheet body scrolls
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
    // Downward drags only — an upward pull should not lift the sheet off screen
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
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        className={`relative flex w-full ${maxWidthClass} max-h-[93dvh] sm:max-h-[88vh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl animate-sheet sm:rounded-2xl sm:border sm:border-slate-200`}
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
        {/* Drag handle + header double as the grab area so body scrolling stays intact */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="shrink-0 border-b border-slate-100 bg-slate-50/80"
        >
          <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
            <span className="h-1.5 w-11 rounded-full bg-slate-300" />
          </div>

          <div className="flex items-start justify-between gap-3 px-4 pb-3.5 pt-2 sm:px-5 sm:pt-4">
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
              {subtitle && (
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500 sm:text-xs">
                  {subtitle}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {headerActions}
              <button
                type="button"
                onClick={onClose}
                aria-label="বন্ধ করুন"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto touch-scroll">{children}</div>

        {footer && (
          <div className="shrink-0 border-t border-slate-100 bg-white px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:px-5 sm:pb-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
