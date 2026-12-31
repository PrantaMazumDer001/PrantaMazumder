import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  Atom,
  Award,
  BadgeCheck,
  BookOpen,
  Cloud,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  FileBadge2,
  Globe,
  KeyRound,
  Layers,
  Magnet,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  CREDLY_SKILLS_URL,
  GOOGLE_DEVELOPER_URL,
  GOOGLE_SKILLS_URL,
  RESEARCHGATE_URL,
  SKILL_CATEGORIES,
  VERIFIED_SKILLS,
} from '../../data/verifiedBaseline';
import type { Credential, ProfileSettings, Project, Skill, SkillSource } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { Modal } from '../common/Modal';
import {
  DirectionalReveal,
  ScrollHeadline,
  ScrollStage,
  SpotlightCard,
} from '../common/ScrollStage';

interface SkillsSectionProps {
  skills: Skill[];
  credentials: Credential[];
  projects: Project[];
  profile: ProfileSettings;
}

const QUANTUM_FEATURED_TERMS = [
  'Quantum Computing',
  'Quantum Information Science',
  'Quantum Dynamics',
  'Quantum Algorithms',
  'Quantum Error Correction',
  'Cryptography',
  'Quantum-Safe Cryptography',
  'Post-Quantum Cryptography',
  'Encryption',
  'Quantum Technologies',
];

const VERIFIED_SOURCES: ReadonlySet<SkillSource> = new Set([
  'credly',
  'google_skills',
  'google_developer',
  'researchgate',
  'cisco',
]);

function sourceLabel(source?: SkillSource): string {
  if (source === 'credly') return 'Credly';
  if (source === 'google_skills') return 'Google Skills';
  if (source === 'google_developer') return 'Google Developer';
  if (source === 'researchgate') return 'ResearchGate';
  if (source === 'cisco') return 'Manual Credential Vault';
  return '';
}

function sourceBadgeStyle(source?: SkillSource): string {
  if (source === 'credly') {
    return 'border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300';
  }
  if (source === 'google_skills') {
    return 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300';
  }
  if (source === 'google_developer') {
    return 'border-violet-500/35 bg-violet-500/10 text-violet-700 dark:text-violet-300';
  }
  if (source === 'researchgate') {
    return 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  }
  if (source === 'cisco') {
    return 'border-teal-500/35 bg-teal-500/10 text-teal-700 dark:text-teal-300';
  }
  return 'border-slate-400/55 dark:border-slate-700 bg-[#d6d6d6] dark:bg-slate-800 text-slate-800 dark:text-slate-300';
}

function categoryIcon(category: string) {
  if (category.includes('Quantum')) return Atom;
  if (category.includes('Cryptography')) return KeyRound;
  if (category.includes('Research & Academic')) return BookOpen;
  if (category.includes('Cisco')) return ShieldCheck;
  if (category.includes('Google Cloud Security')) return ShieldCheck;
  if (category.includes('Google Cloud Infrastructure')) return Cloud;
  if (category.includes('Google Cloud AI')) return Cpu;
  if (category.includes('Google Developer')) return Globe;
  if (category.includes('Cybersecurity') || category.includes('Resilience')) return ShieldCheck;
  if (category.includes('Software') || category.includes('Programming')) return Code2;
  return Layers;
}

function MagneticCredentialRow({
  cred,
  idx,
  prefersReduced,
}: {
  cred: Credential;
  idx: number;
  prefersReduced: boolean | null;
}) {
  const rowRef = useRef<HTMLLIElement>(null);
  const inView = useInView(rowRef, { once: false, amount: 0.05 });
  const credUrl = sanitizeUrl(cred.verificationUrl);
  const staggerDelay = Math.min(idx * 0.06, 0.3);

  return (
    <li ref={rowRef} className="relative pl-12 sm:pl-14">
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={
          prefersReduced || inView
            ? { scale: 1, opacity: 1 }
            : { scale: 0, opacity: 0 }
        }
        transition={{
          type: 'spring',
          stiffness: 460,
          damping: 20,
          delay: inView ? staggerDelay + 0.08 : 0,
        }}
        className="absolute left-4 sm:left-5 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-3 h-3 rounded-full bg-[#dfdfdf] dark:bg-[#0c1629] border-2 border-cyan-600 dark:border-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.85)]"
      />

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, x: '100%', scale: 0.94 }}
        animate={
          prefersReduced || inView
            ? { opacity: 1, x: 0, scale: 1 }
            : { opacity: 0, x: '100%', scale: 0.94 }
        }
        transition={{
          type: 'spring',
          stiffness: 320,
          damping: 25,
          mass: 0.58,
          delay: inView ? staggerDelay : 0,
        }}
        style={{ willChange: 'transform, opacity' }}
        className="relative"
      >
        <span
          aria-hidden="true"
          className="absolute top-1/2 -translate-y-1/2 -left-8 sm:-left-9 h-[2px] w-8 sm:w-9 bg-gradient-to-r from-cyan-400 to-sky-400/70 shadow-[0_0_8px_rgba(34,211,238,0.55)]"
        />

        <div className="group/cred rounded-xl border border-slate-400/55 dark:border-slate-700/85 bg-[#dfdfdf] dark:bg-[#142038] hover:border-cyan-600/75 dark:hover:border-cyan-400/70 px-4 sm:px-5 py-3.5 shadow-sm hover:shadow-lg hover:shadow-cyan-500/12 transition-all duration-200">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 w-9 h-9 rounded-lg bg-cyan-500/12 dark:bg-cyan-400/15 border border-cyan-500/20 flex items-center justify-center text-cyan-700 dark:text-cyan-300 shrink-0 group-hover/cred:scale-105 transition-transform">
              <Award className="w-4 h-4" strokeWidth={1.85} />
            </span>
            <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug group-hover/cred:text-cyan-700 dark:group-hover/cred:text-cyan-300 transition-colors">
                  {cred.title}
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  {cred.issuer}
                  {cred.issueDate ? ` · ${cred.issueDate}` : ''}
                  {' · Credly'}
                </p>
              </div>
              {credUrl && (
                <a
                  href={credUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-400/55 dark:border-slate-700 bg-[#cecece] dark:bg-[#0f1a2f] text-[11px] font-medium text-cyan-800 dark:text-cyan-300 hover:border-cyan-600/70 whitespace-nowrap shrink-0 self-start sm:self-center transition-colors"
                >
                  <span>Verify</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </li>
  );
}

function progLaneMeta(skill: Skill): { tag: string; icon: typeof Code2; cls: string } {
  const name = skill.name.toLowerCase();
  if (skill.kindNote?.toLowerCase().includes('markup')) {
    return { tag: 'Markup Language', icon: Code2, cls: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/30' };
  }
  if (skill.kindNote?.toLowerCase().includes('stylesheet')) {
    return { tag: 'Stylesheet Language', icon: Code2, cls: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/30' };
  }
  if (['c', 'c++', 'java'].includes(name)) {
    return { tag: 'Systems & Core', icon: Cpu, cls: 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-500/30' };
  }
  if (name === 'sql') {
    return { tag: 'Database Query', icon: Database, cls: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30' };
  }
  if (['python', 'bash', 'ruby'].includes(name)) {
    return { tag: 'Scripting & Automation', icon: Terminal, cls: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30' };
  }
  return { tag: 'Web Engineering', icon: Globe, cls: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/30' };
}

function MagneticProgrammingRow({
  skill,
  idx,
  onSelect,
  prefersReduced,
}: {
  skill: Skill;
  idx: number;
  onSelect: (skill: Skill) => void;
  prefersReduced: boolean | null;
}) {
  const rowRef = useRef<HTMLLIElement>(null);
  const inView = useInView(rowRef, { once: false, amount: 0.05 });
  const meta = progLaneMeta(skill);
  const Icon = meta.icon;
  const staggerDelay = Math.min(idx * 0.055, 0.32);

  return (
    <li ref={rowRef} className="relative pl-12 sm:pl-14">
      {/* Glowing anchor bead locked onto the left wire */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={
          prefersReduced || inView
            ? { scale: 1, opacity: 1 }
            : { scale: 0, opacity: 0 }
        }
        transition={{
          type: 'spring',
          stiffness: 460,
          damping: 20,
          delay: inView ? staggerDelay + 0.08 : 0,
        }}
        className="absolute left-4 sm:left-5 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-3 h-3 rounded-full bg-[#dfdfdf] dark:bg-[#0c1629] border-2 border-violet-600 dark:border-cyan-300 shadow-[0_0_10px_rgba(139,92,246,0.85)]"
      />

      {/* Card flies in briskly from outside the right edge of the box to snap onto the left wire */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, x: '100%', scale: 0.94 }}
        animate={
          prefersReduced || inView
            ? { opacity: 1, x: 0, scale: 1 }
            : { opacity: 0, x: '100%', scale: 0.94 }
        }
        transition={{
          type: 'spring',
          stiffness: 320,
          damping: 25,
          mass: 0.58,
          delay: inView ? staggerDelay : 0,
        }}
        style={{ willChange: 'transform, opacity' }}
        className="relative"
      >
        {/* Horizontal magnetic connector wire attaching card directly to left wire */}
        <span
          aria-hidden="true"
          className="absolute top-1/2 -translate-y-1/2 -left-8 sm:-left-9 h-[2px] w-8 sm:w-9 bg-gradient-to-r from-violet-400 to-cyan-400/80 shadow-[0_0_8px_rgba(139,92,246,0.55)]"
        />

        <button
          type="button"
          onClick={() => onSelect(skill)}
          className="group/prog w-full text-left rounded-xl border border-slate-400/55 dark:border-slate-700/85 bg-[#dfdfdf] dark:bg-[#142038] hover:border-violet-600/75 dark:hover:border-cyan-400/70 px-4 sm:px-5 py-3.5 shadow-sm hover:shadow-lg hover:shadow-violet-500/12 transition-all duration-200 cursor-pointer"
        >
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 w-9 h-9 rounded-lg bg-violet-500/12 dark:bg-violet-400/15 border border-violet-500/20 flex items-center justify-center text-violet-700 dark:text-violet-300 shrink-0 group-hover/prog:scale-105 transition-transform">
              <Icon className="w-4 h-4" strokeWidth={1.85} />
            </span>
            <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug group-hover/prog:text-violet-700 dark:group-hover/prog:text-cyan-300 transition-colors">
                  {skill.name}
                </p>
                {skill.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {skill.description}
                  </p>
                )}
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[10px] font-semibold tracking-wide shrink-0 self-start sm:self-center ${meta.cls}`}
              >
                {meta.tag}
              </span>
            </div>
          </div>
        </button>
      </motion.div>
    </li>
  );
}

interface VerificationItem {
  id: string;
  label: string;
  sublabel: string;
  badgeText: string;
  cta: string;
  href: string;
  icon: typeof Award;
  accentGradient: string;
  borderCls: string;
  iconBgCls: string;
  glowCls: string;
  dotCls: string;
  ctaCls: string;
}

export function SkillsSection({ skills, credentials, projects, profile }: SkillsSectionProps) {
  const prefersReduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeSkill, setActiveSkill] = useState<Skill | null>(null);
  const verifyRef = useRef<HTMLDivElement>(null);
  const verifyInView = useInView(verifyRef, { once: false, amount: 0.05 });

  const credlyProfileUrl = sanitizeUrl(profile.credlyUrl) || 'https://www.credly.com/users/pranta-mazumder/badges/credly';
  const credlySkillsUrl = sanitizeUrl(profile.credlySkillsUrl) || CREDLY_SKILLS_URL;
  const googleDevUrl = sanitizeUrl(profile.googleDeveloperUrl) || GOOGLE_DEVELOPER_URL;
  const googleSkillsUrl = sanitizeUrl(profile.googleSkillsUrl) || GOOGLE_SKILLS_URL;
  const researchGateUrl = sanitizeUrl(profile.researchGateUrl) || RESEARCHGATE_URL;

  const { verifiedSkills, programmingSkills } = useMemo(() => {
    const incomingVerified = skills.filter(
      (s) => s.category !== 'Programming & Development' && s.source && VERIFIED_SOURCES.has(s.source)
    );
    const hasGoogleSkills = incomingVerified.some((s) => s.source === 'google_skills');
    const hasGoogleDev = incomingVerified.some((s) => s.source === 'google_developer');
    const hasResearchGate = incomingVerified.some((s) => s.source === 'researchgate');
    const hasCisco = incomingVerified.some((s) => s.source === 'cisco');

    const merged = [...incomingVerified];
    const existingIds = new Set(merged.map((s) => s.id));

    for (const base of VERIFIED_SKILLS) {
      if (base.category === 'Programming & Development' || existingIds.has(base.id)) continue;
      if (
        (base.source === 'google_skills' && !hasGoogleSkills) ||
        (base.source === 'google_developer' && !hasGoogleDev) ||
        (base.source === 'researchgate' && !hasResearchGate) ||
        (base.source === 'cisco' && !hasCisco)
      ) {
        merged.push(base);
        existingIds.add(base.id);
      }
    }

    const incomingProg = skills.filter((s) => s.category === 'Programming & Development');
    const progList =
      incomingProg.length > 0
        ? incomingProg
        : VERIFIED_SKILLS.filter((s) => s.category === 'Programming & Development');

    return { verifiedSkills: merged, programmingSkills: progList };
  }, [skills]);

  const categories = useMemo(() => {
    const present = new Set(verifiedSkills.map((s) => s.category));
    const ordered = SKILL_CATEGORIES.filter(
      (c) => c !== 'Programming & Development' && present.has(c)
    );
    const extras = [...present].filter(
      (c) => !SKILL_CATEGORIES.includes(c as (typeof SKILL_CATEGORIES)[number])
    );
    return ['All', ...ordered, ...extras];
  }, [verifiedSkills]);

  const grouped = useMemo(() => {
    const filtered = verifiedSkills.filter((s) => {
      if (selectedCategory !== 'All' && s.category !== selectedCategory) return false;
      return true;
    });
    const map = new Map<string, Skill[]>();
    for (const s of filtered) {
      const list = map.get(s.category) ?? [];
      list.push(s);
      map.set(s.category, list);
    }
    return [...map.entries()];
  }, [verifiedSkills, selectedCategory]);

  const quantumCredentials = useMemo(
    () =>
      credentials.filter((c) => {
        const hay = `${c.title} ${c.category}`.toLowerCase();
        return hay.includes('quantum') || hay.includes('cryptograph');
      }),
    [credentials]
  );

  const relatedCredentials = useMemo(() => {
    if (!activeSkill) return [];
    return credentials.filter(
      (c) =>
        activeSkill.relatedCredentialIds?.includes(c.id) ||
        c.skills?.some((name) => name.toLowerCase() === activeSkill.name.toLowerCase())
    );
  }, [activeSkill, credentials]);

  const relatedProjects = useMemo(() => {
    if (!activeSkill) return [];
    return projects.filter((p) => activeSkill.relatedProjectIds?.includes(p.id));
  }, [activeSkill, projects]);

  const verificationButtons: VerificationItem[] = [
    {
      id: 'verify-credly-profile',
      label: 'Credly Profile',
      sublabel: 'Earned IBM, Google Cloud & Cisco badges',
      badgeText: 'Official Badges',
      cta: 'Open Credly Profile',
      href: credlyProfileUrl,
      icon: Award,
      accentGradient: 'from-cyan-500 via-sky-400 to-cyan-600',
      borderCls: 'border-cyan-500/45 hover:border-cyan-400',
      iconBgCls: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
      glowCls: 'hover:shadow-[0_14px_34px_-10px_rgba(6,182,212,0.45)]',
      dotCls: 'bg-cyan-500',
      ctaCls: 'text-cyan-700 dark:text-cyan-300',
    },
    {
      id: 'verify-credly-skills',
      label: 'Credly Skills Section',
      sublabel: 'Direct verified skill inventory link',
      badgeText: 'Skills Inventory',
      cta: 'Verify Credly Skills',
      href: credlySkillsUrl,
      icon: ShieldCheck,
      accentGradient: 'from-sky-500 via-cyan-400 to-blue-600',
      borderCls: 'border-sky-500/45 hover:border-sky-400',
      iconBgCls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
      glowCls: 'hover:shadow-[0_14px_34px_-10px_rgba(14,165,233,0.45)]',
      dotCls: 'bg-sky-500',
      ctaCls: 'text-sky-700 dark:text-sky-300',
    },
    {
      id: 'verify-gdev',
      label: 'Google Developer Profile',
      sublabel: 'Community & ecosystem badges',
      badgeText: 'Google Dev',
      cta: 'Verify Google Dev',
      href: googleDevUrl,
      icon: Globe,
      accentGradient: 'from-violet-500 via-indigo-400 to-violet-600',
      borderCls: 'border-violet-500/45 hover:border-violet-400',
      iconBgCls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
      glowCls: 'hover:shadow-[0_14px_34px_-10px_rgba(139,92,246,0.45)]',
      dotCls: 'bg-violet-500',
      ctaCls: 'text-violet-700 dark:text-violet-300',
    },
    {
      id: 'verify-gskills',
      label: 'Google Skills Profile',
      sublabel: 'Cloud Skill Boost completion badges',
      badgeText: 'Cloud Skills',
      cta: 'Verify Google Skills',
      href: googleSkillsUrl,
      icon: Cloud,
      accentGradient: 'from-blue-500 via-sky-400 to-cyan-500',
      borderCls: 'border-blue-500/45 hover:border-blue-400',
      iconBgCls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
      glowCls: 'hover:shadow-[0_14px_34px_-10px_rgba(59,130,246,0.45)]',
      dotCls: 'bg-blue-500',
      ctaCls: 'text-blue-700 dark:text-blue-300',
    },
    {
      id: 'verify-researchgate',
      label: 'ResearchGate Public Profile',
      sublabel: 'Academic research & publications',
      badgeText: 'Academic',
      cta: 'Open ResearchGate',
      href: researchGateUrl,
      icon: BookOpen,
      accentGradient: 'from-emerald-500 via-teal-400 to-cyan-500',
      borderCls: 'border-emerald-500/45 hover:border-emerald-400',
      iconBgCls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      glowCls: 'hover:shadow-[0_14px_34px_-10px_rgba(16,185,129,0.45)]',
      dotCls: 'bg-emerald-500',
      ctaCls: 'text-emerald-700 dark:text-emerald-300',
    },
    {
      id: 'verify-all-certs',
      label: 'Manual Credential Vault',
      sublabel: 'Cisco Academy & offline manual credentials',
      badgeText: 'Manual Vault',
      cta: 'Open Manual Credential Vault',
      href: '#/certificates',
      icon: FileBadge2,
      accentGradient: 'from-teal-500 via-cyan-400 to-violet-500',
      borderCls: 'border-teal-500/45 hover:border-teal-400',
      iconBgCls: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
      glowCls: 'hover:shadow-[0_14px_34px_-10px_rgba(20,184,166,0.45)]',
      dotCls: 'bg-teal-500',
      ctaCls: 'text-teal-700 dark:text-teal-300',
    },
  ];

  const getSkillVerifyLink = (skill: Skill): { url: string; label?: string } | null => {
    if (skill.source === 'cisco' || skill.sourceUrl === '#/certificates') {
      return { url: '#/certificates', label: 'Open Manual Credential Vault' };
    }
    const direct = sanitizeUrl(skill.sourceUrl);
    if (direct) return { url: direct };
    if (skill.source === 'credly') return { url: credlySkillsUrl };
    if (skill.source === 'google_developer') return { url: googleDevUrl };
    if (skill.source === 'google_skills') return { url: googleSkillsUrl };
    if (skill.source === 'researchgate') return { url: researchGateUrl };
    return null;
  };

  return (
    <section
      id="skills"
      className="band-skills py-20 lg:py-28 border-t border-slate-400/25 dark:border-slate-700/45"
    >
      <ScrollStage className="max-w-7xl mx-auto px-6 space-y-14">
        <ScrollHeadline>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Technical Expertise
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Verified competencies sourced from Credly, Google Skills, Google Developer Profile, Cisco Networking Academy, and ResearchGate — each card stacked cleanly with its exact verification badge.
          </p>
        </ScrollHeadline>

        {/* Present Focus Domain Spotlight */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 48, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.05 }}
          transition={{ type: 'spring', stiffness: 175, damping: 22 }}
        >
          <SpotlightCard className="rounded-2xl border border-slate-400/55 dark:border-slate-500/30 bg-gradient-to-br from-[#e3e3e3] via-[#dcdcdc] to-[#d0d0d0] dark:from-[#0E1729] dark:via-[#111B30] dark:to-[#171636] p-6 sm:p-8 lg:p-10 shadow-lg">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/10 dark:bg-cyan-400/12 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-12 w-72 h-72 rounded-full bg-violet-500/10 dark:bg-violet-500/12 blur-3xl"
            />

            <div className="relative space-y-8">
              <div className="space-y-5 max-w-3xl">
                <div className="flex items-center gap-2.5 text-cyan-700 dark:text-cyan-400">
                  <Atom className="w-5 h-5" strokeWidth={1.75} />
                  <span className="text-xs font-semibold tracking-wide uppercase">
                    Present Focus Domain
                  </span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                  Quantum Computing &amp; Post-Quantum Cryptography
                </h3>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Integrating quantum information science, quantum algorithms, and error correction foundations with practical quantum-safe cryptography and runtime-entangled identity research.
                </p>

                <p className="text-xs sm:text-sm leading-7 text-slate-700 dark:text-slate-300 pt-1">
                  {QUANTUM_FEATURED_TERMS.map((term, i) => (
                    <span key={term}>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{term}</span>
                      {i < QUANTUM_FEATURED_TERMS.length - 1 && (
                        <span className="mx-2 text-slate-800/70 dark:text-slate-300/60" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3 text-sm">
                  <a
                    href={credlyProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950 shadow-sm hover:shadow-md hover:shadow-cyan-500/20 transition-all hover:-translate-y-0.5"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>View My Credly Profile</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={credlySkillsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-400/60 dark:border-slate-600/80 bg-[#dfdfdf] dark:bg-[#18253d]/90 hover:bg-[#d0d0d0] text-cyan-800 dark:text-cyan-300 hover:border-cyan-600/70 dark:hover:border-cyan-400/70 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <Atom className="w-3.5 h-3.5" />
                    <span>Credly Skills Inventory</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Magnetic Related Quantum & Cryptography Credentials Box */}
              <div className="rounded-2xl border border-slate-400/50 dark:border-slate-700/80 bg-[#cccccc]/80 dark:bg-[#091224]/75 p-5 sm:p-7 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500 to-violet-500 text-white flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.4)]">
                      <Magnet className="w-3.5 h-3.5" />
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Related Quantum &amp; Cryptography Credentials
                    </p>
                  </div>
                  {quantumCredentials.length > 0 && (
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {quantumCredentials.length} verified
                    </span>
                  )}
                </div>

                {quantumCredentials.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                    Quantum and cryptography credentials will be coming soon.
                  </p>
                ) : (
                  <div className="relative py-2">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 left-4 sm:left-5 w-[2.5px] -translate-x-1/2 rounded-full bg-gradient-to-b from-cyan-500/90 via-sky-400 to-violet-500/90 shadow-[0_0_14px_rgba(34,211,238,0.6)]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1 left-4 sm:left-5 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-cyan-400 ring-4 ring-cyan-500/25 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-1 left-4 sm:left-5 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-violet-400 ring-4 ring-violet-500/25 shadow-[0_0_12px_rgba(139,92,246,0.8)]"
                    />

                    <ul className="space-y-4">
                      {quantumCredentials.map((cred, idx) => (
                        <MagneticCredentialRow
                          key={cred.id}
                          cred={cred}
                          idx={idx}
                          prefersReduced={prefersReduced}
                        />
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter technical expertise by category"
          className="flex flex-wrap items-center gap-1.5 pb-6 border-b border-slate-200 dark:border-slate-800"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950'
                    : 'bg-[#d6d6d6] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-800 hover:bg-[#c7c7c7] hover:border-cyan-600/60'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Single-column serial stack of Technical Expertise cards */}
        <div className="flex flex-col gap-6">
          {grouped.map(([category, items], idx) => {
            const Icon = categoryIcon(category);
            return (
              <DirectionalReveal
                key={category}
                direction={idx % 2 === 0 ? 'left' : 'right'}
                delay={Math.min(idx * 0.04, 0.16)}
              >
                <SpotlightCard className="surface-card rounded-2xl p-6 sm:p-7">
                  <div className="relative z-20 flex items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-cyan-500/12 dark:bg-cyan-400/15 border border-cyan-500/20 flex items-center justify-center text-cyan-700 dark:text-cyan-300 shrink-0">
                        <Icon className="w-4 h-4" strokeWidth={1.8} />
                      </span>
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 truncate">
                        {category}
                      </h3>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {items.length} {items.length === 1 ? 'skill' : 'skills'}
                    </span>
                  </div>

                  <div className="relative z-20 divide-y divide-slate-200/60 dark:divide-slate-800/70">
                    {items.map((skill) => {
                      const label = sourceLabel(skill.source);
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => setActiveSkill(skill)}
                          className="w-full text-left py-3.5 group/skill cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-sm"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover/skill:text-cyan-700 dark:group-hover/skill:text-cyan-300 transition-colors leading-snug">
                              {skill.name}
                            </span>
                            {label && (
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[10px] font-semibold tracking-wide shrink-0 ${sourceBadgeStyle(
                                  skill.source
                                )}`}
                              >
                                <BadgeCheck className="w-3 h-3 shrink-0" />
                                <span>{label}</span>
                              </span>
                            )}
                          </div>
                          {skill.description && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                              {skill.description}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </SpotlightCard>
              </DirectionalReveal>
            );
          })}
        </div>

        {/* 6 Official Animated Verification Seal Buttons */}
        <div ref={verifyRef} className="space-y-5 pt-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-cyan-700 dark:text-cyan-400">
              <BadgeCheck className="w-4 h-4" />
              <span>Independent Credential &amp; Skill Verification</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Inspect and verify every public badge, skill inventory, research record, and manual credential vault directly.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {verificationButtons.map((btn, idx) => {
              const Icon = btn.icon;
              const inner = (
                <>
                  {/* Top glowing verification accent strip */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${btn.accentGradient} opacity-85 group-hover/ver:opacity-100 transition-opacity`}
                  />
                  {/* Animated sweeping light sheen */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 dark:via-cyan-300/15 to-transparent group-hover/ver:translate-x-[320%] transition-transform duration-700 ease-out"
                  />

                  <div className="relative flex items-start justify-between gap-3">
                    <span
                      className={`w-12 h-12 rounded-2xl border ${btn.iconBgCls} flex items-center justify-center shrink-0 shadow-sm group-hover/ver:scale-110 group-hover/ver:rotate-3 transition-transform duration-300`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={1.9} />
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-400/50 dark:border-slate-700/80 bg-[#d6d6d6]/95 dark:bg-[#0c1629]/90 text-[10px] font-semibold uppercase tracking-wide text-slate-800 dark:text-slate-200">
                      <span className={`w-1.5 h-1.5 rounded-full ${btn.dotCls} animate-pulse`} />
                      <span>{btn.badgeText}</span>
                    </span>
                  </div>

                  <div className="relative space-y-1">
                    <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                      {btn.label}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {btn.sublabel}
                    </p>
                  </div>

                  <div
                    className={`relative flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800/80 text-xs font-semibold ${btn.ctaCls}`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <BadgeCheck className="w-4 h-4" />
                      <span>{btn.cta}</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 group-hover/ver:translate-x-1 transition-transform" />
                  </div>
                </>
              );

              const cardClasses = `group/ver relative overflow-hidden rounded-2xl border ${btn.borderCls} bg-gradient-to-br from-[#e3e3e3] via-[#dcdcdc] to-[#d0d0d0] dark:from-[#132038] dark:via-[#101c31] dark:to-[#0c1526] p-5 sm:p-6 shadow-md ${btn.glowCls} transition-all duration-300 flex flex-col justify-between gap-4 h-full`;

              return (
                <motion.div
                  key={btn.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 26, scale: 0.94 }}
                  animate={
                    prefersReduced || verifyInView
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: 26, scale: 0.94 }
                  }
                  transition={{
                    type: 'spring',
                    stiffness: 290,
                    damping: 22,
                    delay: verifyInView ? idx * 0.065 : 0,
                  }}
                  whileHover={prefersReduced ? undefined : { y: -5, scale: 1.02 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  className="h-full"
                >
                  <a
                    href={btn.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cardClasses}
                  >
                    {inner}
                  </a>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Dedicated Programming & Development Magnetic Wire Section */}
        {programmingSkills.length > 0 && (
          <SpotlightCard className="rounded-2xl border border-slate-400/55 dark:border-slate-500/30 bg-gradient-to-br from-[#e3e3e3] via-[#dcdcdc] to-[#d8d8d8] dark:from-[#0E1729] dark:via-[#111B30] dark:to-[#171636] p-6 sm:p-8 lg:p-10 shadow-lg">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-violet-500/10 dark:bg-violet-500/14 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-12 w-72 h-72 rounded-full bg-cyan-500/10 dark:bg-cyan-400/12 blur-3xl"
            />

            <div className="relative space-y-8">
              <div className="space-y-3 max-w-3xl">
                <div className="flex items-center gap-2.5 text-violet-700 dark:text-violet-400">
                  <Code2 className="w-5 h-5" strokeWidth={1.8} />
                  <span className="text-xs font-semibold tracking-wide uppercase">
                    Engineering Stack
                  </span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                  Programming &amp; Development
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Languages and web technologies spanning systems programming, automation scripting, databases, and web engineering — with CSS labeled as a stylesheet language and HTML explicitly noted as a markup language.
                </p>
              </div>

              {/* Left-side magnetic wire + every language flying in from the right */}
              <div className="rounded-2xl border border-slate-400/50 dark:border-slate-700/80 bg-[#cccccc]/80 dark:bg-[#091224]/75 p-5 sm:p-7 overflow-hidden">
                <div className="relative py-2">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 left-4 sm:left-5 w-[2.5px] -translate-x-1/2 rounded-full bg-gradient-to-b from-violet-500/90 via-sky-400 to-cyan-500/90 shadow-[0_0_14px_rgba(139,92,246,0.6)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1 left-4 sm:left-5 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-violet-400 ring-4 ring-violet-500/25 shadow-[0_0_12px_rgba(139,92,246,0.85)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1 left-4 sm:left-5 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-cyan-400 ring-4 ring-cyan-500/25 shadow-[0_0_12px_rgba(34,211,238,0.85)]"
                  />

                  <ul className="space-y-4">
                    {programmingSkills.map((skill, idx) => (
                      <MagneticProgrammingRow
                        key={skill.id}
                        skill={skill}
                        idx={idx}
                        onSelect={setActiveSkill}
                        prefersReduced={prefersReduced}
                      />
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </SpotlightCard>
        )}
      </ScrollStage>

      <Modal
        open={Boolean(activeSkill)}
        onClose={() => setActiveSkill(null)}
        title={activeSkill?.name ?? ''}
        subtitle={
          activeSkill
            ? [
                activeSkill.category,
                activeSkill.kindNote,
                sourceLabel(activeSkill.source)
                  ? `Verified via ${sourceLabel(activeSkill.source)}`
                  : undefined,
              ]
                .filter(Boolean)
                .join(' · ')
            : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {activeSkill && (
          <div className="space-y-5 text-sm">
            {activeSkill.description && (
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeSkill.description}
              </p>
            )}

            {(() => {
              const link = getSkillVerifyLink(activeSkill);
              if (!link) return null;
              return (
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/15 transition-colors"
                >
                  {link.label ? (
                    <FileBadge2 className="w-3.5 h-3.5" />
                  ) : (
                    <BadgeCheck className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {link.label ?? `Verify on ${sourceLabel(activeSkill.source) || 'Source Profile'}`}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              );
            })()}

            {relatedCredentials.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Related Credentials
                </h4>
                <ul className="space-y-1.5 text-xs">
                  {relatedCredentials.map((c) => (
                    <li key={c.id} className="text-slate-800 dark:text-slate-200">
                      <span className="font-medium">{c.title}</span>
                      <span className="text-slate-500">
                        {' · '}
                        {c.issuer}
                        {c.issueDate ? ` · ${c.issueDate}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedProjects.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Related Projects
                </h4>
                <ul className="space-y-1.5 text-xs">
                  {relatedProjects.map((p) => (
                    <li key={p.id} className="text-slate-800 dark:text-slate-200 font-medium">
                      {p.title}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}
