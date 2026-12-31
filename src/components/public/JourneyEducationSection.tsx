import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import {
  Award,
  Briefcase,
  Calendar,
  ExternalLink,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { useRef } from 'react';
import { DEFAULT_SECTION_BIOS } from '../../data/verifiedBaseline';
import type { Achievement, Education, Experience, SectionBiosSettings } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import {
  DirectionalReveal,
  ScrollHeadline,
  ScrollStage,
  SpotlightCard,
} from '../common/ScrollStage';

interface JourneyEducationSectionProps {
  experience: Experience[];
  education: Education[];
  achievements: Achievement[];
  showAchievements: boolean;
  sectionBios?: SectionBiosSettings;
}

const KIND_LABELS: Record<Experience['kind'], string> = {
  conference: 'Conference',
  research: 'Research & Platform',
  engineering: 'Engineering',
  milestone: 'Course & Milestone',
  education: 'Academic Milestone',
};

function AcademicTimeline({ items }: { items: Education[] }) {
  const prefersReduced = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 85%', 'end 55%'],
  });
  const lineScaleY = useSpring(scrollYProgress, { stiffness: 110, damping: 24 });

  if (items.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-10 text-center space-y-2.5">
        <div className="w-11 h-11 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mx-auto">
          <GraduationCap className="w-5 h-5" strokeWidth={1.7} />
        </div>
        <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Academic Journey Coming Soon
        </h4>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Educational milestones and degree details will be coming soon.
        </p>
      </div>
    );
  }

  return (
    <ol
      ref={listRef}
      className="relative max-w-4xl mx-auto space-y-6 before:content-[''] before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-[2px] before:bg-slate-300/80 dark:before:bg-slate-700/80"
    >
      {!prefersReduced && (
        <motion.span
          aria-hidden="true"
          style={{ scaleY: lineScaleY }}
          className="absolute left-[15px] top-3 bottom-3 w-[2px] origin-top rounded-full bg-gradient-to-b from-cyan-500 via-sky-400 to-teal-400 shadow-[0_0_12px_rgba(6,182,212,0.55)] pointer-events-none"
        />
      )}
      {items.map((edu, idx) => {
        const isRunning = (edu.state ?? '').toLowerCase().includes('run');
        return (
          <motion.li
            key={edu.id}
            initial={prefersReduced ? false : { opacity: 0, x: idx % 2 === 0 ? -36 : 36, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22, delay: Math.min(idx * 0.05, 0.2) }}
            className="relative pl-12"
          >
            <span
              aria-hidden="true"
              className={`absolute left-0 top-5 w-8 h-8 rounded-full border-2 flex items-center justify-center shadow-sm ${
                isRunning
                  ? 'bg-cyan-500/15 border-cyan-500 text-cyan-700 dark:text-cyan-300 shadow-cyan-500/25'
                  : 'bg-[#9d9d9d] dark:bg-[#0E1729] border-cyan-600/70 text-cyan-700 dark:text-cyan-400'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
            </span>

            <SpotlightCard className="surface-card rounded-2xl p-6 hover:border-cyan-500/60 transition-colors">
              <div className="relative z-20 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {edu.period && (
                      <span className="inline-flex items-center gap-1 font-mono font-medium text-cyan-700 dark:text-cyan-300 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{edu.period}</span>
                      </span>
                    )}
                    {edu.state && (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                          isRunning
                            ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                            : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {edu.state}
                      </span>
                    )}
                  </div>
                  {edu.result && (
                    <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                      {edu.result}
                    </span>
                  )}
                </div>

                <h4 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                  {edu.degree}
                </h4>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {edu.institution}
                </p>
                {edu.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                    {edu.description}
                  </p>
                )}
              </div>
            </SpotlightCard>
          </motion.li>
        );
      })}
    </ol>
  );
}

function ProfessionalTimeline({ items }: { items: Experience[] }) {
  const prefersReduced = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 85%', 'end 55%'],
  });
  const lineScaleY = useSpring(scrollYProgress, { stiffness: 110, damping: 24 });

  if (items.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-10 text-center space-y-2.5">
        <div className="w-11 h-11 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center mx-auto">
          <Briefcase className="w-5 h-5" strokeWidth={1.7} />
        </div>
        <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Professional Journey Coming Soon
        </h4>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Courses, research milestones, and conference highlights will be coming soon.
        </p>
      </div>
    );
  }

  return (
    <ol
      ref={listRef}
      className="relative max-w-4xl mx-auto space-y-6 before:content-[''] before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-[2px] before:bg-slate-300/80 dark:before:bg-slate-700/80"
    >
      {!prefersReduced && (
        <motion.span
          aria-hidden="true"
          style={{ scaleY: lineScaleY }}
          className="absolute left-[15px] top-3 bottom-3 w-[2px] origin-top rounded-full bg-gradient-to-b from-violet-500 via-fuchsia-400 to-cyan-500 shadow-[0_0_12px_rgba(139,92,246,0.55)] pointer-events-none"
        />
      )}
      {items.map((item, idx) => {
        const url = sanitizeUrl(item.url);
        return (
          <motion.li
            key={item.id}
            initial={prefersReduced ? false : { opacity: 0, x: idx % 2 === 0 ? -36 : 36, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22, delay: Math.min(idx * 0.05, 0.2) }}
            className="relative pl-12"
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-5 w-8 h-8 rounded-full bg-[#9d9d9d] dark:bg-[#0E1729] border-2 border-violet-600/75 text-violet-700 dark:text-violet-400 flex items-center justify-center shadow-sm"
            >
              <Briefcase className="w-3.5 h-3.5" />
            </span>

            <SpotlightCard className="surface-card rounded-2xl p-6 hover:border-violet-500/60 transition-colors">
              <div className="relative z-20 space-y-2">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-violet-500/35 bg-violet-500/10 text-violet-700 dark:text-violet-300 text-[11px] font-semibold">
                    {KIND_LABELS[item.kind] ?? item.kind}
                  </span>
                  {item.dateLabel && (
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      <Calendar className="w-3.5 h-3.5 text-violet-500" />
                      <span>{item.dateLabel}</span>
                    </span>
                  )}
                  {item.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{item.location}</span>
                    </span>
                  )}
                </div>

                <h4 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                  {item.title}
                </h4>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {item.organization}
                </p>
                {item.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                    {item.description}
                  </p>
                )}
                {url && (
                  <div className="pt-1">
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline"
                    >
                      <span>View Reference</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </SpotlightCard>
          </motion.li>
        );
      })}
    </ol>
  );
}

export function JourneyEducationSection({
  experience,
  education,
  achievements,
  showAchievements,
  sectionBios,
}: JourneyEducationSectionProps) {
  const prefersReduced = useReducedMotion();
  const bios = sectionBios ?? DEFAULT_SECTION_BIOS;
  const academicRef = useRef<HTMLDivElement>(null);
  const professionalRef = useRef<HTMLDivElement>(null);

  const scrollToRef = (ref: { current: HTMLDivElement | null }) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="journey"
      className="band-journey py-20 lg:py-28 border-t border-slate-400/25 dark:border-slate-700/45 scroll-mt-20"
    >
      <ScrollStage className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Section Heading + Short Bio + Quick Navigation */}
        <div className="space-y-6">
          <ScrollHeadline className="max-w-3xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Professional and Academic Journey
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-700 dark:text-slate-400 leading-relaxed">
              {bios.journeyBio || DEFAULT_SECTION_BIOS.journeyBio}
            </p>
          </ScrollHeadline>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToRef(academicRef)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-cyan-600/45 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-cyan-600 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm transition-colors cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-cyan-700 dark:text-cyan-400" />
              <span>1. Academic Journey</span>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {education.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollToRef(professionalRef)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-violet-600/45 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-violet-600 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm transition-colors cursor-pointer"
            >
              <Briefcase className="w-4 h-4 text-violet-700 dark:text-violet-400" />
              <span>2. Professional Journey</span>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {experience.length}
              </span>
            </button>
          </div>
        </div>

        {/* ================================================================ */}
        {/* SUBSECTION 1: ACADEMIC JOURNEY                                   */}
        {/* ================================================================ */}
        <div id="academic-journey" ref={academicRef} className="space-y-8 scroll-mt-24">
          <div className="flex flex-col items-center gap-3 text-center">
            <motion.button
              type="button"
              onClick={() => scrollToRef(academicRef)}
              initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={prefersReduced ? undefined : { y: -3, scale: 1.02 }}
              className="group relative overflow-hidden inline-flex items-center gap-3.5 px-7 py-3.5 rounded-2xl border border-cyan-600/45 dark:border-cyan-400/40 bg-gradient-to-br from-[#a3a3a3] via-[#9b9b9b] to-[#8f8f8f] dark:from-[#14223c] dark:via-[#101c33] dark:to-[#0c1629] shadow-[0_12px_32px_-12px_rgba(6,182,212,0.34)] transition-all cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-cyan-500 via-sky-400 to-teal-400"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 dark:via-cyan-300/20 to-transparent group-hover:translate-x-[320%] transition-transform duration-700 ease-out"
              />
              <span className="relative w-10 h-10 rounded-xl bg-cyan-500/15 dark:bg-cyan-400/15 border border-cyan-500/30 flex items-center justify-center text-cyan-700 dark:text-cyan-300">
                <GraduationCap className="w-5 h-5" strokeWidth={2} />
              </span>
              <span className="relative font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Academic Journey
              </span>
              <span className="relative text-xs font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg bg-cyan-600/10 dark:bg-cyan-400/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/25">
                {education.length}
              </span>
            </motion.button>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {bios.academicJourneyBio || DEFAULT_SECTION_BIOS.academicJourneyBio}
            </p>
          </div>

          <AcademicTimeline items={education} />
        </div>

        {/* ================================================================ */}
        {/* SUBSECTION 2: PROFESSIONAL JOURNEY                               */}
        {/* ================================================================ */}
        <div
          id="professional-journey"
          ref={professionalRef}
          className="pt-14 border-t border-slate-300/70 dark:border-slate-800/80 space-y-8 scroll-mt-24"
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <motion.button
              type="button"
              onClick={() => scrollToRef(professionalRef)}
              initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={prefersReduced ? undefined : { y: -3, scale: 1.02 }}
              className="group relative overflow-hidden inline-flex items-center gap-3.5 px-7 py-3.5 rounded-2xl border border-violet-600/45 dark:border-violet-400/40 bg-gradient-to-br from-[#a3a3a3] via-[#9b9b9b] to-[#969696] dark:from-[#161e38] dark:via-[#121933] dark:to-[#181636] shadow-[0_12px_32px_-12px_rgba(139,92,246,0.34)] transition-all cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-500"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 dark:via-violet-300/20 to-transparent group-hover:translate-x-[320%] transition-transform duration-700 ease-out"
              />
              <span className="relative w-10 h-10 rounded-xl bg-violet-500/15 dark:bg-violet-400/15 border border-violet-500/30 flex items-center justify-center text-violet-700 dark:text-violet-300">
                <Briefcase className="w-5 h-5" strokeWidth={2} />
              </span>
              <span className="relative font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Professional Journey
              </span>
              <span className="relative text-xs font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg bg-violet-600/10 dark:bg-violet-400/15 text-violet-800 dark:text-violet-200 border border-violet-500/25">
                {experience.length}
              </span>
            </motion.button>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {bios.professionalJourneyBio || DEFAULT_SECTION_BIOS.professionalJourneyBio}
            </p>
          </div>

          <ProfessionalTimeline items={experience} />
        </div>

        {/* Achievements (if enabled) */}
        {showAchievements && achievements.length > 0 && (
          <div className="pt-12 border-t border-slate-300/70 dark:border-slate-800/80">
            <ScrollHeadline className="flex flex-col items-center text-center gap-2 mb-6">
              <div className="flex items-center justify-center gap-2">
                <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
                  Achievements &amp; Honors
                </h3>
              </div>
              {bios.achievementsBio && (
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                  {bios.achievementsBio}
                </p>
              )}
            </ScrollHeadline>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-5xl mx-auto">
              {achievements.map((ach, idx) => (
                <DirectionalReveal
                  key={ach.id}
                  direction={idx % 2 === 0 ? 'left' : 'right'}
                  delay={Math.min(idx * 0.06, 0.18)}
                >
                  <SpotlightCard className="surface-card rounded-2xl p-6 h-full">
                    <div className="relative z-20">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {[ach.issuer, ach.dateLabel].filter(Boolean).join(' · ')}
                      </p>
                      <h4 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                        {ach.title}
                      </h4>
                      {ach.description && (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {ach.description}
                        </p>
                      )}
                      {sanitizeUrl(ach.url) && (
                        <a
                          href={sanitizeUrl(ach.url)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-3 text-xs font-medium text-cyan-700 dark:text-cyan-400 hover:underline"
                        >
                          <span>Details</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </SpotlightCard>
                </DirectionalReveal>
              ))}
            </div>
          </div>
        )}
      </ScrollStage>
    </section>
  );
}
