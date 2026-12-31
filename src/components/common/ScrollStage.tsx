import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useRef, type MouseEvent, type ReactNode } from 'react';

/**
 * Apple-style hairline scroll progress indicator with luminous leading tip.
 */
export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-16 left-0 right-0 h-[2.5px] z-50 pointer-events-none overflow-hidden bg-slate-900/5 dark:bg-white/5"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full origin-left bg-gradient-to-r from-cyan-500 via-sky-400 to-violet-500 shadow-[0_0_12px_rgba(34,211,238,0.65)]"
      />
    </div>
  );
}

interface ScrollStageProps {
  children: ReactNode;
  className?: string;
  /** Vertical travel distance in pixels for bidirectional scroll glide */
  distance?: number;
}

/**
 * Bidirectional Apple product-page section choreography with noticeable
 * cross-fade transitions: upper section fades out and glides back while
 * the entering next section fades in and blooms smoothly forward.
 */
export function ScrollStage({ children, className = '', distance = 58 }: ScrollStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  });

  const y = useTransform(smoothProgress, [0, 0.22, 0.78, 1], [distance, 0, 0, -distance]);
  const scale = useTransform(smoothProgress, [0, 0.22, 0.78, 1], [0.94, 1, 1, 0.94]);
  const opacity = useTransform(smoothProgress, [0, 0.16, 0.84, 1], [0.16, 1, 1, 0.18]);
  const rotateX = useTransform(smoothProgress, [0, 0.22, 0.78, 1], [4, 0, 0, -3.5]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className="overflow-x-clip" style={{ perspective: '1400px' }}>
      <motion.div
        style={{
          y,
          scale,
          opacity,
          rotateX,
          transformOrigin: 'center center',
          willChange: 'transform, opacity',
        }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

export type RevealDirection = 'left' | 'right' | 'pop-up' | 'pop-down';

const DIRECTION_CYCLE: RevealDirection[] = ['left', 'pop-up', 'right', 'pop-down'];

export function cycleDirection(index: number): RevealDirection {
  return DIRECTION_CYCLE[index % DIRECTION_CYCLE.length];
}

const DIRECTION_INITIAL: Record<RevealDirection, { opacity: number; x: number; y: number; scale: number }> = {
  left: { opacity: 0, x: -56, y: 8, scale: 0.96 },
  right: { opacity: 0, x: 56, y: 8, scale: 0.96 },
  'pop-up': { opacity: 0, x: 0, y: 52, scale: 0.88 },
  'pop-down': { opacity: 0, x: 0, y: -46, scale: 0.88 },
};

/**
 * Varied directional scroll reveal (slide left, slide right, pop up, pop down).
 * Replays smoothly whenever scrolling down or back up past the element.
 */
export function DirectionalReveal({
  children,
  direction = 'pop-up',
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={DIRECTION_INITIAL[direction]}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.12 }}
      transition={{
        type: 'spring',
        stiffness: 190,
        damping: 22,
        mass: 0.7,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollFloatProps {
  children: ReactNode;
  className?: string;
  offset?: number;
}

/**
 * Subtle counter-parallax layer for focal media inside a section.
 */
export function ScrollFloat({ children, className = '', offset = 34 }: ScrollFloatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const smoothY = useSpring(y, { stiffness: 120, damping: 24 });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y: smoothY, willChange: 'transform' }} className="h-full">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-scrubbed aperture unveil for photography and hero visuals —
 * mimics an Apple camera/display expanding smoothly into focus on scroll.
 */
export function ScrollAperture({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const scale = useTransform(smooth, [0, 1], [1.14, 1]);
  const clipInset = useTransform(smooth, [0, 1], [8, 0]);
  const clipPath = useMotionTemplate`inset(${clipInset}% ${clipInset}% round 16px)`;
  const opacity = useTransform(smooth, [0, 0.35, 1], [0.5, 0.9, 1]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ clipPath, opacity, willChange: 'clip-path, opacity' }} className="overflow-hidden rounded-2xl w-full h-full">
        <motion.div style={{ scale, willChange: 'transform' }} className="w-full h-full">
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Apple keynote-style headline reveal: rises smoothly into focus as it enters view.
 */
export function ScrollHeadline({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Interactive hardware-inspired card with soft pointer-tracking specular sheen
 * and subtle 3D spring lift.
 */
export function SpotlightCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);
  const sheen = useMotionTemplate`radial-gradient(460px circle at ${mouseX}% ${mouseY}%, rgba(34, 211, 238, 0.14), transparent 55%)`;

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <div onMouseMove={onMove} className={`relative overflow-hidden group ${className}`}>
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ background: sheen }}
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
        />
      )}
      {children}
    </div>
  );
}

const DEFAULT_RIBBON_TOPICS = [
  'Post-Quantum Cryptography',
  'DevSecOps Engineering',
  'Quantum Information Science',
  'Zero-Trust Architecture',
  'Cyber Resilience',
  'Threat Detection',
  'Network Security',
  'Software Development',
  'Encryption & Privacy',
];

/**
 * Dual-row kinetic discipline ribbon that glides in opposite horizontal
 * directions directly driven by page scroll position — pure Apple keynote energy.
 */
export function ScrollDisciplineRibbon({ topics = DEFAULT_RIBBON_TOPICS }: { topics?: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const xRow1 = useTransform(smooth, [0, 1], ['0%', '-24%']);
  const xRow2 = useTransform(smooth, [0, 1], ['-18%', '6%']);

  const doubled = [...topics, ...topics, ...topics];

  return (
    <div
      ref={ref}
      aria-label="Core expertise areas"
      className="relative py-8 overflow-hidden border-y border-slate-400/25 dark:border-slate-700/50 bg-[#d1dce8] dark:bg-[#091224] select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[#d1dce8] dark:from-[#091224] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[#d1dce8] dark:from-[#091224] to-transparent"
      />

      <div className="space-y-3">
        <motion.div
          style={prefersReduced ? undefined : { x: xRow1, willChange: 'transform' }}
          className="flex items-center gap-8 whitespace-nowrap"
        >
          {doubled.map((item, idx) => (
            <span
              key={`r1-${idx}`}
              className="inline-flex items-center gap-8 font-display text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-slate-800/80 dark:text-slate-200/85"
            >
              <span>{item}</span>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-cyan-600/70 dark:bg-cyan-400/75"
              />
            </span>
          ))}
        </motion.div>

        <motion.div
          style={prefersReduced ? undefined : { x: xRow2, willChange: 'transform' }}
          className="flex items-center gap-8 whitespace-nowrap"
        >
          {[...doubled].reverse().map((item, idx) => (
            <span
              key={`r2-${idx}`}
              className="inline-flex items-center gap-8 font-display text-base sm:text-lg lg:text-xl font-medium tracking-wide text-cyan-800/75 dark:text-cyan-300/70"
            >
              <span>{item}</span>
              <span
                aria-hidden="true"
                className="w-1 h-1 rounded-full bg-violet-600/60 dark:bg-violet-400/65"
              />
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
