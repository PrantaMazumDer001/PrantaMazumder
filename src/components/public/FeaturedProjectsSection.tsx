import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ExternalLink,
  FlaskConical,
  FolderKanban,
  Github,
  Globe,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { VERIFIED_ASSETS } from '../../data/verifiedAssets';
import { DEFAULT_FILTERS, DEFAULT_SECTION_BIOS } from '../../data/verifiedBaseline';
import type {
  FilterOptionItem,
  FilterSettings,
  Project,
  ProjectSectionType,
  Publication,
  ResearchProject,
  SectionBiosSettings,
} from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { useComingSoon } from '../common/ComingSoonModal';
import { Modal } from '../common/Modal';
import { SafeImage } from '../common/SafeImage';
import {
  DirectionalReveal,
  ScrollAperture,
  ScrollHeadline,
  ScrollStage,
  SpotlightCard,
  cycleDirection,
} from '../common/ScrollStage';
import { AcademicProfileButtons } from './AcademicProfileButtons';

interface FeaturedProjectsSectionProps {
  projects: Project[];
  researchProjects?: ResearchProject[];
  publications: Publication[];
  researchGateUrl?: string;
  orcidUrl?: string;
  googleScholarUrl?: string;
  showResearchProjects?: boolean;
  filters?: FilterSettings;
  sectionBios?: SectionBiosSettings;
}

function matchesProjectCategoryFilter(
  item: { category?: string; title: string; summary?: string; technologies?: string[] },
  filterKey: string,
  options: FilterOptionItem[]
): boolean {
  if (filterKey === 'All') return true;
  const opt = options.find((o) => o.key === filterKey);
  if (!opt) return item.category === filterKey;
  if (item.category === opt.key || item.category === opt.label) return true;
  const labelLower = opt.label.toLowerCase();
  if ((item.technologies ?? []).some((t) => t.toLowerCase() === labelLower)) return true;
  return (opt.keywords ?? []).some(
    (kw) =>
      kw &&
      ((item.category ?? '').toLowerCase().includes(kw.toLowerCase()) ||
        item.title.toLowerCase().includes(kw.toLowerCase()) ||
        (item.technologies ?? []).some((t) => t.toLowerCase().includes(kw.toLowerCase())))
  );
}

interface UnifiedProjectView {
  id: string;
  title: string;
  subtitle?: string;
  category?: string;
  statusLabel?: string;
  projectYear?: string;
  summary?: string;
  caseStudy?: string;
  imageUrl?: string;
  galleryUrls?: string[];
  technologies?: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  documentationUrl?: string;
  relatedPublicationIds?: string[];
  researchQuestion?: string;
  problemStatement?: string;
  methodology?: string;
  concepts?: string[];
  isResearchBrief?: boolean;
}

const RESEARCH_STATUS_LABELS: Record<ResearchProject['projectStatus'], string> = {
  ongoing: 'Ongoing Research',
  completed: 'Completed Research',
  proposal: 'Research Proposal',
  archived: 'Archived',
};

const KNOWN_RESEARCH_PROJECT_IDS = new Set([
  'proj-agentguard',
  'proj-qr-statelock',
  'proj-docker-linter',
]);

export function isWebDevProject(p: Project): boolean {
  if (p.projectType === 'web_dev') return true;
  if (p.projectType === 'research' || p.projectType === 'other') return false;
  if (p.isWebDev) return true;
  if (!p.category) return false;
  const cat = p.category.toLowerCase();
  return (
    DEFAULT_FILTERS.webDevCategories.some((w) => w.key.toLowerCase() === cat || w.label.toLowerCase() === cat) ||
    cat.includes('web ') ||
    cat.includes('website') ||
    cat.includes('landing page') ||
    cat.includes('frontend') ||
    cat.includes('full-stack')
  );
}

export function isResearchProjectItem(p: Project): boolean {
  if (p.projectType === 'research') return true;
  if (p.projectType === 'web_dev' || p.projectType === 'other') return false;
  if (KNOWN_RESEARCH_PROJECT_IDS.has(p.id)) return true;

  const title = p.title.toLowerCase();
  const cat = (p.category ?? '').toLowerCase();
  const status = (p.projectStatus ?? '').toLowerCase();

  return (
    title.includes('agentguard') ||
    title.includes('secagentops') ||
    title.includes('qr-statelock') ||
    title.includes('dockerfile') ||
    status.includes('research') ||
    cat.includes('research') ||
    cat.includes('post-quantum') ||
    cat.includes('ai security') ||
    cat.includes('container security')
  );
}

export function classifyProjectSection(p: Project): ProjectSectionType {
  if (p.projectType === 'web_dev' || p.projectType === 'research' || p.projectType === 'other') {
    return p.projectType;
  }
  if (isWebDevProject(p)) return 'web_dev';
  if (isResearchProjectItem(p)) return 'research';
  return 'other';
}

function normalizeProjectKey(title: string): string {
  return title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function resolveProjectImage(p: Project): string | undefined {
  const safe = sanitizeUrl(p.thumbnailUrl);
  if (safe) return safe;
  if (p.id === 'proj-agentguard') return VERIFIED_ASSETS.projectAgentGuard;
  if (p.id === 'proj-qr-statelock') return VERIFIED_ASSETS.projectQrStateLock;
  if (p.id === 'proj-docker-linter') return VERIFIED_ASSETS.projectDockerLinter;
  return undefined;
}

function resolveResearchImage(rp: ResearchProject): string | undefined {
  const safe = sanitizeUrl(rp.diagramUrl);
  if (safe) return safe;
  if (rp.id === 'rp-qr-statelock') return VERIFIED_ASSETS.projectQrStateLock;
  return undefined;
}

function mergeList(a?: string[], b?: string[]): string[] | undefined {
  const merged = [...new Set([...(a ?? []), ...(b ?? [])].filter(Boolean))];
  return merged.length > 0 ? merged : undefined;
}

function toUnifiedFromProject(p: Project): UnifiedProjectView {
  return {
    id: p.id,
    title: p.title,
    category: p.category,
    statusLabel: p.projectStatus,
    projectYear: p.projectYear,
    summary: p.summary,
    caseStudy: p.caseStudy,
    imageUrl: resolveProjectImage(p),
    galleryUrls: p.galleryUrls,
    technologies: p.technologies,
    githubUrl: p.githubUrl,
    liveDemoUrl: p.liveDemoUrl,
    documentationUrl: p.documentationUrl,
    relatedPublicationIds: p.relatedPublicationIds,
    isResearchBrief: classifyProjectSection(p) === 'research',
  };
}

function toUnifiedFromResearch(rp: ResearchProject, matchingProject?: Project): UnifiedProjectView {
  const projImg = matchingProject ? resolveProjectImage(matchingProject) : undefined;
  const rpImg = resolveResearchImage(rp);
  return {
    id: matchingProject?.id ?? rp.id,
    title: matchingProject?.title ?? rp.title,
    subtitle: rp.subtitle,
    category: matchingProject?.category ?? rp.domain,
    statusLabel: RESEARCH_STATUS_LABELS[rp.projectStatus] ?? matchingProject?.projectStatus,
    projectYear: matchingProject?.projectYear,
    summary: matchingProject?.summary ?? rp.summary,
    caseStudy: matchingProject?.caseStudy,
    imageUrl: projImg ?? rpImg,
    galleryUrls: matchingProject?.galleryUrls,
    technologies: mergeList(matchingProject?.technologies, rp.technologies),
    githubUrl: matchingProject?.githubUrl,
    liveDemoUrl: matchingProject?.liveDemoUrl,
    documentationUrl: matchingProject?.documentationUrl ?? rp.documentationUrl,
    relatedPublicationIds: mergeList(
      matchingProject?.relatedPublicationIds,
      rp.relatedPublicationIds
    ),
    researchQuestion: rp.researchQuestion,
    problemStatement: rp.problemStatement,
    methodology: rp.methodology,
    concepts: rp.concepts,
    isResearchBrief: true,
  };
}

export function FeaturedProjectsSection({
  projects,
  researchProjects = [],
  publications,
  researchGateUrl,
  orcidUrl,
  googleScholarUrl,
  showResearchProjects = true,
  filters,
  sectionBios,
}: FeaturedProjectsSectionProps) {
  const { showComingSoon } = useComingSoon();
  const prefersReduced = useReducedMotion();
  const activeFilters = filters ?? DEFAULT_FILTERS;
  const bios = sectionBios ?? DEFAULT_SECTION_BIOS;

  const researchRef = useRef<HTMLDivElement>(null);
  const webDevRef = useRef<HTMLDivElement>(null);
  const otherRef = useRef<HTMLDivElement>(null);

  const [selected, setSelected] = useState<UnifiedProjectView | null>(null);

  // Subsection filters
  const [researchSearch, setResearchSearch] = useState('');
  const [researchCategory, setResearchCategory] = useState<string>('All');
  const [webSearch, setWebSearch] = useState('');
  const [webCategory, setWebCategory] = useState<string>('All');
  const [otherSearch, setOtherSearch] = useState('');
  const [otherCategory, setOtherCategory] = useState<string>('All');

  // Partition & merge without duplicates
  const { researchItems, webDevItems, otherItems } = useMemo(() => {
    const researchRawProjects: Project[] = [];
    const webRawProjects: Project[] = [];
    const otherRawProjects: Project[] = [];

    for (const p of projects) {
      const track = classifyProjectSection(p);
      if (track === 'web_dev') webRawProjects.push(p);
      else if (track === 'research') researchRawProjects.push(p);
      else otherRawProjects.push(p);
    }

    const projectByNormTitle = new Map<string, Project>();
    for (const p of researchRawProjects) {
      projectByNormTitle.set(normalizeProjectKey(p.title), p);
    }

    const consumedProjectIds = new Set<string>();
    const mergedResearch: UnifiedProjectView[] = [];

    for (const rp of researchProjects) {
      const match =
        projectByNormTitle.get(normalizeProjectKey(rp.title)) ??
        (rp.id === 'rp-qr-statelock'
          ? researchRawProjects.find((p) => p.id === 'proj-qr-statelock')
          : undefined);

      if (match) {
        consumedProjectIds.add(match.id);
      }
      mergedResearch.push(toUnifiedFromResearch(rp, match));
    }

    for (const p of researchRawProjects) {
      if (!consumedProjectIds.has(p.id)) {
        mergedResearch.push(toUnifiedFromProject(p));
      }
    }

    return {
      researchItems: showResearchProjects ? mergedResearch : [],
      webDevItems: webRawProjects.map(toUnifiedFromProject),
      otherItems: otherRawProjects.map(toUnifiedFromProject),
    };
  }, [projects, researchProjects, showResearchProjects]);

  const researchCategoryOptions = useMemo<FilterOptionItem[]>(
    () => [{ key: 'All', label: 'All' }, ...activeFilters.researchProjectCategories],
    [activeFilters.researchProjectCategories]
  );

  const webDevCategoryOptions = activeFilters.webDevCategories;

  const otherCategoryOptions = useMemo<FilterOptionItem[]>(
    () => [{ key: 'All', label: 'All' }, ...activeFilters.otherProjectCategories],
    [activeFilters.otherProjectCategories]
  );

  const filteredResearch = useMemo(() => {
    const q = researchSearch.trim().toLowerCase();
    return researchItems.filter((item) => {
      if (!matchesProjectCategoryFilter(item, researchCategory, activeFilters.researchProjectCategories)) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q) ||
        (item.summary ?? '').toLowerCase().includes(q) ||
        (item.category ?? '').toLowerCase().includes(q) ||
        (item.technologies ?? []).some((t) => t.toLowerCase().includes(q)) ||
        (item.concepts ?? []).some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [researchItems, researchSearch, researchCategory, activeFilters.researchProjectCategories]);

  const filteredWebDev = useMemo(() => {
    const q = webSearch.trim().toLowerCase();
    return webDevItems.filter((item) => {
      if (!matchesProjectCategoryFilter(item, webCategory, webDevCategoryOptions)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.summary ?? '').toLowerCase().includes(q) ||
        (item.category ?? '').toLowerCase().includes(q) ||
        (item.technologies ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [webDevItems, webSearch, webCategory, webDevCategoryOptions]);

  const filteredOther = useMemo(() => {
    const q = otherSearch.trim().toLowerCase();
    return otherItems.filter((item) => {
      if (!matchesProjectCategoryFilter(item, otherCategory, activeFilters.otherProjectCategories)) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.summary ?? '').toLowerCase().includes(q) ||
        (item.category ?? '').toLowerCase().includes(q) ||
        (item.technologies ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [otherItems, otherSearch, otherCategory, activeFilters.otherProjectCategories]);

  const scrollToRef = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const resetResearchFilters = () => {
    setResearchSearch('');
    setResearchCategory('All');
    scrollToRef(researchRef);
  };

  const resetWebFilters = () => {
    setWebSearch('');
    setWebCategory('All');
    scrollToRef(webDevRef);
  };

  const resetOtherFilters = () => {
    setOtherSearch('');
    setOtherCategory('All');
    scrollToRef(otherRef);
  };

  const renderProjectCard = (item: UnifiedProjectView, idx: number, accent: 'violet' | 'cyan' | 'emerald') => {
    const gh = sanitizeUrl(item.githubUrl);
    const demo = sanitizeUrl(item.liveDemoUrl);
    const docs = sanitizeUrl(item.documentationUrl);
    const borderHover =
      accent === 'violet'
        ? 'hover:border-violet-500/60'
        : accent === 'emerald'
          ? 'hover:border-emerald-500/60'
          : 'hover:border-cyan-500/60';

    return (
      <DirectionalReveal
        key={item.id}
        direction={cycleDirection(idx)}
        delay={Math.min((idx % 3) * 0.06, 0.18)}
        className="flex"
      >
        <SpotlightCard className={`surface-card rounded-2xl flex flex-col w-full ${borderHover} transition-colors`}>
          <button
            type="button"
            onClick={() => setSelected(item)}
            className="aspect-[4/3] w-full bg-[#0B1120] overflow-hidden block cursor-pointer border-b border-slate-200/80 dark:border-slate-800"
            aria-label={`View details for ${item.title}`}
          >
            <ScrollAperture className="w-full h-full">
              <SafeImage
                src={item.imageUrl}
                alt={item.title}
                fallbackLabel={item.title}
                className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500 ease-out"
              />
            </ScrollAperture>
          </button>

          <div className="relative z-20 p-6 flex-1 flex flex-col">
            {(item.category || item.projectYear || item.statusLabel) && (
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {[item.category, item.projectYear, item.statusLabel].filter(Boolean).join(' · ')}
              </p>
            )}

            <h4 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="text-left hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
              >
                {item.title}
              </button>
            </h4>

            {item.subtitle && (
              <p className="mt-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed">
                {item.subtitle}
              </p>
            )}

            {item.summary && (
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                {item.summary}
              </p>
            )}

            {item.technologies && item.technologies.length > 0 && (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                {item.technologies.join(' · ')}
              </p>
            )}

            <div className="mt-auto pt-5 flex flex-wrap items-center gap-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="inline-flex items-center gap-1 text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
              >
                <span>{item.isResearchBrief ? 'View Brief & Details' : 'View Details'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              {gh && (
                <a
                  href={gh}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Source Code</span>
                </a>
              )}

              {demo && (
                <a
                  href={demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Live Preview</span>
                </a>
              )}

              {!gh && !demo && docs && (
                <a
                  href={docs}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Documentation</span>
                </a>
              )}
            </div>
          </div>
        </SpotlightCard>
      </DirectionalReveal>
    );
  };

  return (
    <section
      id="projects"
      className="band-projects py-20 lg:py-28 border-t border-slate-400/25 dark:border-slate-700/45"
    >
      <ScrollStage className="max-w-7xl mx-auto px-6">
        {/* Main Section Header + Intro Bio + Track Selector */}
        <div className="mb-14 space-y-6">
          <ScrollHeadline>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Projects
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              {bios.projectsBio || DEFAULT_SECTION_BIOS.projectsBio}
            </p>
          </ScrollHeadline>

          <div className="flex flex-wrap items-center gap-2.5">
            {showResearchProjects && (
              <button
                type="button"
                onClick={() => scrollToRef(researchRef)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-violet-600/45 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-violet-600 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm transition-colors cursor-pointer"
              >
                <FlaskConical className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>1. Research Projects</span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {researchItems.length}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollToRef(webDevRef)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-cyan-600/45 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-cyan-600 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>{showResearchProjects ? '2.' : '1.'} Web Development Projects</span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {webDevItems.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollToRef(otherRef)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-600/45 bg-[#9d9d9d] dark:bg-[#17233a]/90 hover:bg-[#8f8f8f] hover:border-emerald-600 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 shadow-sm transition-colors cursor-pointer"
            >
              <FolderKanban className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{showResearchProjects ? '3.' : '2.'} Other Projects</span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {otherItems.length}
              </span>
            </button>
          </div>
        </div>

        {/* ================================================================ */}
        {/* SUBSECTION 1: RESEARCH PROJECTS                                  */}
        {/* ================================================================ */}
        {showResearchProjects && (
          <div id="research-projects" ref={researchRef} className="space-y-8 scroll-mt-24">
            <div className="flex justify-center">
              <motion.button
                type="button"
                onClick={resetResearchFilters}
                initial={prefersReduced ? false : { opacity: 0, y: 22, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.25 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                whileHover={prefersReduced ? undefined : { y: -4, scale: 1.03 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                aria-label="Focus Research Projects subsection and reset filters"
                className="group/rpbox relative overflow-hidden inline-flex items-center gap-3.5 px-7 py-3.5 rounded-2xl border border-violet-600/45 dark:border-violet-400/40 bg-gradient-to-br from-[#a3a3a3] via-[#9b9b9b] to-[#969696] dark:from-[#161e38] dark:via-[#121933] dark:to-[#181636] shadow-[0_12px_32px_-12px_rgba(139,92,246,0.36)] hover:shadow-[0_16px_40px_-10px_rgba(139,92,246,0.5)] hover:border-violet-600/80 dark:hover:border-violet-300/70 transition-all cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-500"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 dark:via-violet-300/20 to-transparent group-hover/rpbox:translate-x-[320%] transition-transform duration-700 ease-out"
                />
                <span className="relative w-10 h-10 rounded-xl bg-violet-500/15 dark:bg-violet-400/15 border border-violet-500/30 flex items-center justify-center text-violet-700 dark:text-violet-300 group-hover/rpbox:scale-110 group-hover/rpbox:rotate-3 transition-transform duration-300">
                  <FlaskConical className="w-5 h-5" strokeWidth={2} />
                </span>
                <span className="relative font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Research Projects
                </span>
                <span className="relative text-xs font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg bg-violet-600/10 dark:bg-violet-400/15 text-violet-800 dark:text-violet-200 border border-violet-500/25">
                  {researchItems.length}
                </span>
              </motion.button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-center leading-relaxed">
              {bios.researchProjectsBio || DEFAULT_SECTION_BIOS.researchProjectsBio}
            </p>

            <div className="flex flex-col items-center gap-2">
              <AcademicProfileButtons
                researchGateUrl={researchGateUrl}
                orcidUrl={orcidUrl}
                googleScholarUrl={googleScholarUrl}
                align="center"
              />
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              {researchCategoryOptions.length > 1 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {researchCategoryOptions.map((cat) => (
                    <button
                      key={`rcat-${cat.key}`}
                      type="button"
                      onClick={() => setResearchCategory(cat.key)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        researchCategory === cat.key
                          ? 'bg-violet-600 dark:bg-violet-400 text-white dark:text-slate-950'
                          : 'bg-[#949494] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-800 hover:bg-[#878787] hover:border-violet-600/60'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div />
              )}

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={researchSearch}
                  onChange={(e) => setResearchSearch(e.target.value)}
                  placeholder="Search research projects..."
                  aria-label="Search research projects"
                  className="surface-input pl-9 pr-3 py-1.5 text-sm rounded-lg"
                />
              </div>
            </div>

            {researchItems.length === 0 ? (
              <div className="surface-card rounded-2xl p-10 text-center space-y-2.5">
                <div className="w-11 h-11 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center mx-auto">
                  <FlaskConical className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Research Projects Coming Soon
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                  Ongoing and completed cybersecurity, AI safety, and cryptography research initiatives will be coming soon.
                </p>
              </div>
            ) : filteredResearch.length === 0 ? (
              <div className="surface-card rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No research projects match the current search or filter criteria.
                </p>
                <button
                  type="button"
                  onClick={resetResearchFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-violet-700 dark:text-cyan-300 hover:border-violet-500/60 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Research Filters</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredResearch.map((item, idx) => renderProjectCard(item, idx, 'violet'))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* SUBSECTION 2: WEB DEVELOPMENT PROJECTS                           */}
        {/* ================================================================ */}
        <div
          id="web-development"
          ref={webDevRef}
          className={`${showResearchProjects ? 'mt-16 pt-14 border-t border-slate-300/70 dark:border-slate-800/80' : ''} space-y-8 scroll-mt-24`}
        >
          <div className="flex justify-center">
            <motion.button
              type="button"
              onClick={resetWebFilters}
              initial={prefersReduced ? false : { opacity: 0, y: 22, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={prefersReduced ? undefined : { y: -4, scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              aria-label="Focus Web Development Projects subsection and reset filters"
              className="group/webbox relative overflow-hidden inline-flex items-center gap-3.5 px-7 py-3.5 rounded-2xl border border-cyan-600/45 dark:border-cyan-400/40 bg-gradient-to-br from-[#a3a3a3] via-[#9b9b9b] to-[#8f8f8f] dark:from-[#14223c] dark:via-[#101c33] dark:to-[#0c1629] shadow-[0_12px_32px_-12px_rgba(6,182,212,0.38)] hover:shadow-[0_16px_40px_-10px_rgba(6,182,212,0.52)] hover:border-cyan-600/80 dark:hover:border-cyan-300/70 transition-all cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-cyan-500 via-sky-400 to-indigo-500"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 dark:via-cyan-300/20 to-transparent group-hover/webbox:translate-x-[320%] transition-transform duration-700 ease-out"
              />
              <span className="relative w-10 h-10 rounded-xl bg-cyan-500/15 dark:bg-cyan-400/15 border border-cyan-500/30 flex items-center justify-center text-cyan-700 dark:text-cyan-300 group-hover/webbox:scale-110 group-hover/webbox:-rotate-3 transition-transform duration-300">
                <Globe className="w-5 h-5" strokeWidth={2} />
              </span>
              <span className="relative font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Web Development Projects
              </span>
              <span className="relative text-xs font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg bg-cyan-600/10 dark:bg-cyan-400/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/25">
                {webDevItems.length}
              </span>
              </motion.button>
            </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-center leading-relaxed">
            {bios.webDevProjectsBio || DEFAULT_SECTION_BIOS.webDevProjectsBio}
          </p>

          <div className="flex flex-col md:flex-row md:items-center justify-end gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={webSearch}
                  onChange={(e) => setWebSearch(e.target.value)}
                  placeholder="Search web projects..."
                  aria-label="Search web development projects"
                  className="surface-input pl-9 pr-3 py-1.5 text-sm rounded-lg"
                />
              </div>

              {webDevCategoryOptions.length > 0 && (
                <select
                  value={webCategory}
                  onChange={(e) => setWebCategory(e.target.value)}
                  aria-label="Filter web development projects by category"
                  className="surface-input px-3 py-1.5 text-sm rounded-lg"
                >
                  <option value="All">All Web Categories</option>
                  {webDevCategoryOptions.map((c) => (
                    <option key={`webcat-${c.key}`} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {webDevItems.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center space-y-2.5">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mx-auto">
                <Globe className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Web Development Projects Coming Soon
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                I&apos;m continuously exploring web technologies and developing digital experiences. Selected websites and web development projects will be coming soon.
              </p>
            </div>
          ) : filteredWebDev.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No web development projects match the current search or category filter.
              </p>
              <button
                type="button"
                onClick={resetWebFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-cyan-700 dark:text-cyan-300 hover:border-cyan-500/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Web Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredWebDev.map((item, idx) => renderProjectCard(item, idx, 'cyan'))}
            </div>
          )}
        </div>

        {/* ================================================================ */}
        {/* SUBSECTION 3: OTHER PROJECTS                                     */}
        {/* ================================================================ */}
        <div
          id="other-projects"
          ref={otherRef}
          className="mt-16 pt-14 border-t border-slate-300/70 dark:border-slate-800/80 space-y-8 scroll-mt-24"
        >
          <div className="flex justify-center">
            <motion.button
              type="button"
              onClick={resetOtherFilters}
              initial={prefersReduced ? false : { opacity: 0, y: 22, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={prefersReduced ? undefined : { y: -4, scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              aria-label="Focus Other Projects subsection and reset filters"
              className="group/otherbox relative overflow-hidden inline-flex items-center gap-3.5 px-7 py-3.5 rounded-2xl border border-emerald-600/45 dark:border-emerald-400/40 bg-gradient-to-br from-[#a3a3a3] via-[#9b9b9b] to-[#919191] dark:from-[#122238] dark:via-[#101c31] dark:to-[#0f2433] shadow-[0_12px_32px_-12px_rgba(16,185,129,0.32)] hover:shadow-[0_16px_40px_-10px_rgba(16,185,129,0.46)] hover:border-emerald-600/80 dark:hover:border-emerald-300/70 transition-all cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 dark:via-emerald-300/20 to-transparent group-hover/otherbox:translate-x-[320%] transition-transform duration-700 ease-out"
              />
              <span className="relative w-10 h-10 rounded-xl bg-emerald-500/15 dark:bg-emerald-400/15 border border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 group-hover/otherbox:scale-110 group-hover/otherbox:rotate-3 transition-transform duration-300">
                <FolderKanban className="w-5 h-5" strokeWidth={2} />
              </span>
              <span className="relative font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Other Projects
              </span>
              <span className="relative text-xs font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg bg-emerald-600/10 dark:bg-emerald-400/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/25">
                {otherItems.length}
              </span>
            </motion.button>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-center leading-relaxed">
            {bios.otherProjectsBio || DEFAULT_SECTION_BIOS.otherProjectsBio}
          </p>

          {otherItems.length > 0 && (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              {otherCategoryOptions.length > 1 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {otherCategoryOptions.map((cat) => (
                    <button
                      key={`ocat-${cat.key}`}
                      type="button"
                      onClick={() => setOtherCategory(cat.key)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        otherCategory === cat.key
                          ? 'bg-emerald-600 dark:bg-emerald-400 text-white dark:text-slate-950'
                          : 'bg-[#949494] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-800 hover:bg-[#878787] hover:border-emerald-600/60'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div />
              )}

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={otherSearch}
                  onChange={(e) => setOtherSearch(e.target.value)}
                  placeholder="Search other projects..."
                  aria-label="Search other projects"
                  className="surface-input pl-9 pr-3 py-1.5 text-sm rounded-lg"
                />
              </div>
            </div>
          )}

          {otherItems.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center space-y-2.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <FolderKanban className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Other Projects Coming Soon
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                Additional software utilities, automation scripts, and non-research engineering builds will be coming soon.
              </p>
            </div>
          ) : filteredOther.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No projects in this track match the current search or category filter.
              </p>
              <button
                type="button"
                onClick={resetOtherFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:border-emerald-500/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredOther.map((item, idx) => renderProjectCard(item, idx, 'emerald'))}
            </div>
          )}
        </div>
      </ScrollStage>

      {/* Unified Project & Research Brief Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ''}
        subtitle={
          selected
            ? [selected.category, selected.projectYear, selected.statusLabel].filter(Boolean).join(' · ')
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5 text-sm">
            {selected.imageUrl && (
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                <SafeImage
                  src={selected.imageUrl}
                  alt={selected.title}
                  fallbackLabel={selected.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {selected.subtitle && (
              <p className="font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                {selected.subtitle}
              </p>
            )}

            {selected.summary && (
              <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                {selected.summary}
              </p>
            )}

            {selected.researchQuestion && (
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Research Question
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selected.researchQuestion}
                </p>
              </div>
            )}

            {selected.problemStatement && (
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Problem Statement
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selected.problemStatement}
                </p>
              </div>
            )}

            {selected.methodology && (
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Methodology
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selected.methodology}
                </p>
              </div>
            )}

            {selected.caseStudy && (
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Overview &amp; Case Study
                </h4>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {selected.caseStudy}
                </p>
              </div>
            )}

            {selected.concepts && selected.concepts.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-slate-100">Research Concepts:</strong>{' '}
                {selected.concepts.join(' · ')}
              </p>
            )}

            {selected.technologies && selected.technologies.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-slate-100">Stack &amp; Focus:</strong>{' '}
                {selected.technologies.join(' · ')}
              </p>
            )}

            {selected.relatedPublicationIds && selected.relatedPublicationIds.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-slate-100">Related Publications:</strong>{' '}
                {selected.relatedPublicationIds
                  .map((id) => publications.find((p) => p.id === id)?.title ?? id)
                  .join(' · ')}
              </p>
            )}

            {selected.galleryUrls && selected.galleryUrls.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {selected.galleryUrls.map((g, i) => (
                  <div
                    key={`${g}-${i}`}
                    className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800"
                  >
                    <SafeImage
                      src={sanitizeUrl(g)}
                      alt={`${selected.title} gallery ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              {sanitizeUrl(selected.githubUrl) ? (
                <a
                  href={sanitizeUrl(selected.githubUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>View on GitHub</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    showComingSoon(
                      'Source Code Coming Soon',
                      'The repository link for this project has not been added yet. It will be published soon.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60 cursor-pointer"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>View on GitHub</span>
                </button>
              )}

              {sanitizeUrl(selected.liveDemoUrl) ? (
                <a
                  href={sanitizeUrl(selected.liveDemoUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Live Demo</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    showComingSoon(
                      'Live Demo Coming Soon',
                      'A live preview for this project is not available yet. It will be added soon.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Live Demo</span>
                </button>
              )}

              {sanitizeUrl(selected.documentationUrl) && (
                <a
                  href={sanitizeUrl(selected.documentationUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Documentation</span>
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
