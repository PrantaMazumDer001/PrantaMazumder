import { motion, useReducedMotion } from 'framer-motion';
import { Award, Download, ExternalLink, FileBadge2, RotateCcw, Search } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { DEFAULT_FILTERS, DEFAULT_SECTION_BIOS } from '../../data/verifiedBaseline';
import type {
  Credential,
  FilterOptionItem,
  FilterSettings,
  SectionBiosSettings,
} from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { useComingSoon } from '../common/ComingSoonModal';
import { BadgeArtworkFrame } from '../common/BadgeArtworkFrame';
import { Modal } from '../common/Modal';
import {
  DirectionalReveal,
  ScrollHeadline,
  ScrollStage,
  SpotlightCard,
  cycleDirection,
} from '../common/ScrollStage';

type SortOption =
  | 'order'
  | 'newest'
  | 'oldest'
  | 'title_asc'
  | 'title_desc'
  | 'issuer_asc'
  | 'issuer_desc';

const DEFAULT_SOURCE_LABELS: Record<string, string> = {
  all: 'All Sources',
  credly: 'Credly',
  google_skills: 'Google Skills',
  google_developer: 'Google Developer',
  manual: 'Manual Credential Vault',
  others: 'Others',
};

function matchesSingleIssuer(issuerLower: string, opt: FilterOptionItem): boolean {
  const terms =
    opt.keywords && opt.keywords.length > 0
      ? opt.keywords
      : [opt.label.toLowerCase(), opt.key.toLowerCase()];
  return terms.some((kw) => kw && issuerLower.includes(kw.toLowerCase()));
}

function matchesIssuerFilter(
  issuer: string,
  filterKey: string,
  issuerOptions: FilterOptionItem[]
): boolean {
  if (filterKey === 'all') return true;
  const normalized = issuer.toLowerCase();
  if (filterKey === 'others') {
    const namedOptions = issuerOptions.filter((o) => o.key !== 'others');
    return !namedOptions.some((o) => matchesSingleIssuer(normalized, o));
  }
  const selected = issuerOptions.find((o) => o.key === filterKey);
  if (!selected) return true;
  return matchesSingleIssuer(normalized, selected);
}

function matchesSourceFilter(
  cred: Credential,
  filterKey: string,
  sourceOptions: FilterOptionItem[]
): boolean {
  if (filterKey === 'all') return true;
  const opt = sourceOptions.find((s) => s.key === filterKey);
  if (cred.source === filterKey) return true;
  if (!opt) return false;
  if (opt.keywords && opt.keywords.length > 0) {
    const hay = `${cred.source} ${cred.issuer} ${cred.title}`.toLowerCase();
    return opt.keywords.some((kw) => kw && hay.includes(kw.toLowerCase()));
  }
  return false;
}

const SORT_LABELS: Record<SortOption, string> = {
  order: 'Default order',
  newest: 'Newest issued',
  oldest: 'Oldest issued',
  title_asc: 'Title A → Z',
  title_desc: 'Title Z → A',
  issuer_asc: 'Issuer A → Z',
  issuer_desc: 'Issuer Z → A',
};

function parseIssueTimestamp(dateStr?: string): number {
  if (!dateStr) return 0;
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function sortCredentials(list: Credential[], sortBy: SortOption): Credential[] {
  if (sortBy === 'title_asc') {
    return [...list].sort((a, b) => a.title.localeCompare(b.title));
  }
  if (sortBy === 'title_desc') {
    return [...list].sort((a, b) => b.title.localeCompare(a.title));
  }
  if (sortBy === 'issuer_asc') {
    return [...list].sort(
      (a, b) => a.issuer.localeCompare(b.issuer) || a.title.localeCompare(b.title)
    );
  }
  if (sortBy === 'issuer_desc') {
    return [...list].sort(
      (a, b) => b.issuer.localeCompare(a.issuer) || a.title.localeCompare(b.title)
    );
  }
  if (sortBy === 'newest') {
    return [...list].sort((a, b) => {
      const diff = parseIssueTimestamp(b.issueDate) - parseIssueTimestamp(a.issueDate);
      return diff !== 0 ? diff : (b.issueDate ?? '').localeCompare(a.issueDate ?? '');
    });
  }
  if (sortBy === 'oldest') {
    return [...list].sort((a, b) => {
      const ta = parseIssueTimestamp(a.issueDate);
      const tb = parseIssueTimestamp(b.issueDate);
      if (ta === 0 && tb === 0) return a.displayOrder - b.displayOrder;
      if (ta === 0) return 1;
      if (tb === 0) return -1;
      const diff = ta - tb;
      return diff !== 0 ? diff : (a.issueDate ?? '').localeCompare(b.issueDate ?? '');
    });
  }
  return list;
}

interface CredentialsSectionProps {
  credentials: Credential[];
  filters?: FilterSettings;
  sectionBios?: SectionBiosSettings;
}

export function CredentialsSection({ credentials, filters, sectionBios }: CredentialsSectionProps) {
  const { showComingSoon } = useComingSoon();
  const prefersReduced = useReducedMotion();
  const activeFilters = filters ?? DEFAULT_FILTERS;
  const bios = sectionBios ?? DEFAULT_SECTION_BIOS;

  const badgesRef = useRef<HTMLDivElement>(null);
  const certificatesRef = useRef<HTMLDivElement>(null);

  // Badges subsection state
  const [badgeSearch, setBadgeSearch] = useState('');
  const [badgeSource, setBadgeSource] = useState<string>('all');
  const [badgeIssuer, setBadgeIssuer] = useState<string>('all');
  const [badgeCategory, setBadgeCategory] = useState<string>('All');
  const [badgeSortBy, setBadgeSortBy] = useState<SortOption>('order');

  // Certificates subsection state
  const [certSearch, setCertSearch] = useState('');
  const [certSource, setCertSource] = useState<string>('all');
  const [certIssuer, setCertIssuer] = useState<string>('all');
  const [certType, setCertType] = useState<string>('all');
  const [certCategory, setCertCategory] = useState<string>('All');
  const [certSortBy, setCertSortBy] = useState<SortOption>('order');

  const [active, setActive] = useState<Credential | null>(null);

  const badgeSourceOptions = useMemo<FilterOptionItem[]>(
    () => [{ key: 'all', label: 'All Sources' }, ...activeFilters.badgeSources],
    [activeFilters.badgeSources]
  );

  const certSourceOptions = useMemo<FilterOptionItem[]>(
    () => [{ key: 'all', label: 'All Sources' }, ...activeFilters.certificateSources],
    [activeFilters.certificateSources]
  );

  const issuerOptions = useMemo<FilterOptionItem[]>(
    () => [{ key: 'all', label: 'All Issuers', keywords: [] }, ...activeFilters.credentialIssuers],
    [activeFilters.credentialIssuers]
  );

  const categoryOptions = activeFilters.credentialCategories;

  const certTypeOptions = useMemo<FilterOptionItem[]>(
    () => [{ key: 'all', label: 'All Certificate Types' }, ...activeFilters.certificateTypes],
    [activeFilters.certificateTypes]
  );

  const sourceLabelMap = useMemo(() => {
    const map: Record<string, string> = { ...DEFAULT_SOURCE_LABELS };
    for (const opt of activeFilters.badgeSources) map[opt.key] = opt.label;
    for (const opt of activeFilters.certificateSources) map[opt.key] = opt.label;
    return map;
  }, [activeFilters.badgeSources, activeFilters.certificateSources]);

  const badgesList = useMemo(
    () => credentials.filter((c) => c.credentialKind !== 'certificate'),
    [credentials]
  );

  const certificatesList = useMemo(
    () => credentials.filter((c) => c.credentialKind === 'certificate'),
    [credentials]
  );

  const filteredBadges = useMemo(() => {
    const q = badgeSearch.trim().toLowerCase();
    const list = badgesList.filter((c) => {
      if (!matchesSourceFilter(c, badgeSource, badgeSourceOptions)) return false;
      if (!matchesIssuerFilter(c.issuer, badgeIssuer, issuerOptions)) return false;
      if (badgeCategory !== 'All' && c.category !== badgeCategory) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.credentialId ?? '').toLowerCase().includes(q) ||
        (c.skills ?? []).some((s) => s.toLowerCase().includes(q))
      );
    });
    return sortCredentials(list, badgeSortBy);
  }, [
    badgesList,
    badgeSearch,
    badgeSource,
    badgeSourceOptions,
    badgeIssuer,
    issuerOptions,
    badgeCategory,
    badgeSortBy,
  ]);

  const filteredCertificates = useMemo(() => {
    const q = certSearch.trim().toLowerCase();
    const list = certificatesList.filter((c) => {
      if (!matchesSourceFilter(c, certSource, certSourceOptions)) return false;
      if (!matchesIssuerFilter(c.issuer, certIssuer, issuerOptions)) return false;
      if (certType !== 'all') {
        const effectiveType = c.certificateType ?? 'Other Certificate';
        if (effectiveType !== certType) return false;
      }
      if (certCategory !== 'All' && c.category !== certCategory) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.certificateType ?? '').toLowerCase().includes(q) ||
        (c.credentialId ?? '').toLowerCase().includes(q) ||
        (c.skills ?? []).some((s) => s.toLowerCase().includes(q))
      );
    });
    return sortCredentials(list, certSortBy);
  }, [
    certificatesList,
    certSearch,
    certSource,
    certSourceOptions,
    certIssuer,
    issuerOptions,
    certType,
    certCategory,
    certSortBy,
  ]);

  const handleBadgesHeaderClick = () => {
    setBadgeSearch('');
    setBadgeSource('all');
    setBadgeIssuer('all');
    setBadgeCategory('All');
    setBadgeSortBy('order');
    badgesRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  const handleCertificatesHeaderClick = () => {
    setCertSearch('');
    setCertSource('all');
    setCertIssuer('all');
    setCertType('all');
    setCertCategory('All');
    setCertSortBy('order');
    certificatesRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const renderCredentialCard = (cred: Credential, idx: number, kindLabel: 'Badge' | 'Certificate') => {
    const verifyUrl = sanitizeUrl(cred.verificationUrl);
    const downloadUrl = sanitizeUrl(cred.downloadUrl);
    const imageUrl = sanitizeUrl(cred.imageUrl);
    return (
      <DirectionalReveal
        key={cred.id}
        direction={cycleDirection(idx)}
        delay={Math.min((idx % 3) * 0.06, 0.18)}
      >
        <SpotlightCard className="surface-card rounded-2xl flex flex-col h-full hover:border-cyan-500/60 transition-colors">
          <div className="aspect-[16/10] overflow-hidden border-b border-slate-500/30 dark:border-slate-800 flex items-center justify-center bg-[#929292] dark:bg-[#0B1120]">
            {imageUrl ? (
              <BadgeArtworkFrame
                src={imageUrl}
                alt={cred.title}
                fallbackLabel={cred.issuer}
                className="w-full h-full"
                paddingClass="p-2"
                imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center px-6 py-4 select-none">
                <span className="font-display text-lg font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                  {cred.issuer}
                </span>
                <span className="mt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {sourceLabelMap[cred.source] ?? cred.source} · {kindLabel}
                </span>
              </div>
            )}
          </div>
          <div className="relative z-20 p-5 flex-1 flex flex-col">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <span>{sourceLabelMap[cred.source] ?? cred.source}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{cred.certificateType ?? cred.category}</span>
            </p>
            <h4 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
              {cred.title}
            </h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{cred.issuer}</p>

            <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums space-y-0.5">
              {cred.issueDate && <p>Issued: {cred.issueDate}</p>}
              {cred.expirationDate && <p>Expires: {cred.expirationDate}</p>}
              {cred.credentialId && <p className="font-mono">ID: {cred.credentialId}</p>}
            </div>

            <div className="mt-auto pt-4 flex flex-wrap items-center gap-3 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActive(cred)}
                className="text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
              >
                Details
              </button>
              {verifyUrl && (
                <a
                  href={verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400"
                >
                  <span>Verify</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {downloadUrl && (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400"
                >
                  <Download className="w-3 h-3" />
                  <span>Download</span>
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
      id="credentials"
      className="band-credentials py-20 lg:py-28 border-t border-slate-400/25 dark:border-slate-700/45"
    >
      <ScrollStage className="max-w-7xl mx-auto px-6">
        <div className="mb-12">
          <ScrollHeadline>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Credentials &amp; Certifications
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              {bios.credentialsBio || DEFAULT_SECTION_BIOS.credentialsBio}
            </p>
          </ScrollHeadline>
        </div>

        {/* ================================================================ */}
        {/* SUBSECTION 1: BADGES                                             */}
        {/* ================================================================ */}
        <div ref={badgesRef} className="space-y-8 scroll-mt-24">
          {/* Centered Animated Button Box for Badges */}
          <div className="flex justify-center">
            <motion.button
              type="button"
              onClick={handleBadgesHeaderClick}
              initial={prefersReduced ? false : { opacity: 0, y: 22, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={prefersReduced ? undefined : { y: -4, scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              aria-label="Reset badge filters and focus Badges subsection"
              className="group/badgebox relative overflow-hidden inline-flex items-center gap-3.5 px-7 py-3.5 rounded-2xl border border-cyan-600/45 dark:border-cyan-400/40 bg-gradient-to-br from-[#a3a3a3] via-[#9b9b9b] to-[#8f8f8f] dark:from-[#14223c] dark:via-[#101c33] dark:to-[#0c1629] shadow-[0_12px_32px_-12px_rgba(6,182,212,0.38)] hover:shadow-[0_16px_40px_-10px_rgba(6,182,212,0.52)] hover:border-cyan-600/80 dark:hover:border-cyan-300/70 transition-all cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-cyan-500 via-sky-400 to-violet-500"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 dark:via-cyan-300/20 to-transparent group-hover/badgebox:translate-x-[320%] transition-transform duration-700 ease-out"
              />
              <span className="relative w-10 h-10 rounded-xl bg-cyan-500/15 dark:bg-cyan-400/15 border border-cyan-500/30 flex items-center justify-center text-cyan-700 dark:text-cyan-300 group-hover/badgebox:scale-110 group-hover/badgebox:rotate-3 transition-transform duration-300">
                <Award className="w-5 h-5" strokeWidth={2} />
              </span>
              <span className="relative font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Badges
              </span>
              <span className="relative text-xs font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg bg-cyan-600/10 dark:bg-cyan-400/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/25">
                {badgesList.length}
              </span>
            </motion.button>
          </div>
          {bios.badgesBio && (
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-center leading-relaxed -mt-3">
              {bios.badgesBio}
            </p>
          )}

          {/* Badges Filters */}
          <div className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {badgeSourceOptions.map((src) => (
                  <button
                    key={`badge-${src.key}`}
                    type="button"
                    onClick={() => setBadgeSource(src.key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      badgeSource === src.key
                        ? 'bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950'
                        : 'bg-[#949494] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-800 hover:bg-[#878787] hover:border-cyan-600/60'
                    }`}
                  >
                    {src.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={badgeSearch}
                    onChange={(e) => setBadgeSearch(e.target.value)}
                    placeholder="Search badges..."
                    aria-label="Search badges"
                    className="surface-input pl-9 pr-3 py-1.5 text-sm rounded-lg"
                  />
                </div>

                {categoryOptions.length > 0 && (
                  <select
                    value={badgeCategory}
                    onChange={(e) => setBadgeCategory(e.target.value)}
                    aria-label="Filter badges by category"
                    className="surface-input px-3 py-1.5 text-sm rounded-lg"
                  >
                    <option value="All">All Categories</option>
                    {categoryOptions.map((c) => (
                      <option key={`bcat-${c.key}`} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={badgeSortBy}
                  onChange={(e) => setBadgeSortBy(e.target.value as SortOption)}
                  aria-label="Sort badges"
                  className="surface-input px-3 py-1.5 text-sm rounded-lg"
                >
                  {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                    <option key={`bsort-${key}`} value={key}>
                      {SORT_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Badge Issuer Sub-Filters */}
            {issuerOptions.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                  Issuer:
                </span>
                {issuerOptions.map((opt) => (
                  <button
                    key={`bissuer-${opt.key}`}
                    type="button"
                    onClick={() => setBadgeIssuer(opt.key)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      badgeIssuer === opt.key
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'bg-[#949494] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-800 hover:bg-[#878787] hover:border-cyan-600/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Badges Grid / Empty state */}
          {badgesList.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#949494] dark:bg-slate-800/80 text-cyan-700 dark:text-cyan-400 flex items-center justify-center mx-auto mb-4">
                <Award className="w-6 h-6" strokeWidth={1.6} />
              </div>
              <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Digital Badges Coming Soon
              </h4>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                Earned digital badges from Credly, Google Skills, and other platforms will be coming soon.
              </p>
            </div>
          ) : filteredBadges.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No badges match the current search or filter criteria.
              </p>
              <button
                type="button"
                onClick={handleBadgesHeaderClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-cyan-700 dark:text-cyan-300 hover:border-cyan-500/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Badge Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBadges.map((cred, idx) => renderCredentialCard(cred, idx, 'Badge'))}
            </div>
          )}
        </div>

        {/* ================================================================ */}
        {/* SUBSECTION 2: CERTIFICATES                                       */}
        {/* ================================================================ */}
        <div
          ref={certificatesRef}
          className="mt-16 pt-14 border-t border-slate-300/70 dark:border-slate-800/80 space-y-8 scroll-mt-24"
        >
          {/* Centered Animated Button Box for Certificates */}
          <div className="flex justify-center">
            <motion.button
              type="button"
              onClick={handleCertificatesHeaderClick}
              initial={prefersReduced ? false : { opacity: 0, y: 22, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={prefersReduced ? undefined : { y: -4, scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              aria-label="Reset certificate filters and focus Certificates subsection"
              className="group/certbox relative overflow-hidden inline-flex items-center gap-3.5 px-7 py-3.5 rounded-2xl border border-violet-600/45 dark:border-violet-400/40 bg-gradient-to-br from-[#a3a3a3] via-[#9b9b9b] to-[#969696] dark:from-[#161e38] dark:via-[#121933] dark:to-[#181636] shadow-[0_12px_32px_-12px_rgba(139,92,246,0.36)] hover:shadow-[0_16px_40px_-10px_rgba(139,92,246,0.5)] hover:border-violet-600/80 dark:hover:border-violet-300/70 transition-all cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet-500 via-cyan-400 to-teal-500"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 dark:via-violet-300/20 to-transparent group-hover/certbox:translate-x-[320%] transition-transform duration-700 ease-out"
              />
              <span className="relative w-10 h-10 rounded-xl bg-violet-500/15 dark:bg-violet-400/15 border border-violet-500/30 flex items-center justify-center text-violet-700 dark:text-violet-300 group-hover/certbox:scale-110 group-hover/certbox:-rotate-3 transition-transform duration-300">
                <FileBadge2 className="w-5 h-5" strokeWidth={2} />
              </span>
              <span className="relative font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Certificates
              </span>
              <span className="relative text-xs font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg bg-violet-600/10 dark:bg-violet-400/15 text-violet-800 dark:text-violet-200 border border-violet-500/25">
                {certificatesList.length}
              </span>
            </motion.button>
          </div>
          {bios.certificatesBio && (
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-center leading-relaxed -mt-3">
              {bios.certificatesBio}
            </p>
          )}

          {/* Certificates Filters & Sort Toolbar */}
          <div className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {certSourceOptions.map((src) => (
                  <button
                    key={`cert-${src.key}`}
                    type="button"
                    onClick={() => setCertSource(src.key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      certSource === src.key
                        ? 'bg-violet-600 dark:bg-violet-400 text-white dark:text-slate-950'
                        : 'bg-[#949494] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-800 hover:bg-[#878787] hover:border-violet-600/60'
                    }`}
                  >
                    {src.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={certSearch}
                    onChange={(e) => setCertSearch(e.target.value)}
                    placeholder="Search certificates..."
                    aria-label="Search certificates"
                    className="surface-input pl-9 pr-3 py-1.5 text-sm rounded-lg"
                  />
                </div>

                {categoryOptions.length > 0 && (
                  <select
                    value={certCategory}
                    onChange={(e) => setCertCategory(e.target.value)}
                    aria-label="Filter certificates by category"
                    className="surface-input px-3 py-1.5 text-sm rounded-lg"
                  >
                    <option value="All">All Categories</option>
                    {categoryOptions.map((c) => (
                      <option key={`ccat-${c.key}`} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={certSortBy}
                  onChange={(e) => setCertSortBy(e.target.value as SortOption)}
                  aria-label="Sort certificates"
                  className="surface-input px-3 py-1.5 text-sm rounded-lg"
                >
                  {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                    <option key={`csort-${key}`} value={key}>
                      {SORT_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Certificate Issuer Sub-Filters */}
            {issuerOptions.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                  Issuer:
                </span>
                {issuerOptions.map((opt) => (
                  <button
                    key={`cissuer-${opt.key}`}
                    type="button"
                    onClick={() => setCertIssuer(opt.key)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      certIssuer === opt.key
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'bg-[#949494] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-800 hover:bg-[#878787] hover:border-violet-600/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {/* Certificate Type Sub-Filters */}
            {certTypeOptions.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                  Type:
                </span>
                {certTypeOptions.map((typeOption) => (
                  <button
                    key={`ctype-${typeOption.key}`}
                    type="button"
                    onClick={() => setCertType(typeOption.key)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      certType === typeOption.key
                        ? 'bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950'
                        : 'bg-[#949494] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-800 hover:bg-[#878787] hover:border-cyan-600/60'
                    }`}
                  >
                    {typeOption.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Certificates Honest Empty State vs Live Grid */}
          {certificatesList.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#949494] dark:bg-slate-800/80 text-violet-700 dark:text-cyan-400 flex items-center justify-center mx-auto mb-4">
                <FileBadge2 className="w-6 h-6" strokeWidth={1.6} />
              </div>
              <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Certificates Coming Soon
              </h4>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                Verified certificates are not uploaded yet and will be coming soon.
              </p>
            </div>
          ) : filteredCertificates.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No certificates match the current search or filter criteria.
              </p>
              <button
                type="button"
                onClick={handleCertificatesHeaderClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-violet-700 dark:text-cyan-300 hover:border-violet-500/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Certificate Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCertificates.map((cred, idx) =>
                renderCredentialCard(cred, idx, 'Certificate')
              )}
            </div>
          )}
        </div>
      </ScrollStage>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.title ?? ''}
        subtitle={
          active
            ? `${active.issuer} · ${sourceLabelMap[active.source] ?? active.source}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {active && (
          <div className="space-y-4 text-sm">
            {sanitizeUrl(active.imageUrl) && (
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-500/35 dark:border-slate-800">
                <BadgeArtworkFrame
                  src={sanitizeUrl(active.imageUrl)!}
                  alt={active.title}
                  className="w-full h-full"
                  paddingClass="p-3"
                />
              </div>
            )}
            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-b border-slate-200 dark:border-slate-800 py-4">
              <div>
                <dt className="text-slate-500">Type</dt>
                <dd className="text-slate-900 dark:text-slate-100 font-medium mt-0.5">
                  {active.credentialKind === 'certificate'
                    ? active.certificateType ?? 'Certificate'
                    : 'Badge'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Category</dt>
                <dd className="text-slate-900 dark:text-slate-100 font-medium mt-0.5">
                  {active.category}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Verification Status</dt>
                <dd className="text-slate-900 dark:text-slate-100 font-medium mt-0.5">
                  {active.verified ? 'Verified' : 'Recorded'}
                </dd>
              </div>
              {active.issueDate && (
                <div>
                  <dt className="text-slate-500">Issue Date</dt>
                  <dd className="text-slate-900 dark:text-slate-100 font-medium mt-0.5 tabular-nums">
                    {active.issueDate}
                  </dd>
                </div>
              )}
              {active.expirationDate && (
                <div>
                  <dt className="text-slate-500">Expiration Date</dt>
                  <dd className="text-slate-900 dark:text-slate-100 font-medium mt-0.5 tabular-nums">
                    {active.expirationDate}
                  </dd>
                </div>
              )}
              {active.credentialId && (
                <div className="col-span-2">
                  <dt className="text-slate-500">Credential ID</dt>
                  <dd className="font-mono text-slate-900 dark:text-slate-100 mt-0.5 break-all">
                    {active.credentialId}
                  </dd>
                </div>
              )}
            </dl>
            {active.description && (
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {active.description}
              </p>
            )}
            {active.skills && active.skills.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-slate-200">Skills:</strong>{' '}
                {active.skills.join(' · ')}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              {sanitizeUrl(active.verificationUrl) ? (
                <a
                  href={sanitizeUrl(active.verificationUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950"
                >
                  <span>Open Verification</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    showComingSoon(
                      'Verification Link Coming Soon',
                      'The verification link for this credential has not been added yet. It will be added soon.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Verification</span>
                </button>
              )}
              {sanitizeUrl(active.downloadUrl) ? (
                <a
                  href={sanitizeUrl(active.downloadUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Certificate</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    showComingSoon(
                      'Certificate File Coming Soon',
                      'The downloadable certificate PDF has not been added yet. It will be uploaded soon.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Certificate</span>
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
