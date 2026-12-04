import React, { useEffect, useCallback } from 'react';

export interface LightboxItem {
  src: string;
  alt: string;
  type?: 'image' | 'video';
}

interface LightboxProps {
  items: LightboxItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** Wrap from the last item back to the first. */
  loop?: boolean;
  label?: string;
}

const ICON = 'h-5 w-5';
const ROUND_BTN =
  'flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25';

// Full-screen viewer shared by the gallery and the house pages.
// Esc closes, arrow keys move, the page behind does not scroll.
const Lightbox: React.FC<LightboxProps> = ({ items, index, onIndexChange, onClose, loop = false, label = 'Перегляд зображень' }) => {
  const count = items.length;
  const hasPrev = count > 1 && (loop || index > 0);
  const hasNext = count > 1 && (loop || index < count - 1);

  const goPrev = useCallback(() => {
    if (hasPrev) onIndexChange((index - 1 + count) % count);
  }, [hasPrev, index, count, onIndexChange]);

  const goNext = useCallback(() => {
    if (hasNext) onIndexChange((index + 1) % count);
  }, [hasNext, index, count, onIndexChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, goPrev, goNext]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous === 'hidden' ? '' : previous;
    };
  }, []);

  const item = items[index];
  if (!item) return null;

  return (
    <div
      className="on-dark fixed inset-0 z-[110] flex flex-col bg-gray-950/95"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div className="flex items-center justify-between px-4 py-3 sm:px-6" onClick={(e) => e.stopPropagation()}>
        <p className="tabular text-sm text-white/70" aria-live="polite">
          {count > 1 ? `${index + 1} / ${count}` : ''}
        </p>
        <button type="button" onClick={onClose} className={ROUND_BTN} aria-label="Закрити перегляд" autoFocus>
          <svg className={ICON} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 sm:px-20">
        {item.type === 'video' ? (
          <div className="relative w-full max-w-5xl" style={{ paddingBottom: 'min(56.25%, 70vh)' }} onClick={(e) => e.stopPropagation()}>
            <iframe src={item.src} className="absolute inset-0 h-full w-full" frameBorder="0" allowFullScreen title={item.alt} />
          </div>
        ) : (
          <img
            src={item.src}
            alt={item.alt}
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        )}

        {hasPrev && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            className={`${ROUND_BTN} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}
            aria-label="Попереднє зображення"
          >
            <svg className={ICON} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        {hasNext && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            className={`${ROUND_BTN} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}
            aria-label="Наступне зображення"
          >
            <svg className={ICON} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default Lightbox;
