import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  Cpu,
  ExternalLink,
  FlaskConical,
  Github,
  Globe,
  GraduationCap,
  Search,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEFAULT_FILTERS, DEFAULT_SECTION_BIOS } from '../../data/verifiedBaseline';
import type {
  Credential,
  FilterSettings,
  PresentWork,
  PresentWorkCategory,
  Project,
  Publication,
  SectionBiosSettings,
} from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { Modal } from '../common/Modal';
import { SafeImage } from '../common/SafeImage';
import { DirectionalReveal, ScrollAperture, ScrollHeadline, ScrollStage, SpotlightCard, cycleDirection } from '../common/ScrollStage';

interface PresentWorksSectionProps {
  presentWorks: PresentWork[];
  projects: Project[];
  publications: Publication[];
  credentials: Credential[];
  filters?: FilterSettings;
  sectionBios?: SectionBiosSettings;
}

function categoryIcon(cat: PresentWorkCategory) {
  switch (cat) {
    case 'Ongoing Research':
      return FlaskConical;
    case 'Research & Development':
      return Cpu;
    case 'Technical Projects':
      return Wrench;
    case 'Web Development & Digital Creations':
      return Globe;
    case 'Professional Development':
      return GraduationCap;
    case 'Upcoming Publications':
      return BookOpen;
    default:
      return Code2;
  }
}

function workStatusClass(status: string): string {
  if (status === 'Completed') return 'text-emerald-700 dark:text-emerald-400';
  if (status === 'On Hold') return 'text-amber-700 dark:text-amber-400';
  if (status === 'Upcoming' || status === 'Planning') return 'text-violet-700 dark:text-violet-300';
  return 'text-cyan-700 dark:text-cyan-400';
}

export function PresentWorksSection({
  presentWorks,
  projects,
  publications,
  credentials,
  filters,
  sectionBios,
}: PresentWorksSectionProps) {
  const prefersReduced = useReducedMotion();
  const bios = sectionBios ?? DEFAULT_SECTION_BIOS;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [activeWork, setActiveWork] = useState<PresentWork | null>(null);

  const categoryOptions = useMemo(
    () => (filters?.presentWorkCategories ?? DEFAULT_FILTERS.presentWorkCategories),
    [filters]
  );

  const filteredWorks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const activeOpt =
      selectedCategory !== 'All'
        ? categoryOptions.find((opt) => opt.key === selectedCategory)
        : undefined;

    return presentWorks.filter((w) => {
      if (selectedCategory !== 'All') {
        if (!activeOpt) {
          if (w.category !== selectedCategory) return false;
        } else {
          const matchesPrimary =
            w.category === activeOpt.key ||
            w.category === activeOpt.label ||
            (w.researchDomains ?? []).some(
              (d) => d.toLowerCase() === activeOpt.label.toLowerCase()
            ) ||
            (activeOpt.keywords ?? []).some(
              (kw) =>
                w.title.toLowerCase().includes(kw.toLowerCase()) ||
                w.description.toLowerCase().includes(kw.toLowerCase())
            );
          if (!matchesPrimary) return false;
        }
      }
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        (w.subtitle ?? '').toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        w.workStatus.toLowerCase().includes(q) ||
        (w.technologies ?? []).some((t) => t.toLowerCase().includes(q)) ||
        (w.researchDomains ?? []).some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [presentWorks, selectedCategory, categoryOptions, search]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const relatedCreds = useMemo(() => {
    if (!activeWork?.relatedCredentialIds?.length) return [];
    return credentials.filter((c) => activeWork.relatedCredentialIds?.includes(c.id));
  }, [activeWork, credentials]);

  const relatedProjs = useMemo(() => {
    if (!activeWork?.relatedProjectIds?.length) return [];
    return projects.filter((p) => activeWork.relatedProjectIds?.includes(p.id));
  }, [activeWork, projects]);

  const relatedPubs = useMemo(() => {
    if (!activeWork?.relatedPublicationIds?.length) return [];
    return publications.filter((p) => activeWork.relatedPublicationIds?.includes(p.id));
  }, [activeWork, publications]);

  return (
    <section
      id="present-works"
      className="band-present py-20 lg:py-28 border-t border-slate-400/25 dark:border-slate-700/45"
    >
      <ScrollStage className="max-w-7xl mx-auto px-6 space-y-12">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <ScrollHeadline>
            <p className="text-xs font-medium tracking-wide text-cyan-700 dark:text-cyan-400">
              {bios.exploringEyebrow || DEFAULT_SECTION_BIOS.exploringEyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
              Currently Exploring &amp; Building
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {bios.exploringBio || DEFAULT_SECTION_BIOS.exploringBio}
            </p>
          </ScrollHeadline>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search research, tools, topics..."
              aria-label="Search present works"
              className="surface-input w-full pl-9 pr-3 py-2 text-sm rounded-lg"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter present works by category"
          className="flex flex-wrap items-center gap-1.5 pb-6 border-b border-slate-200 dark:border-slate-800"
        >
          {[{ key: 'All', label: 'All' }, ...categoryOptions].map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.key)}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-white dark:text-slate-950'
                    : 'bg-[#949494] dark:bg-[#18253d] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-700 hover:bg-[#878787] hover:border-cyan-600/60'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="presentWorkTabBg"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-cyan-600 dark:bg-cyan-400 -z-0 shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Present Works Grid */}
        {filteredWorks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredWorks.map((work, idx) => {
              const Icon = categoryIcon(work.category);
              const img = sanitizeUrl(work.thumbnailUrl ?? work.coverImageUrl);
              const gh = sanitizeUrl(work.githubUrl);
              const demo = sanitizeUrl(work.demoUrl);
              const isUpcomingPub = work.category === 'Upcoming Publications';

              return (
                <DirectionalReveal
                  key={work.id}
                  direction={cycleDirection(idx)}
                  delay={Math.min((idx % 3) * 0.06, 0.18)}
                  className="flex"
                >
                  <SpotlightCard className="surface-card rounded-2xl flex flex-col w-full hover:border-cyan-500/60 transition-colors">
                    {img && (
                      <button
                        type="button"
                        onClick={() => setActiveWork(work)}
                        className="aspect-[16/9] w-full bg-[#0B1120] overflow-hidden block cursor-pointer border-b border-slate-200/80 dark:border-slate-800"
                        aria-label={`View details for ${work.title}`}
                      >
                        <ScrollAperture className="w-full h-full">
                          <SafeImage
                            src={img}
                            alt={work.title}
                            fallbackLabel={work.category}
                            className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500 ease-out"
                          />
                        </ScrollAperture>
                      </button>
                    )}

                    <div className="relative z-20 p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 truncate">
                        <Icon className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" strokeWidth={1.75} />
                        <span className="truncate">{work.category}</span>
                      </span>
                      <span className={`font-medium shrink-0 ${workStatusClass(work.workStatus)}`}>
                        {work.workStatus}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                      <button
                        type="button"
                        onClick={() => setActiveWork(work)}
                        className="text-left hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
                      >
                        {work.title}
                      </button>
                    </h3>

                    {work.subtitle && (
                      <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {work.subtitle}
                      </p>
                    )}

                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                      {work.description}
                    </p>

                    {typeof work.progressPercentage === 'number' && (
                      <div className="mt-4 space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                          <span>Progress</span>
                          <span>{Math.min(100, Math.max(0, work.progressPercentage))}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#8d8d8d] dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-cyan-600 dark:bg-cyan-400 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, work.progressPercentage))}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {work.technologies && work.technologies.length > 0 && (
                      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                        {work.technologies.slice(0, 5).join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto pt-5 flex flex-wrap items-center gap-4 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setActiveWork(work)}
                        className="inline-flex items-center gap-1 text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
                      >
                        <span>View Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      {isUpcomingPub && (
                        <button
                          type="button"
                          onClick={() => scrollToSection('publications')}
                          className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 cursor-pointer"
                        >
                          <span>Publications Section</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}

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
                    </div>
                  </div>
                  </SpotlightCard>
                </DirectionalReveal>
              );
            })}
          </div>
        )}

        {filteredWorks.length === 0 && (
          <div className="surface-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {presentWorks.length === 0
                ? 'New research explorations and ongoing projects will be coming soon.'
                : selectedCategory === 'Web Development & Digital Creations'
                  ? 'Web development projects are organized under Web Development Projects in the Projects section.'
                  : 'No present works match your current search or category filter.'}
            </p>
            {selectedCategory === 'Web Development & Digital Creations' && (
              <button
                type="button"
                onClick={() => scrollToSection('web-development')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950 text-xs font-medium cursor-pointer"
              >
                <span>Go to Web Development Projects</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </ScrollStage>

        {/* Present Work Detail Modal */}
        <Modal
          open={Boolean(activeWork)}
          onClose={() => setActiveWork(null)}
          title={activeWork?.title ?? ''}
          subtitle={
            activeWork
              ? [activeWork.category, activeWork.workStatus, activeWork.subtitle]
                  .filter(Boolean)
                  .join(' · ')
              : undefined
          }
          maxWidthClass="max-w-3xl"
        >
          {activeWork && (
            <div className="space-y-5 text-sm">
              {sanitizeUrl(activeWork.coverImageUrl ?? activeWork.thumbnailUrl) && (
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                  <SafeImage
                    src={sanitizeUrl(activeWork.coverImageUrl ?? activeWork.thumbnailUrl)}
                    alt={activeWork.title}
                    fallbackLabel={activeWork.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeWork.description}
              </p>

              {(activeWork.startDate ||
                activeWork.lastUpdated ||
                activeWork.expectedCompletionDate ||
                activeWork.currentMilestone) && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs py-4 border-y border-slate-200 dark:border-slate-800">
                  <div>
                    <dt className="text-slate-500">Current Status</dt>
                    <dd className={`font-medium mt-0.5 ${workStatusClass(activeWork.workStatus)}`}>
                      {activeWork.workStatus}
                    </dd>
                  </div>
                  {activeWork.currentMilestone && (
                    <div>
                      <dt className="text-slate-500">Current Milestone</dt>
                      <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{activeWork.currentMilestone}</dd>
                    </div>
                  )}
                  {activeWork.startDate && (
                    <div>
                      <dt className="text-slate-500">Started</dt>
                      <dd className="text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">{activeWork.startDate}</dd>
                    </div>
                  )}
                  {activeWork.expectedCompletionDate && (
                    <div>
                      <dt className="text-slate-500">Expected Completion</dt>
                      <dd className="text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">{activeWork.expectedCompletionDate}</dd>
                    </div>
                  )}
                  {activeWork.lastUpdated && (
                    <div>
                      <dt className="text-slate-500">Last Updated</dt>
                      <dd className="text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">{activeWork.lastUpdated}</dd>
                    </div>
                  )}
                </dl>
              )}

              {activeWork.progressDescription && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Progress Summary
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeWork.progressDescription}
                  </p>
                </div>
              )}

              {activeWork.objectives && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Research Objectives
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeWork.objectives}
                  </p>
                </div>
              )}

              {activeWork.methodology && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Methodology &amp; Approach
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeWork.methodology}
                  </p>
                </div>
              )}

              {activeWork.mathematicalFormulation && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Mathematical Formulation &amp; Notes
                  </h4>
                  <pre className="p-3 rounded-lg bg-[#949494] dark:bg-[#0B1120] border border-slate-700/35 dark:border-slate-800 text-xs font-mono whitespace-pre-wrap overflow-x-auto text-slate-900 dark:text-slate-200">
                    {activeWork.mathematicalFormulation}
                  </pre>
                </div>
              )}

              {activeWork.datasetInfo && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Dataset Information
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeWork.datasetInfo}
                  </p>
                </div>
              )}

              {activeWork.evaluationNotes && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Evaluation &amp; Results
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {activeWork.evaluationNotes}
                  </p>
                </div>
              )}

              {activeWork.researchDomains && activeWork.researchDomains.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Focus Areas &amp; Learning Domains
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-6">
                    {activeWork.researchDomains.join(' · ')}
                  </p>
                </div>
              )}

              {activeWork.technologies && activeWork.technologies.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Technologies
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-6">
                    {activeWork.technologies.join(' · ')}
                  </p>
                </div>
              )}

              {activeWork.diagramUrl &&
                sanitizeUrl(activeWork.diagramUrl) &&
                activeWork.diagramUrl !== activeWork.coverImageUrl && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Architecture Diagram
                    </h4>
                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B1120]">
                      <SafeImage
                        src={sanitizeUrl(activeWork.diagramUrl)}
                        alt={`${activeWork.title} architecture diagram`}
                        className="w-full h-auto object-contain"
                      />
                    </div>
                  </div>
                )}

              {activeWork.screenshotUrls && activeWork.screenshotUrls.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Screenshots &amp; Media
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeWork.screenshotUrls.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="aspect-[16/10] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B1120]">
                        <SafeImage src={sanitizeUrl(url)} alt={`${activeWork.title} screenshot ${idx + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {relatedCreds.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Connected Credentials (from Credentials &amp; Certifications)
                  </h4>
                  <ul className="space-y-1 text-xs">
                    {relatedCreds.map((c) => (
                      <li key={c.id} className="text-slate-800 dark:text-slate-200">
                        <span className="font-medium">{c.title}</span>
                        <span className="text-slate-500">
                          {' · '}{c.issuer}{c.issueDate ? ` · ${c.issueDate}` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {relatedProjs.length > 0 && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-slate-100">Related Projects:</strong>{' '}
                  {relatedProjs.map((p) => p.title).join(' · ')}
                </p>
              )}

              {relatedPubs.length > 0 && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-slate-100">Related Publications:</strong>{' '}
                  {relatedPubs.map((p) => p.title).join(' · ')}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                {activeWork.category === 'Upcoming Publications' && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveWork(null);
                      scrollToSection('publications');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950 cursor-pointer"
                  >
                    <span>Go to Research &amp; Publications</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {sanitizeUrl(activeWork.githubUrl) && (
                  <a
                    href={sanitizeUrl(activeWork.githubUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>Source Code</span>
                  </a>
                )}
                {sanitizeUrl(activeWork.demoUrl) && (
                  <a
                    href={sanitizeUrl(activeWork.demoUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Live Preview</span>
                  </a>
                )}
                {sanitizeUrl(activeWork.documentationUrl) && (
                  <a
                    href={sanitizeUrl(activeWork.documentationUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Documentation</span>
                  </a>
                )}
                {sanitizeUrl(activeWork.paperUrl) && (
                  <a
                    href={sanitizeUrl(activeWork.paperUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Research Paper</span>
                  </a>
                )}
                {sanitizeUrl(activeWork.videoUrl) && (
                  <a
                    href={sanitizeUrl(activeWork.videoUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Demo Video</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </Modal>
    </section>
  );
}
