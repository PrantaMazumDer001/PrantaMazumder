import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDownRight, BookOpen, Download, Github, Mail } from 'lucide-react';
import { useRef, type MouseEvent } from 'react';
import { VERIFIED_ASSETS } from '../../data/verifiedAssets';
import type { ProfileSettings } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { useComingSoon } from '../common/ComingSoonModal';
import { SafeImage } from '../common/SafeImage';
import { SpotlightCard } from '../common/ScrollStage';

interface HeroSectionProps {
  profile: ProfileSettings;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const { showComingSoon } = useComingSoon();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const textY = useTransform(smoothScroll, [0, 1], [0, -72]);
  const textOpacity = useTransform(smoothScroll, [0, 0.85], [1, 0.2]);
  const mediaY = useTransform(smoothScroll, [0, 1], [0, 56]);
  const mediaScale = useTransform(smoothScroll, [0, 1], [1, 0.91]);
  const mediaTilt = useTransform(smoothScroll, [0, 1], [0, -9]);
  const stripY = useTransform(smoothScroll, [0, 1], [0, -34]);
  const orb1Y = useTransform(smoothScroll, [0, 1], [0, -110]);
  const orb2Y = useTransform(smoothScroll, [0, 1], [0, 120]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cvSafeUrl = sanitizeUrl(profile.cvUrl);
  const githubSafeUrl = sanitizeUrl(profile.githubUrl);
  const heroVisual = sanitizeUrl(profile.heroImageUrl) || VERIFIED_ASSETS.heroSecurityVisual;

  const displayTitle = profile.professionalTitle
    ?.toLowerCase()
    .includes('post-quantum')
    ? profile.professionalTitle
    : `${profile.professionalTitle || 'DevSecOps Engineer & Cybersecurity Researcher'} · Post-Quantum Cryptographer`;

  const handleCvClick = () => {
    if (cvSafeUrl) {
      window.open(cvSafeUrl, '_blank', 'noopener,noreferrer');
    } else {
      showComingSoon(
        'CV Coming Soon',
        'CV is not added yet. It will be uploaded and available for download here soon.'
      );
    }
  };

  const handleGithubClick = () => {
    if (!githubSafeUrl) {
      showComingSoon(
        'GitHub Profile Coming Soon',
        'The GitHub profile link has not been added yet. It will be updated here soon.'
      );
    }
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative band-hero pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden subtle-grid-bg"
    >
      {/* Scroll-driven opposing ambient gradient orbs */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: orb1Y }}
        className="pointer-events-none absolute -top-24 right-0 w-[560px] h-[560px] rounded-full bg-cyan-500/14 dark:bg-cyan-400/12 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: orb2Y }}
        className="pointer-events-none absolute top-40 -left-24 w-[460px] h-[460px] rounded-full bg-violet-500/12 dark:bg-violet-500/14 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Prominent intro, role pillars, rich bio & CTAs */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={prefersReduced ? undefined : { y: textY, opacity: textOpacity, willChange: 'transform, opacity' }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 20, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-xl sm:text-2xl lg:text-[1.85rem] font-semibold tracking-tight text-cyan-700 dark:text-cyan-400 leading-snug mb-3 text-balance"
            >
              {profile.heroIntro}
            </motion.p>

            <h1 className="font-display text-balance text-3xl sm:text-5xl lg:text-[3.6rem] xl:text-[4rem] font-bold tracking-tight leading-[1.08] text-slate-900 dark:text-slate-50">
              <motion.span
                initial={prefersReduced ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                {profile.heroHeadingLine1}
              </motion.span>
              <motion.span
                initial={prefersReduced ? false : { opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="block bg-gradient-to-r from-cyan-600 via-sky-600 to-violet-600 dark:from-cyan-300 dark:via-sky-400 dark:to-violet-400 bg-clip-text text-transparent"
              >
                {profile.heroHeadingLine2}
              </motion.span>
            </h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-200"
            >
              {displayTitle}
            </motion.p>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400 max-w-2xl"
            >
              {profile.heroDescription}
            </motion.p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore My Work</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('research')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-400/60 dark:border-slate-700 bg-[#9d9d9d] dark:bg-[#172033] text-slate-900 dark:text-slate-100 hover:bg-[#8f8f8f] dark:hover:bg-[#1e2a42] hover:border-cyan-600/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>View Research</span>
              </button>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 flex flex-wrap items-center gap-3"
            >
              <motion.button
                type="button"
                onClick={handleCvClick}
                whileHover={prefersReduced ? undefined : { y: -3, scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-400/60 dark:border-slate-700/85 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-cyan-600/75 dark:hover:border-cyan-400/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm hover:shadow-md hover:shadow-cyan-500/15 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-lg bg-cyan-500/12 dark:bg-cyan-400/15 border border-cyan-500/20 flex items-center justify-center text-cyan-700 dark:text-cyan-300 shrink-0 group-hover:scale-105 transition-transform">
                  <Download className="w-3.5 h-3.5" strokeWidth={2} />
                </span>
                <span className="group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors whitespace-nowrap">
                  {profile.cvLabel || 'Download CV'}
                </span>
              </motion.button>

              {githubSafeUrl ? (
                <motion.a
                  href={githubSafeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={prefersReduced ? undefined : { y: -3, scale: 1.02 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                  className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-400/60 dark:border-slate-700/85 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-violet-600/75 dark:hover:border-violet-400/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm hover:shadow-md hover:shadow-violet-500/15 transition-colors"
                >
                  <span className="w-7 h-7 rounded-lg bg-violet-500/12 dark:bg-violet-400/15 border border-violet-500/20 flex items-center justify-center text-violet-700 dark:text-violet-300 shrink-0 group-hover:scale-105 transition-transform">
                    <Github className="w-3.5 h-3.5" strokeWidth={2} />
                  </span>
                  <span className="group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors whitespace-nowrap">
                    GitHub
                  </span>
                </motion.a>
              ) : (
                <motion.button
                  type="button"
                  onClick={handleGithubClick}
                  whileHover={prefersReduced ? undefined : { y: -3, scale: 1.02 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                  className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-400/60 dark:border-slate-700/85 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-violet-600/75 dark:hover:border-violet-400/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm hover:shadow-md hover:shadow-violet-500/15 transition-colors cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-lg bg-violet-500/12 dark:bg-violet-400/15 border border-violet-500/20 flex items-center justify-center text-violet-700 dark:text-violet-300 shrink-0 group-hover:scale-105 transition-transform">
                    <Github className="w-3.5 h-3.5" strokeWidth={2} />
                  </span>
                  <span className="group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors whitespace-nowrap">
                    GitHub
                  </span>
                </motion.button>
              )}

              <motion.button
                type="button"
                onClick={() => scrollTo('contact')}
                whileHover={prefersReduced ? undefined : { y: -3, scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-400/60 dark:border-slate-700/85 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-sky-600/75 dark:hover:border-sky-400/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm hover:shadow-md hover:shadow-sky-500/15 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-lg bg-sky-500/12 dark:bg-sky-400/15 border border-sky-500/20 flex items-center justify-center text-sky-700 dark:text-sky-300 shrink-0 group-hover:scale-105 transition-transform">
                  <Mail className="w-3.5 h-3.5" strokeWidth={2} />
                </span>
                <span className="group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors whitespace-nowrap">
                  Contact Me
                </span>
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Right column: Interactive architectural cryptographic visual */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={
              prefersReduced
                ? { perspective: 1100 }
                : { perspective: 1100, y: mediaY, scale: mediaScale, rotateX: mediaTilt, willChange: 'transform' }
            }
            className="lg:col-span-5 flex"
          >
            <motion.div
              style={prefersReduced ? undefined : { rotateX, rotateY }}
              className="relative w-full min-h-[280px] sm:min-h-[340px] lg:min-h-[400px] rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-[#0B1120] shadow-2xl"
            >
              <SpotlightCard className="w-full h-full">
                <SafeImage
                  src={heroVisual}
                  alt="Architectural visualization of post-quantum cryptographic lattice structures"
                  fallbackLabel="Post-Quantum Security Architecture"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </SpotlightCard>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/85 via-transparent to-[#0B1120]/20"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-xs font-mono text-cyan-300 tracking-wide">
                  Post-Quantum Cryptography · Zero-Trust · DevSecOps
                </p>
                <p className="text-sm text-slate-200 mt-1">
                  Exploring runtime-entangled identity and resilient security engineering.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Full-width verified baseline strip */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={prefersReduced ? undefined : { y: stripY, willChange: 'transform' }}
          className="mt-14 pt-6 border-t border-slate-400/35 dark:border-slate-700/80 grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm"
        >
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Undergraduate</p>
            <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
              B.Sc. CSE · Second in 1st Class
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Graduate Studies</p>
            <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
              M.Sc. CSE · RMSTU (Running)
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">International Conference</p>
            <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
              MobiSec 2025 · Sapporo, Japan
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Verified Path</p>
            <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
              DevSecOps · Completed Nov 2025
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
