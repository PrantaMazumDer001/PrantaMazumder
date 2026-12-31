import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Atom, Cpu, LockKeyhole, QrCode, ShieldCheck } from 'lucide-react';
import { useRef } from 'react';

const CHAPTERS = [
  {
    index: '01',
    kicker: 'Research Focus',
    title: 'Post-Quantum Cryptography',
    description:
      'Designing resilient identity and lattice-inspired cryptographic defenses built to withstand next-generation quantum adversaries.',
    meta: 'QR-StateLock Research',
    metaIcon: QrCode,
    accent: 'from-cyan-500 to-sky-500',
    icon: LockKeyhole,
  },
  {
    index: '02',
    kicker: 'Systems Engineering',
    title: 'DevSecOps & Cyber Resilience',
    description:
      'Embedding continuous delivery security, threat detection, and zero-trust verification into every layer of modern infrastructure.',
    meta: 'Continuous Delivery · Security · Threat Detection',
    metaIcon: ShieldCheck,
    accent: 'from-sky-500 to-violet-500',
    icon: ShieldCheck,
  },
  {
    index: '03',
    kicker: 'Emerging Frontier',
    title: 'Quantum Computing & Science',
    description:
      'Bridging academic foundations in quantum dynamics and information science with verified IBM Quantum digital credentials.',
    meta: 'IBM Quantum Platform',
    metaIcon: Cpu,
    accent: 'from-violet-500 to-cyan-400',
    icon: Atom,
  },
];

/**
 * Apple iPhone-launch inspired sticky-pinned scroll theater.
 * As the visitor scrolls down through ~260vh, the viewport stays elegantly pinned
 * while three interactive visual chapters and an animated orbital schematic morph
 * smoothly in direct response to scroll progress.
 */
export function KeynoteShowcaseSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });

  // Chapter 1 opacity & glide
  const ch1Opacity = useTransform(smooth, [0, 0.24, 0.34, 0.4], [1, 1, 0, 0]);
  const ch1Y = useTransform(smooth, [0, 0.24, 0.38], [0, 0, -48]);
  const ch1Scale = useTransform(smooth, [0, 0.24, 0.38], [1, 1, 0.94]);

  // Chapter 2 opacity & glide
  const ch2Opacity = useTransform(smooth, [0.28, 0.38, 0.58, 0.68], [0, 1, 1, 0]);
  const ch2Y = useTransform(smooth, [0.28, 0.38, 0.58, 0.68], [48, 0, 0, -48]);
  const ch2Scale = useTransform(smooth, [0.28, 0.38, 0.58, 0.68], [0.94, 1, 1, 0.94]);

  // Chapter 3 opacity & glide
  const ch3Opacity = useTransform(smooth, [0.62, 0.72, 1], [0, 1, 1]);
  const ch3Y = useTransform(smooth, [0.62, 0.72, 1], [48, 0, 0]);
  const ch3Scale = useTransform(smooth, [0.62, 0.72, 1], [0.94, 1, 1]);

  // Animated centerpiece orbital rings scrubbed directly by scroll
  const ring1Rotate = useTransform(smooth, [0, 1], [0, 220]);
  const ring2Rotate = useTransform(smooth, [0, 1], [0, -180]);
  const ring3Rotate = useTransform(smooth, [0, 1], [45, 315]);
  const coreScale = useTransform(smooth, [0, 0.5, 1], [0.92, 1.08, 0.96]);
  const orbShiftX = useTransform(smooth, [0, 0.5, 1], ['-8%', '10%', '-4%']);
  const orbShiftY = useTransform(smooth, [0, 0.5, 1], ['6%', '-8%', '4%']);
  const barScale = useTransform(smooth, [0, 1], [0, 1]);

  // Chapter indicator highlights
  const dot1 = useTransform(smooth, [0, 0.3, 0.38], [1, 1, 0.25]);
  const dot2 = useTransform(smooth, [0.28, 0.38, 0.6, 0.68], [0.25, 1, 1, 0.25]);
  const dot3 = useTransform(smooth, [0.6, 0.72, 1], [0.25, 1, 1]);

  const chapterMotion = [
    { opacity: ch1Opacity, y: ch1Y, scale: ch1Scale, dot: dot1 },
    { opacity: ch2Opacity, y: ch2Y, scale: ch2Scale, dot: dot2 },
    { opacity: ch3Opacity, y: ch3Y, scale: ch3Scale, dot: dot3 },
  ];

  // Reduced-motion fallback: crisp static 3-column overview
  if (prefersReduced) {
    return (
      <section className="band-about py-20 border-t border-slate-400/25 dark:border-slate-700/45">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {CHAPTERS.map((ch) => {
            const Icon = ch.icon;
            const MetaIcon = ch.metaIcon;
            return (
              <div key={ch.index} className="surface-card rounded-2xl p-7 space-y-3">
                <Icon className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{ch.kicker}</p>
                <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">{ch.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{ch.description}</p>
                <div className="pt-2 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <MetaIcon className="w-4 h-4 text-cyan-700 dark:text-cyan-400 shrink-0" />
                  <span>{ch.meta}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      aria-label="Core engineering chapters"
      className="relative h-[240vh] sm:h-[260vh] bg-gradient-to-b from-[#d8e2ee] via-[#cad6e5] to-[#d9e3ee] dark:from-[#081020] dark:via-[#0d1930] dark:to-[#0a1324]"
    >
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        {/* Scroll-driven ambient light spheres */}
        <motion.div
          aria-hidden="true"
          style={{ x: orbShiftX, y: orbShiftY }}
          className="pointer-events-none absolute top-1/4 left-1/4 w-[420px] h-[420px] rounded-full bg-cyan-500/18 dark:bg-cyan-400/15 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          style={{ y: orbShiftX }}
          className="pointer-events-none absolute bottom-1/4 right-1/4 w-[380px] h-[380px] rounded-full bg-violet-500/16 dark:bg-violet-500/18 blur-3xl"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Morphing Keynote Chapters */}
          <div className="lg:col-span-7 relative min-h-[290px] sm:min-h-[320px] flex items-center">
            {CHAPTERS.map((ch, idx) => {
              const MetaIcon = ch.metaIcon;
              const m = chapterMotion[idx];
              return (
                <motion.div
                  key={ch.index}
                  style={{ opacity: m.opacity, y: m.y, scale: m.scale, willChange: 'transform, opacity' }}
                  className="absolute inset-0 flex flex-col justify-center"
                >
                  <div className="inline-flex items-center gap-2.5 text-xs font-medium tracking-wide text-cyan-800 dark:text-cyan-400 mb-3">
                    <span className="font-mono tabular-nums">{ch.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ch.kicker}</span>
                  </div>

                  <h2
                    className={`font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] bg-gradient-to-r ${ch.accent} bg-clip-text text-transparent text-balance`}
                  >
                    {ch.title}
                  </h2>

                  <p className="mt-5 text-base sm:text-lg text-slate-700 dark:text-slate-300 max-w-xl leading-relaxed">
                    {ch.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                    <MetaIcon className="w-4 h-4 text-cyan-700 dark:text-cyan-400 shrink-0" />
                    <span>{ch.meta}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right: Scroll-scrubbed Orbital Lattice Schematic */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <motion.div
              style={{ scale: coreScale, willChange: 'transform' }}
              className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 flex items-center justify-center"
            >
              {/* Soft frosted disc backdrop */}
              <div className="absolute inset-6 rounded-full bg-[#dce1e9]/75 dark:bg-[#13213a]/70 backdrop-blur-xl border border-slate-400/35 dark:border-slate-600/50 shadow-2xl" />

              {/* Outer ring */}
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 240 240"
                style={{ rotate: ring1Rotate }}
                className="absolute inset-0 w-full h-full text-cyan-600/70 dark:text-cyan-400/70"
                fill="none"
              >
                <circle cx="120" cy="120" r="110" stroke="currentColor" strokeWidth="1" strokeDasharray="10 8" />
                <circle cx="120" cy="10" r="4.5" fill="currentColor" />
                <circle cx="230" cy="120" r="3" fill="currentColor" opacity="0.6" />
              </motion.svg>

              {/* Mid ring */}
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 240 240"
                style={{ rotate: ring2Rotate }}
                className="absolute inset-5 w-[calc(100%-2.5rem)] h-[calc(100%-2.5rem)] text-violet-600/65 dark:text-violet-400/65"
                fill="none"
              >
                <circle cx="120" cy="120" r="102" stroke="currentColor" strokeWidth="1.25" strokeDasharray="36 16" />
                <circle cx="120" cy="222" r="4" fill="currentColor" />
              </motion.svg>

              {/* Inner orbital lattice ellipse */}
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 240 240"
                style={{ rotate: ring3Rotate }}
                className="absolute inset-10 w-[calc(100%-5rem)] h-[calc(100%-5rem)] text-sky-600/70 dark:text-sky-300/70"
                fill="none"
              >
                <ellipse cx="120" cy="120" rx="92" ry="42" stroke="currentColor" strokeWidth="1.2" />
                <ellipse
                  cx="120"
                  cy="120"
                  rx="92"
                  ry="42"
                  transform="rotate(60 120 120)"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  opacity="0.7"
                />
                <ellipse
                  cx="120"
                  cy="120"
                  rx="92"
                  ry="42"
                  transform="rotate(-60 120 120)"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  opacity="0.7"
                />
              </motion.svg>

              {/* Central radiant core switching icons cleanly by chapter */}
              <div className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-cyan-500 via-sky-500 to-violet-600 flex items-center justify-center shadow-[0_0_40px_rgba(34,211,238,0.45)] text-white">
                {CHAPTERS.map((ch, idx) => {
                  const Icon = ch.icon;
                  return (
                    <motion.div
                      key={ch.index}
                      style={{ opacity: chapterMotion[idx].opacity, scale: chapterMotion[idx].scale }}
                      className="absolute"
                    >
                      <Icon className="w-9 h-9 sm:w-10 sm:h-10" strokeWidth={1.6} />
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Chapter scroll scrub progress track */}
            <div className="mt-8 w-56 sm:w-64 space-y-2.5">
              <div className="h-1 w-full rounded-full bg-slate-500/25 dark:bg-slate-700/70 overflow-hidden">
                <motion.div
                  style={{ scaleX: barScale }}
                  className="h-full origin-left rounded-full bg-gradient-to-r from-cyan-500 via-sky-400 to-violet-500"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-700 dark:text-slate-400">
                {CHAPTERS.map((ch, idx) => (
                  <motion.span key={ch.index} style={{ opacity: chapterMotion[idx].dot }}>
                    {ch.index}
                  </motion.span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
