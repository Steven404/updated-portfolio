import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useScrollFadeIn } from '../../hooks/useScrollFadeIn';
import { useTheme } from '../../hooks/useTheme';
import { ButtonLink } from '../ui/ButtonLink';
import { LinkArrow } from '../ui/LinkArrow';
import { ScreenshotCarousel, type Screenshot } from '../ui/ScreenshotCarousel';
import { EnlargeButton, ScreenshotLightbox } from '../ui/ScreenshotLightbox';
import { StoreDialog } from './StoreDialog';

interface ProjectLink {
  label: string;
  href: string;
  /** The project's main action, shown as a pill */
  primary?: boolean;
}

interface ProjectInfo {
  title: string;
  description?: string;
  links: ProjectLink[];
  /** Opens the store picker */
  store?: { googlePlayUrl: string };
}

const NOTES_SHOT_ALTS = [
  'Rich-text editor with a grocery list and a formatting toolbar above the keyboard',
  'A saved recipe note with headings and bullet lists',
  'Tasks screen with a checklist, two of four tasks done',
  'Empty notes screen with an illustration and a button to add a note',
];

const NOTES_SHOTS: Screenshot[] = NOTES_SHOT_ALTS.map((alt, i) => ({
  alt,
  dark: `/images/notes-dark-${i + 1}.webp`,
  light: `/images/notes-light-${i + 1}.webp`,
}));

const OPENVERN_SHOTS: Screenshot[] = [
  'Chat where the AI adds input validation to an API route, with a card listing proposed edits to four files waiting for review',
  'Reviewing a proposed change as a diff, with buttons to accept or reject it before anything is written',
].map((alt, i) => ({ alt, light: `/images/openvern-${i + 1}.webp` }));

const CAR_REPAIR_SHOTS: Screenshot[] = [
  'Vehicle list, in Greek: a search field above cards showing each car’s model, license plate, owner and number of repairs',
  'A car’s page with its details beside its repair history, newest first',
  'Editing a repair: date, mileage and formatted notes on the work done',
].map((alt, i) => ({ alt, light: `/images/car-repair-${i + 1}.webp` }));

const OPENVERN: ProjectInfo = {
  title: 'OpenVern',
  description:
    'A desktop AI coding app I’m building with Electron, React and TypeScript. It works with any OpenRouter model, keeps file access inside the project folder, and lets you review each change as a diff before it’s written to disk.',
  links: [{ label: 'Source on GitHub', href: 'https://github.com/Steven404/OpenVern' }],
};

const CAR_REPAIR: ProjectInfo = {
  title: 'Car Repair Management',
  description:
    'A web app where mechanics keep each customer’s car and its repair history, with a Greek interface. Already in real-world use. Built with Next.js, TypeScript and Drizzle on SQLite, with unit and Playwright end-to-end tests running in CI.',
  links: [{ label: 'Source on GitHub', href: 'https://github.com/Steven404/car-repair-management' }],
};

const LANGUAGE_TEACHER_SHOT: Screenshot = {
  alt: 'Homepage of the language teacher site: headline “Your English Learning Journey Starts Here.” beside the English Lessons logo',
  light: '/images/language-teacher.webp',
};

const NOTES_APP: ProjectInfo = {
  title: 'Offline Notes App',
  description:
    'A notes and tasks app I built in React Native and TypeScript that works fully offline. Everything is stored on the device with AsyncStorage, and I used Reanimated to keep the interface smooth.',
  links: [{ label: 'Source on GitHub', href: 'https://github.com/Steven404/offline-notes-app' }],
};

const PLATFORMER: ProjectInfo = {
  title: '2D Pixel Adventure',
  description:
    'Complete 2D platformer in Unity and C#. Pixel art made by hand in photoshop.',
  links: [{ label: 'Source on GitHub', href: 'https://github.com/Steven404/2D-Platformer' }],
  store: {
    googlePlayUrl:
      'https://play.google.com/store/apps/details?id=com.StefanosMichelakis.ConstantinesPixelAdventure',
  },
};

const LANGUAGE_TEACHER: ProjectInfo = {
  title: 'Language Teacher Portfolio',
  description: 'Personal website & portfolio for a language teacher displaying their services and contact information ',
  links: [
    { label: 'Visit the live site', href: 'https://english-with-thalia.site/', primary: true },
    { label: 'Source on GitHub', href: 'https://github.com/Steven404/thalia-portfolio' },
  ],
};

function ProjectDetails({ project, large = false }: { project: ProjectInfo; large?: boolean }) {
  const [storeOpen, setStoreOpen] = useState(false);

  return (
    <div>
      <h3
        className={`font-display font-bold tracking-[-0.025em] text-balance ${
          large ? 'text-[clamp(32px,4vw,44px)] leading-[1.05]' : 'text-[30px] leading-[1.1]'
        }`}
      >
        {project.title}
      </h3>
      {project.description && (
        <p className={`mt-4 text-fg-2 text-pretty ${large ? 'text-lg max-w-[46ch]' : 'max-w-[52ch]'}`}>
          {project.description}
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        {project.store && (
          <>
            <button
              type="button"
              onClick={() => setStoreOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex items-center min-h-12 px-6 py-[13px] rounded-full border border-line-strong hover:border-dim font-medium cursor-pointer"
            >
              View in store
              <span className="sr-only">, {project.title}</span>
            </button>
            <StoreDialog
              gameTitle={project.title}
              googlePlayUrl={project.store.googlePlayUrl}
              open={storeOpen}
              onClose={() => setStoreOpen(false)}
            />
          </>
        )}
        {project.links.map(({ label, href, primary }) => {
          const content = (
            <>
              <span className={primary ? undefined : 'underline underline-offset-4'}>{label}</span>
              <LinkArrow direction="up-right">↗</LinkArrow>
              <span className="sr-only">, {project.title} (opens in a new tab)</span>
            </>
          );
          return primary ? (
            <ButtonLink key={href} href={href} target="_blank" rel="noopener noreferrer" variant="secondary" className="group">
              {content}
            </ButtonLink>
          ) : (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group no-underline inline-flex items-center min-h-11 font-medium"
            >
              {content}
            </a>
          );
        })}
      </div>
    </div>
  );
}

const REDUCE_MOTION = '(prefers-reduced-motion: reduce)';

function PlatformerVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  // The prerendered HTML assumes reduced motion (controls, no autoplay), so
  // nothing plays before hydration can check the real preference
  const reduceMotion = useSyncExternalStore(
    () => () => {},
    () => matchMedia(REDUCE_MOTION).matches,
    () => true,
  );

  useEffect(() => {
    if (!reduceMotion) videoRef.current?.play().catch(() => {});
  }, [reduceMotion]);

  return (
    <video
      ref={videoRef}
      src="/images/platformer.mp4"
      poster="/images/platformer-poster.webp"
      aria-label="Gameplay from 2D Pixel Adventure: a pixel-art character running and jumping across snow, rain and forest levels while collecting coins"
      autoPlay={!reduceMotion}
      controls={reduceMotion}
      muted
      loop
      playsInline
      preload="metadata"
      width={640}
      height={360}
      className="block w-full h-auto aspect-video object-cover rounded-xl border border-line [image-rendering:pixelated]"
    />
  );
}

function LanguageTeacherImage() {
  const [enlarged, setEnlarged] = useState(false);
  const { alt, light } = LANGUAGE_TEACHER_SHOT;

  return (
    <div className="relative rounded-xl">
      <img
        src={light}
        alt={alt}
        width={2400}
        height={1500}
        loading="lazy"
        decoding="async"
        className="block w-full aspect-video object-cover object-top rounded-xl border border-line"
      />
      <EnlargeButton onClick={() => setEnlarged(true)} />
      <ScreenshotLightbox
        shots={[LANGUAGE_TEACHER_SHOT]}
        current={0}
        onSelect={() => {}}
        label="Language Teacher Portfolio screenshot"
        open={enlarged}
        onClose={() => setEnlarged(false)}
      />
    </div>
  );
}

interface FeaturedProjectProps {
  project: ProjectInfo;
  /** Which side the media sits on from md up; phones always lead with the text */
  mediaSide: 'left' | 'right';
  /** Give desktop screenshots the larger share of the row */
  wideMedia?: boolean;
  className?: string;
  children: ReactNode;
}

/** Open layout split by hairline rules, like About and Contact */
function FeaturedProject({ project, mediaSide, wideMedia = false, className = 'mt-16', children }: FeaturedProjectProps) {
  const ref = useScrollFadeIn<HTMLElement>(0.05);
  const mediaLeft = mediaSide === 'left';

  return (
    <article
      ref={ref}
      className={`opacity-0 ${className} pt-12 border-t border-line grid gap-10 md:grid-cols-2 md:gap-16 items-center ${
        wideMedia ? 'lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]' : ''
      }`}
    >
      {/* Phones: say what it is before showing it */}
      <div className={mediaLeft ? 'md:order-2' : undefined}>
        <ProjectDetails project={project} large />
      </div>
      <div className={mediaLeft ? 'md:order-1' : undefined}>{children}</div>
    </article>
  );
}

export function Projects() {
  const { theme } = useTheme();
  const headingRef = useScrollFadeIn<HTMLDivElement>();
  const gridRef = useScrollFadeIn<HTMLDivElement>(0.05);

  return (
    <section id="work" className="border-t border-line">
      <div className="max-w-[1200px] mx-auto px-6 py-24">
        <div ref={headingRef} className="opacity-0 flex flex-wrap justify-between items-baseline gap-4">
          <h2 className="font-display font-bold text-[clamp(36px,5vw,56px)] tracking-[-0.03em] leading-none">
            Selected work
          </h2>
          <a
            href="https://github.com/Steven404"
            target="_blank"
            rel="noopener noreferrer"
            className="group no-underline text-[15px] text-muted hover:text-accent"
          >
            <span className="underline">All projects on GitHub</span>
            <LinkArrow direction="up-right">↗</LinkArrow>
          </a>
        </div>

        <FeaturedProject project={OPENVERN} mediaSide="right" wideMedia className="mt-14">
          <ScreenshotCarousel shots={OPENVERN_SHOTS} theme={theme} label="OpenVern screenshots" frame="landscape" />
        </FeaturedProject>

        <FeaturedProject project={NOTES_APP} mediaSide="left">
          <ScreenshotCarousel shots={NOTES_SHOTS} theme={theme} label="Offline Notes App screenshots" />
        </FeaturedProject>

        <FeaturedProject project={CAR_REPAIR} mediaSide="right" wideMedia>
          <ScreenshotCarousel shots={CAR_REPAIR_SHOTS} theme={theme} label="Car Repair Management screenshots" frame="landscape" />
        </FeaturedProject>

        <div ref={gridRef} className="opacity-0 mt-16 grid gap-x-12 gap-y-16 md:grid-cols-2">
          <article className="pt-12 border-t border-line flex flex-col gap-8">
            <PlatformerVideo />
            <ProjectDetails project={PLATFORMER} />
          </article>

          <article className="pt-12 border-t border-line flex flex-col gap-8">
            <LanguageTeacherImage />
            <ProjectDetails project={LANGUAGE_TEACHER} />
          </article>
        </div>
      </div>
    </section>
  );
}
