import { useId } from 'react';
import { Maximize2, X } from 'lucide-react';
import { Dialog } from './Dialog';
import { NextButton, PreviousButton, RoundButton, SlideDots } from './ScreenshotControls';

/** Covers a screenshot (its parent is `relative`) and opens it enlarged. Hidden on phones (index.css) */
export function EnlargeButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Enlarge screenshot"
      aria-haspopup="dialog"
      className="enlarge-button group absolute inset-0 w-full h-full rounded-[inherit] cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
    >
      {/* The only hint on tablets, which have no cursor */}
      <span
        className="absolute right-3 bottom-3 w-9 h-9 inline-flex items-center justify-center rounded-full border border-line-strong group-hover:border-dim bg-surface text-fg"
        aria-hidden
      >
        <Maximize2 size={16} strokeWidth={1.8} />
      </span>
    </button>
  );
}

interface ScreenshotLightboxProps {
  shots: { alt: string; light: string }[];
  current: number;
  onSelect: (index: number) => void;
  label: string;
  open: boolean;
  onClose: () => void;
}

/**
 * Screenshots enlarged over the blurred page. The parent owns the current
 * slide, so the page shows the same one after closing.
 */
export function ScreenshotLightbox({ shots, current, onSelect, label, open, onClose }: ScreenshotLightboxProps) {
  const titleId = useId();
  const count = shots.length;
  const shot = shots[current];
  const go = (index: number) => onSelect((index + count) % count);

  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} size="media">
      {/* First in the DOM so it takes the initial focus */}
      <RoundButton label="Close" onClick={onClose} className="absolute top-4 right-4">
        <X size={20} strokeWidth={1.8} aria-hidden />
      </RoundButton>
      <h2 id={titleId} className="sr-only">
        {label}
      </h2>

      {/* Another click on the image shrinks it back */}
      <div className="lightbox-frame" onClick={onClose}>
        <img src={shot.light} alt={shot.alt} width={2400} height={1500} loading="lazy" draggable={false} />
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-4">
          <PreviousButton onClick={() => go(current - 1)} />
          {/* Solid, so the dots stay visible over whatever is blurred behind */}
          <div className="px-2 py-1 rounded-full border border-line-strong bg-surface">
            <SlideDots count={count} current={current} onSelect={go} />
          </div>
          <NextButton onClick={() => go(current + 1)} />
        </div>
      )}
    </Dialog>
  );
}
