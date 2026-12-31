import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookMarked,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  Quote,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEFAULT_FILTERS, DEFAULT_SECTION_BIOS } from '../../data/verifiedBaseline';
import type {
  FilterOptionItem,
  FilterSettings,
  Project,
  Publication,
  PublicationType,
  SectionBiosSettings,
} from '../../types/portfolio';
import { downloadBibtexFile, generateCitations } from '../../utils/citations';
import { formatDoiUrl, sanitizeUrl } from '../../utils/safeUrl';
import { useComingSoon } from '../common/ComingSoonModal';
import { Modal } from '../common/Modal';
import { SafeImage } from '../common/SafeImage';
import { DirectionalReveal, ScrollAperture, ScrollHeadline, ScrollStage, SpotlightCard, cycleDirection } from '../common/ScrollStage';
import { AcademicProfileButtons } from './AcademicProfileButtons';

const TYPE_LABELS: Record<PublicationType, string> = {
  conference: 'Conference Paper',
  journal: 'Journal Paper',
  workshop: 'Workshop Paper',
  book_chapter: 'Book Chapter',
  preprint: 'Preprint',
  technical_report: 'Technical Report',
};

function matchesPublicationTab(pub: Publication, tab: FilterOptionItem): boolean {
  if (pub.publicationType === tab.key) return true;
  const target = tab.label.toLowerCase();
  if ((pub.researchDomain ?? '').toLowerCase() === target) return true;
  if ((pub.keywords ?? []).some((k) => k.toLowerCase() === target)) return true;
  return (tab.keywords ?? []).some(
    (kw) =>
      pub.title.toLowerCase().includes(kw.toLowerCase()) ||
      (pub.researchDomain ?? '').toLowerCase().includes(kw.toLowerCase()) ||
      (pub.keywords ?? []).some((k) => k.toLowerCase().includes(kw.toLowerCase()))
  );
}

interface PublicationsSectionProps {
  publications: Publication[];
  projects: Project[];
  filters?: FilterSettings;
  sectionBios?: SectionBiosSettings;
  researchGateUrl?: string;
  orcidUrl?: string;
  googleScholarUrl?: string;
}

export function PublicationsSection({
  publications,
  projects,
  filters,
  sectionBios,
  researchGateUrl,
  orcidUrl,
  googleScholarUrl,
}: PublicationsSectionProps) {
  const bios = sectionBios ?? DEFAULT_SECTION_BIOS;
  const { showComingSoon } = useComingSoon();
  const [activeType, setActiveType] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [domainFilter, setDomainFilter] = useState('all');
  const [publisherFilter, setPublisherFilter] = useState('all');
  const [detailPub, setDetailPub] = useState<Publication | null>(null);
  const [citeTab, setCiteTab] = useState<'apa' | 'ieee' | 'bibtex'>('apa');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [pdfFullscreen, setPdfFullscreen] = useState(false);

  const activeFilters = filters ?? DEFAULT_FILTERS;
  const typeTabs = useMemo<FilterOptionItem[]>(
    () => [{ key: 'all', label: 'All Publications' }, ...activeFilters.publicationTypes],
    [activeFilters]
  );

  const years = useMemo(
    () =>
      [...new Set(publications.map((p) => p.publicationYear).filter(Boolean) as number[])].sort(
        (a, b) => b - a
      ),
    [publications]
  );

  const domains = useMemo(
    () => [...new Set(publications.map((p) => p.researchDomain).filter(Boolean) as string[])].sort(),
    [publications]
  );

  const publishers = useMemo(
    () => [...new Set(publications.map((p) => p.publisher).filter(Boolean) as string[])].sort(),
    [publications]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const selectedTab =
      activeType !== 'all' ? typeTabs.find((t) => t.key === activeType) : undefined;
    return publications.filter((pub) => {
      if (activeType !== 'all') {
        if (selectedTab && !matchesPublicationTab(pub, selectedTab)) return false;
        if (!selectedTab && pub.publicationType !== activeType) return false;
      }
      if (yearFilter !== 'all' && String(pub.publicationYear ?? '') !== yearFilter) return false;
      if (domainFilter !== 'all' && pub.researchDomain !== domainFilter) return false;
      if (publisherFilter !== 'all' && pub.publisher !== publisherFilter) return false;
      if (!q) return true;
      return (
        pub.title.toLowerCase().includes(q) ||
        (pub.authors ?? []).some((a) => a.toLowerCase().includes(q)) ||
        (pub.keywords ?? []).some((k) => k.toLowerCase().includes(q)) ||
        (pub.doi ?? '').toLowerCase().includes(q) ||
        (pub.venueName ?? '').toLowerCase().includes(q)
      );
    });
  }, [publications, activeType, typeTabs, search, yearFilter, domainFilter, publisherFilter]);

  const citations = useMemo(() => (detailPub ? generateCitations(detailPub) : null), [detailPub]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const openPublication = (pub: Publication, focusCite = false) => {
    setDetailPub(pub);
    setPdfFullscreen(false);
    setCiteTab(focusCite ? 'bibtex' : 'apa');
  };

  return (
    <section id="research" className="band-research py-20 lg:py-28 border-t border-slate-400/25 dark:border-slate-700/45">
      <ScrollStage className="max-w-7xl mx-auto px-6">
        <ScrollHeadline className="mb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Research &amp; Publications
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            {bios.researchBio || DEFAULT_SECTION_BIOS.researchBio}
          </p>
        </ScrollHeadline>

        <div className="mb-8">
          <AcademicProfileButtons
            researchGateUrl={researchGateUrl}
            orcidUrl={orcidUrl}
            googleScholarUrl={googleScholarUrl}
            align="start"
          />
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter publications by type"
          className="flex flex-wrap items-center gap-1.5 pb-6 border-b border-slate-200 dark:border-slate-800"
        >
          {typeTabs.map((tab) => {
            const isActive = activeType === tab.key;
            const count =
              tab.key === 'all'
                ? publications.length
                : publications.filter((p) => matchesPublicationTab(p, tab)).length;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveType(tab.key)}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-white dark:text-slate-950'
                    : 'bg-[#d6d6d6] dark:bg-[#18253d] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-700 hover:bg-[#c7c7c7] hover:border-cyan-600/60'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="pubTypeTabBg"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-cyan-600 dark:bg-cyan-400 shadow-sm"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                {publications.length > 0 && (
                  <span className="relative z-10 ml-1.5 font-mono tabular-nums opacity-75">{count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Additional Search & Filters when publications exist */}
        {publications.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-5">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, author, keyword, or DOI..."
                aria-label="Search publications"
                className="surface-input w-full pl-9 pr-3 py-2 text-sm rounded-lg"
              />
            </div>

            {activeFilters.publicationShowYearFilter && (
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter by publication year"
                className="surface-input md:col-span-2 px-3 py-2 text-sm rounded-lg"
              >
                <option value="all">All Years</option>
                {years.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            )}

            {activeFilters.publicationShowDomainFilter && (
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                aria-label="Filter by research domain"
                className="surface-input md:col-span-3 px-3 py-2 text-sm rounded-lg"
              >
                <option value="all">All Research Domains</option>
                {domains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            )}

            {activeFilters.publicationShowPublisherFilter && (
              <select
                value={publisherFilter}
                onChange={(e) => setPublisherFilter(e.target.value)}
                aria-label="Filter by publisher"
                className="surface-input md:col-span-2 px-3 py-2 text-sm rounded-lg"
              >
                <option value="all">All Publishers</option>
                {publishers.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* Initial polished empty state — disappears automatically once papers are published */}
        {publications.length === 0 ? (
          <div className="mt-8 surface-card rounded-2xl px-6 py-16 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#d6d6d6] dark:bg-slate-800/80 text-cyan-700 dark:text-cyan-400 flex items-center justify-center mx-auto mb-5">
              <BookMarked className="w-7 h-7" strokeWidth={1.5} />
            </div>
            <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
              Research Publications Coming Soon
            </h3>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
              I&apos;m working on developing and contributing to academic research in cybersecurity, DevSecOps, and emerging security technologies. My conference and journal publications will be featured here as they become available.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8 surface-card rounded-2xl p-10 text-center text-sm text-slate-600 dark:text-slate-400">
            No published items match the selected category or search filter.
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {filtered.map((pub, idx) => {
              const doiUrl = formatDoiUrl(pub.doi);
              const publisherUrl = sanitizeUrl(pub.publicationUrl);
              const canDownloadPdf = Boolean(pub.allowPublicPdfDownload && sanitizeUrl(pub.pdfUrl));
              const pdfUrl = canDownloadPdf ? sanitizeUrl(pub.pdfUrl) : null;

              return (
                <DirectionalReveal
                  key={pub.id}
                  direction={cycleDirection(idx)}
                  delay={Math.min(idx * 0.05, 0.2)}
                >
                  <SpotlightCard className="surface-card rounded-2xl p-6 hover:border-cyan-500/60 transition-colors">
                    <div className="relative z-20">
                  {sanitizeUrl(pub.coverImageUrl) && (
                    <ScrollAperture className="mb-4 aspect-[16/7] w-full rounded-xl bg-[#d5d5d5] dark:bg-[#0B1120] border border-slate-700/35 dark:border-slate-800">
                      <SafeImage
                        src={sanitizeUrl(pub.coverImageUrl)}
                        alt={`${pub.title} cover`}
                        fallbackLabel={pub.title}
                        className="w-full h-full object-cover"
                      />
                    </ScrollAperture>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-cyan-700 dark:text-cyan-400">
                      {TYPE_LABELS[pub.publicationType]}
                    </span>
                    {pub.publicationYear && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{pub.publicationYear}</span>
                      </>
                    )}
                    {pub.researchDomain && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{pub.researchDomain}</span>
                      </>
                    )}
                    {pub.pdfUrl && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{canDownloadPdf ? 'PDF Available' : 'Publisher Copy Only'}</span>
                      </>
                    )}
                  </p>

                  <h3 className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                    <button
                      type="button"
                      onClick={() => openPublication(pub)}
                      className="text-left hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
                    >
                      {pub.title}
                    </button>
                  </h3>

                  {pub.authors && pub.authors.length > 0 && (
                    <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                      {pub.authors.join(', ')}
                    </p>
                  )}

                  {(pub.venueName || pub.publisher) && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {[pub.venueName, pub.publisher].filter(Boolean).join(' · ')}
                    </p>
                  )}

                  {pub.doi && (
                    <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                      DOI: {pub.doi}
                    </p>
                  )}

                  {pub.abstract && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                      {pub.abstract}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    {pub.abstract && (
                      <button
                        type="button"
                        onClick={() => openPublication(pub)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-cyan-500/60 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Read Abstract</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openPublication(pub)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950 hover:opacity-90 cursor-pointer"
                    >
                      <span>View Publication</span>
                    </button>

                    {pdfUrl ? (
                      <a
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-cyan-500/60"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          showComingSoon(
                            'Paper PDF Coming Soon',
                            'The PDF copy for this publication has not been added yet. It will be available here soon.'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </button>
                    )}

                    {publisherUrl && (
                      <a
                        href={publisherUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-cyan-500/60"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Publisher Site</span>
                      </a>
                    )}

                    {doiUrl && (
                      <a
                        href={doiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-cyan-500/60"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View DOI</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => openPublication(pub, true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-cyan-500/60 cursor-pointer"
                    >
                      <Quote className="w-3.5 h-3.5" />
                      <span>Cite This Paper</span>
                    </button>
                  </div>
                    </div>
                  </SpotlightCard>
                </DirectionalReveal>
              );
            })}
          </div>
        )}
      </ScrollStage>

        {/* Academic Publication Detail & Document Viewer Modal */}
        <Modal
          open={Boolean(detailPub)}
          onClose={() => setDetailPub(null)}
          title={detailPub?.title ?? ''}
          subtitle={
            detailPub
              ? [TYPE_LABELS[detailPub.publicationType], detailPub.publicationYear, detailPub.venueAcronym]
                  .filter(Boolean)
                  .join(' · ')
              : undefined
          }
          maxWidthClass={pdfFullscreen ? 'max-w-6xl' : 'max-w-4xl'}
        >
          {detailPub && citations && (
            <div className="space-y-6 text-sm">
              {sanitizeUrl(detailPub.coverImageUrl) && (
                <div className="aspect-[16/8] w-full rounded-xl overflow-hidden bg-[#d5d5d5] dark:bg-[#0B1120] border border-slate-700/35 dark:border-slate-800">
                  <SafeImage
                    src={sanitizeUrl(detailPub.coverImageUrl)}
                    alt={`${detailPub.title} cover`}
                    fallbackLabel={detailPub.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {/* Authors & Affiliations */}
              {(detailPub.authors?.length || detailPub.affiliations) && (
                <div className="space-y-1">
                  {detailPub.authors && detailPub.authors.length > 0 && (
                    <p className="text-base font-medium text-slate-900 dark:text-slate-100">
                      {detailPub.authors.join(', ')}
                    </p>
                  )}
                  {detailPub.affiliations && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{detailPub.affiliations}</p>
                  )}
                </div>
              )}

              {/* Abstract */}
              {detailPub.abstract && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Abstract
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {detailPub.abstract}
                  </p>
                </div>
              )}

              {/* Metadata Grid (only populated fields shown) */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 py-5 border-t border-b border-slate-200 dark:border-slate-800 text-xs">
                {detailPub.researchDomain && (
                  <div>
                    <dt className="text-slate-500">Research Domain</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.researchDomain}</dd>
                  </div>
                )}
                {detailPub.venueName && (
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">
                      {detailPub.publicationType === 'journal' ? 'Journal Name' : 'Conference / Venue'}
                    </dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.venueName}</dd>
                  </div>
                )}
                {detailPub.publisher && (
                  <div>
                    <dt className="text-slate-500">Publisher</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.publisher}</dd>
                  </div>
                )}
                {detailPub.publicationDate && (
                  <div>
                    <dt className="text-slate-500">Publication Date</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">{detailPub.publicationDate}</dd>
                  </div>
                )}
                {detailPub.volume && (
                  <div>
                    <dt className="text-slate-500">Volume</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">{detailPub.volume}</dd>
                  </div>
                )}
                {detailPub.issue && (
                  <div>
                    <dt className="text-slate-500">Issue</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">{detailPub.issue}</dd>
                  </div>
                )}
                {detailPub.pages && (
                  <div>
                    <dt className="text-slate-500">Pages</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">{detailPub.pages}</dd>
                  </div>
                )}
                {detailPub.conferenceLocation && (
                  <div>
                    <dt className="text-slate-500">Conference Location</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.conferenceLocation}</dd>
                  </div>
                )}
                {detailPub.conferenceDates && (
                  <div>
                    <dt className="text-slate-500">Conference Dates</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.conferenceDates}</dd>
                  </div>
                )}
                {detailPub.presentationType && (
                  <div>
                    <dt className="text-slate-500">Presentation Type</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.presentationType}</dd>
                  </div>
                )}
                {detailPub.proceedingsInfo && (
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">Proceedings</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.proceedingsInfo}</dd>
                  </div>
                )}
                {detailPub.issnIsbn && (
                  <div>
                    <dt className="text-slate-500">ISSN / ISBN</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.issnIsbn}</dd>
                  </div>
                )}
                {detailPub.indexing && (
                  <div>
                    <dt className="text-slate-500">Indexing</dt>
                    <dd className="text-slate-900 dark:text-slate-100 mt-0.5">{detailPub.indexing}</dd>
                  </div>
                )}
                {detailPub.doi && (
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">DOI</dt>
                    <dd className="font-mono mt-0.5">
                      {formatDoiUrl(detailPub.doi) ? (
                        <a
                          href={formatDoiUrl(detailPub.doi)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-700 dark:text-cyan-400 hover:underline break-all"
                        >
                          {detailPub.doi}
                        </a>
                      ) : (
                        detailPub.doi
                      )}
                    </dd>
                  </div>
                )}
              </dl>

              {detailPub.keywords && detailPub.keywords.length > 0 && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-slate-100">Keywords:</strong>{' '}
                  {detailPub.keywords.join(' · ')}
                </p>
              )}

              {detailPub.relatedProjectIds && detailPub.relatedProjectIds.length > 0 && (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-900 dark:text-slate-100">Related Projects:</strong>{' '}
                  {detailPub.relatedProjectIds
                    .map((id) => projects.find((p) => p.id === id)?.title ?? id)
                    .join(' · ')}
                </p>
              )}

              {/* Embedded In-Browser PDF Viewer (only when publisher permits public PDF) */}
              {detailPub.allowPublicPdfDownload && sanitizeUrl(detailPub.pdfUrl) ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-[#dbdbdb] dark:bg-slate-900/80 border-b border-slate-400/40 dark:border-slate-800">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Document Viewer
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPdfFullscreen((v) => !v)}
                        className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 cursor-pointer"
                      >
                        {pdfFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                        <span>{pdfFullscreen ? 'Compact' : 'Expand'}</span>
                      </button>
                      <a
                        href={sanitizeUrl(detailPub.pdfUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-cyan-700 dark:text-cyan-400 hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </a>
                    </div>
                  </div>
                  <iframe
                    title={`PDF preview for ${detailPub.title}`}
                    src={sanitizeUrl(detailPub.pdfUrl)!}
                    className={`w-full bg-white ${pdfFullscreen ? 'h-[65vh]' : 'h-[400px]'}`}
                  />
                </div>
              ) : sanitizeUrl(detailPub.publicationUrl) ? (
                <div className="p-4 rounded-xl bg-[#dbdbdb] dark:bg-slate-900/70 border border-slate-400/40 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Full PDF distribution is restricted to the official publisher page.
                  </p>
                  <a
                    href={sanitizeUrl(detailPub.publicationUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Publisher Page</span>
                  </a>
                </div>
              ) : null}

              {/* Citation Generator */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Citation Generator
                  </h4>
                  <div className="flex items-center gap-1 bg-[#cccccc] dark:bg-slate-900 p-1 rounded-lg">
                    {(['apa', 'ieee', 'bibtex'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setCiteTab(fmt)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors uppercase cursor-pointer ${
                          citeTab === fmt
                            ? 'bg-[#e3e3e3] dark:bg-[#172033] text-slate-900 dark:text-slate-50 shadow-sm'
                            : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                {citations.isIncomplete && (
                  <p className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Citation is incomplete. Missing fields: {citations.missingFields.join(', ')}. No missing bibliographic details are fabricated.
                    </span>
                  </p>
                )}

                <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap break-words bg-[#dbdbdb] dark:bg-[#0B1120] border border-slate-400/40 dark:border-slate-800 rounded-lg p-3.5 text-slate-800 dark:text-slate-200">
                  {citations[citeTab] || 'No citation metadata entered yet.'}
                </pre>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy(citations[citeTab], citeTab)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:border-cyan-500/60 cursor-pointer"
                  >
                    {copiedKey === citeTab ? <Check className="w-3.5 h-3.5 text-slate-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === citeTab ? 'Copied' : 'Copy Citation'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadBibtexFile(detailPub, citations.bibtex)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:border-cyan-500/60 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download BibTeX</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </Modal>
    </section>
  );
}
