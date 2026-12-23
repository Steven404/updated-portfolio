import type { CSSProperties, ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** How long each screenshot shows before autoplay advances */
const SLIDE_MS = 5000;

interface RoundButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}

export function RoundButton({ label, onClick, className = '', children }: RoundButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`shrink-0 w-11 h-11 inline-flex items-center justify-center rounded-full border border-line-strong hover:border-dim bg-surface text-fg cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

export function PreviousButton({ onClick }: { onClick: () => void }) {
  return (
    <RoundButton label="Previous screenshot" onClick={onClick}>
      <ChevronLeft size={20} strokeWidth={1.8} aria-hidden />
    </RoundButton>
  );
}

export function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <RoundButton label="Next screenshot" onClick={onClick}>
      <ChevronRight size={20} strokeWidth={1.8} aria-hidden />
    </RoundButton>
  );
}

interface SlideDotsProps {
  count: number;
  current: number;
  onSelect: (index: number) => void;
  /** Autoplay: the current dot fills up, then this runs. Without it the dot just shows full */
  onSlideEnd?: () => void;
}

export function SlideDots({ count, current, onSelect, onSlideEnd }: SlideDotsProps) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={`Show screenshot ${i + 1} of ${count}`}
          aria-current={i === current}
          className="w-7 h-7 inline-flex items-center justify-center cursor-pointer"
        >
          <span
            className={`relative block h-2 overflow-hidden rounded-full bg-dim transition-[width] duration-250 ease-out motion-reduce:transition-none ${
              i === current ? 'w-5' : 'w-2'
            }`}
            aria-hidden
          >
            {i === current && (
              // Keyed by slide so each one restarts the fill
              <span
                key={current}
                className={`absolute inset-0 bg-accent ${onSlideEnd ? 'animate-slide-progress' : ''}`}
                style={{ '--slide-duration': `${SLIDE_MS}ms` } as CSSProperties}
                onAnimationEnd={onSlideEnd}
              />
            )}
          </span>
        </button>
      ))}
    </div>
  );
}
