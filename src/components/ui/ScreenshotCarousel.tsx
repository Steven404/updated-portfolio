import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import type { Theme } from '../../hooks/useTheme';
import { NextButton, PreviousButton, SlideDots } from './ScreenshotControls';
import { EnlargeButton, ScreenshotLightbox } from './ScreenshotLightbox';

export interface Screenshot {
  alt: string;
  light: string;
  /** The same screen in the dark theme; without it, `light` shows in both */
  dark?: string;
}

const SWIPE_THRESHOLD = 40;
/** How long autoplay stays off after the visitor takes control */
const PAUSE_MS = 20000;

interface ScreenshotCarouselProps {
  shots: Screenshot[];
  theme: Theme;
  label: string;
  /** `phone` draws a device around the shots, `landscape` shows them at full width, enlarged on click (not on phones), with the arrows below */
  frame?: 'phone' | 'landscape';
}

/**
 * Screenshot carousel: arrows, dots, swipe and Left/Right keys.
 * It autoplays, the current dot filling as the slide's time runs out; any
 * interaction (including a tap on the screen) turns autoplay off for
 * PAUSE_MS, after which the current slide gets a fresh full duration.
 * When a shot has both theme captures, both stay mounted, light stacked over
 * dark. A theme switch fades only the light layer (`.theme-crossfade` in
 * index.css, which only transitions during the switch), so the screen never
 * dips through two half-transparent images; a slide change fades the whole
 * slide.
 */
export function ScreenshotCarousel({ shots, theme, label, frame = 'phone' }: ScreenshotCarouselProps) {
  const phone = frame === 'phone';
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [enlarged, setEnlarged] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const resumeTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);

  const count = shots.length;
  const advance = (index: number) => setCurrent((index + count) % count);

  // Every interaction restarts the pause window
  const pause = () => {
    setPaused(true);
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), PAUSE_MS);
  };

  const go = (index: number) => {
    pause();
    advance(index);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(current - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(current + 1);
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) >= SWIPE_THRESHOLD) go(dx < 0 ? current + 1 : current - 1);
  };

  const previous = <PreviousButton onClick={() => go(current - 1)} />;
  const next = <NextButton onClick={() => go(current + 1)} />;

  const slides = shots.map((shot, i) => {
    const isCurrent = i === current;
    const layers = shot.dark ? (['dark', 'light'] as const) : (['light'] as const);
    const shown = shot.dark ? theme : 'light';
    return (
      // Slide changes fade the whole slide as one picture, so the
      // dark capture under the light one never shows through
      <div
        key={shot.light}
        aria-hidden={!isCurrent}
        className={`absolute inset-0 transition-opacity duration-250 ease-out motion-reduce:transition-none ${
          isCurrent ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {layers.map(layer => (
          <img
            key={layer}
            src={shot[layer]}
            // Only the capture for the current theme is announced
            alt={layer === shown ? shot.alt : ''}
            aria-hidden={layer !== shown}
            width={phone ? 432 : 2400}
            height={phone ? 911 : 1500}
            loading={phone && i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            className={`absolute inset-0 w-full h-full object-cover object-top select-none ${
              layer === 'light' ? `theme-crossfade ${shown === 'light' ? 'opacity-100' : 'opacity-0'}` : ''
            }`}
          />
        ))}
      </div>
    );
  });

  const dots = (
    <SlideDots
      count={count}
      current={current}
      onSelect={go}
      onSlideEnd={paused || enlarged ? undefined : () => advance(current + 1)}
    />
  );

  const touch = { onTouchStart, onTouchEnd, onClick: pause };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="flex flex-col items-center gap-5 rounded-[14px] py-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {phone ? (
        <>
          <div className="flex w-full items-center justify-center gap-3 sm:gap-5">
            {previous}
            <div
              className="w-full min-w-0 max-w-[240px] aspect-[12/25] rounded-[40px] border border-line-strong bg-surface p-3 touch-pan-y"
              {...touch}
            >
              <div className="relative h-full rounded-[30px] overflow-hidden bg-screen">{slides}</div>
            </div>
            {next}
          </div>
          {dots}
        </>
      ) : (
        <>
          <div
            className="relative w-full aspect-[8/5] overflow-hidden rounded-xl border border-line bg-surface touch-pan-y"
            {...touch}
          >
            {slides}
            <EnlargeButton onClick={() => setEnlarged(true)} />
          </div>
          <div className="flex items-center justify-center gap-4">
            {previous}
            {dots}
            {next}
          </div>
          {/* Inside the region, so its Left/Right keys work here too */}
          <ScreenshotLightbox
            shots={shots}
            current={current}
            onSelect={go}
            label={label}
            open={enlarged}
            onClose={() => {
              pause();
              setEnlarged(false);
            }}
          />
        </>
      )}
    </div>
  );
}
