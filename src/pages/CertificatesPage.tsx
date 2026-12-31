import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Download,
  ExternalLink,
  FileBadge2,
  Moon,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeArtworkFrame } from '../components/common/BadgeArtworkFrame';
import { Modal } from '../components/common/Modal';
import { usePortfolio } from '../context/PortfolioContext';
import { useTheme } from '../context/ThemeContext';
import { VERIFIED_CREDENTIALS } from '../data/verifiedBaseline';
import type { Credential } from '../types/portfolio';
import { sanitizeUrl } from '../utils/safeUrl';

function kindLabel(c: Credential): string {
  const text = `${c.category} ${c.description ?? ''}`.toLowerCase();
  if (text.includes('certificate')) return 'Certificate';
  if (text.includes('module') || text.includes('achievement')) return 'Module Achievement';
  if (text.includes('badge')) return 'Badge';
  return 'Manual Record';
}

function kindBadgeCls(kind: string): string {
  if (kind === 'Certificate') {
    return 'border-cyan-500/40 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300';
  }
  if (kind === 'Module Achievement') {
    return 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300';
  }
  if (kind === 'Badge') {
    return 'border-violet-500/40 bg-violet-500/12 text-violet-700 dark:text-violet-300';
  }
  return 'border-slate-700/40 dark:border-slate-700 bg-[#949494] dark:bg-slate-800 text-slate-900 dark:text-slate-300';
}

export function CertificatesPage() {
  const { data } = usePortfolio();
  const { theme, toggleTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const [search, setSearch] = useState('');
  const [issuerFilter, setIssuerFilter] = useState('All');
  const [active, setActive] = useState<Credential | null>(null);

  // Show all manual certificates/badges/achievements,
  // plus verified Cisco Networking Academy baseline manual records if Firestore has none yet.
  const manualCredentials = useMemo(() => {
    const liveManual = data.credentials.filter((c) => c.source === 'manual');
    const existingIds = new Set(liveManual.map((c) => c.id));
    const merged = [...liveManual];
    if (liveManual.length === 0) {
      for (const base of VERIFIED_CREDENTIALS) {
        if (base.source === 'manual' && !existingIds.has(base.id)) {
          merged.push(base);
        }
      }
    }
    return merged;
  }, [data.credentials]);

  const issuers = useMemo(() => {
    const set = new Set(manualCredentials.map((c) => c.issuer).filter(Boolean));
    return ['All', ...[...set].sort()];
  }, [manualCredentials]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return manualCredentials.filter((c) => {
      if (issuerFilter !== 'All' && c.issuer !== issuerFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.description ?? '').toLowerCase().includes(q) ||
        (c.skills ?? []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [manualCredentials, search, issuerFilter]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-400/45 dark:border-slate-800/80 bg-[#979797]/95 dark:bg-[#071021]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-400/60 dark:border-slate-700 bg-[#9d9d9d] dark:bg-[#132038] text-xs font-medium text-slate-900 dark:text-slate-100 hover:bg-[#8f8f8f] hover:border-cyan-600/70 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
              <span>/</span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                Manual Credential Vault
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-400/60 dark:border-slate-700 bg-[#9d9d9d] dark:bg-[#132038] hover:bg-[#8f8f8f] hover:border-cyan-600/70 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 lg:py-16 space-y-10">
        {/* Hero Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-slate-400/50 dark:border-slate-700/75 bg-gradient-to-br from-[#a3a3a3] via-[#9b9b9b] to-[#8f8f8f] dark:from-[#0E1729] dark:via-[#111B30] dark:to-[#171636] p-7 sm:p-10 shadow-lg relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-10 w-72 h-72 rounded-full bg-violet-500/12 blur-3xl"
          />

          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-cyan-700 dark:text-cyan-400">
                <FileBadge2 className="w-4 h-4" />
                <span>Manual Certificates &amp; Offline Credentials Vault</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                Manual Credential Vault
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                A dedicated vault for certificates, course badges, and module achievements from platforms that do not host a single public profile link — including Cisco Networking Academy records and upcoming verified uploads.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-2xl border border-slate-400/50 dark:border-slate-700 bg-[#949494]/95 dark:bg-[#0c1629]/90 px-5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums text-cyan-700 dark:text-cyan-300">
                  {manualCredentials.length}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Archived Items
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Search & Issuer Filter */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search certificates, modules, or issuers..."
              className="surface-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {issuers.map((iss) => {
              const selected = issuerFilter === iss;
              return (
                <button
                  key={iss}
                  type="button"
                  onClick={() => setIssuerFilter(iss)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950'
                      : 'bg-[#949494] dark:bg-[#142038] text-slate-800 dark:text-slate-300 border border-slate-400/55 dark:border-slate-700 hover:bg-[#878787] hover:border-cyan-600/70'
                  }`}
                >
                  {iss}
                </button>
              );
            })}
          </div>
        </div>

        {/* Certificate Cards Grid */}
        {filtered.length === 0 ? (
          <div className="surface-card rounded-2xl p-12 text-center space-y-2">
            <Award className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {manualCredentials.length === 0 ? 'Certificates Coming Soon' : 'No matching certificates found.'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {manualCredentials.length === 0
                ? 'Verified certificates and achievements will be coming soon.'
                : 'Additional verified certificates and badges will be coming soon.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((cred, idx) => {
              const kind = kindLabel(cred);
              const imgUrl = sanitizeUrl(cred.imageUrl);
              const downloadUrl = sanitizeUrl(cred.downloadUrl);
              const verifyUrl = sanitizeUrl(cred.verificationUrl);

              return (
                <motion.article
                  key={cred.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 22,
                    delay: Math.min(idx * 0.045, 0.35),
                  }}
                  className="surface-card group rounded-2xl overflow-hidden flex flex-col hover:border-cyan-500/70 transition-all hover:-translate-y-1 shadow-sm hover:shadow-xl"
                >
                  {/* Artwork / Visual Header */}
                  <button
                    type="button"
                    onClick={() => setActive(cred)}
                    className="relative aspect-[16/10] w-full bg-[#929292] dark:from-[#0c1629] dark:to-[#13223b] dark:bg-gradient-to-br flex items-center justify-center overflow-hidden cursor-pointer border-b border-slate-500/30 dark:border-slate-800/80"
                  >
                    {imgUrl ? (
                      <BadgeArtworkFrame
                        src={imgUrl}
                        alt={cred.title}
                        fallbackLabel={cred.title}
                        className="w-full h-full"
                        paddingClass="p-2"
                        imageClassName="group-hover:scale-[1.06] transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-cyan-700/80 dark:text-cyan-400/80 p-4">
                        <div className="w-14 h-14 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center">
                          <ShieldCheck className="w-7 h-7" strokeWidth={1.6} />
                        </div>
                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          {cred.issuer}
                        </span>
                      </div>
                    )}
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${kindBadgeCls(
                        kind
                      )}`}
                    >
                      <BadgeCheck className="w-3 h-3" />
                      <span>{kind}</span>
                    </span>
                  </button>

                  {/* Card Details */}
                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <div className="space-y-1">
                      <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors">
                        {cred.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {cred.issuer}
                        {cred.issueDate ? ` · Issued ${cred.issueDate}` : ''}
                      </p>
                    </div>

                    {cred.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                        {cred.description}
                      </p>
                    )}

                    <div className="mt-auto pt-3 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActive(cred)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Inspect Details
                      </button>
                      {downloadUrl && (
                        <a
                          href={downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium hover:border-cyan-500/70"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download</span>
                        </a>
                      )}
                      {verifyUrl && (
                        <a
                          href={verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-cyan-700 dark:text-cyan-300 hover:border-cyan-500/70"
                        >
                          <span>Verify</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </main>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.title ?? ''}
        subtitle={
          active
            ? [active.issuer, active.issueDate ? `Issued ${active.issueDate}` : undefined, active.category]
                .filter(Boolean)
                .join(' · ')
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {active && (
          <div className="space-y-5 text-sm">
            {sanitizeUrl(active.imageUrl) && (
              <div className="rounded-xl overflow-hidden border border-slate-500/35 dark:border-slate-800 aspect-[16/10]">
                <BadgeArtworkFrame
                  src={sanitizeUrl(active.imageUrl)!}
                  alt={active.title}
                  fallbackLabel={active.title}
                  className="w-full h-full"
                  paddingClass="p-3"
                />
              </div>
            )}
            {active.description && (
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {active.description}
              </p>
            )}
            {active.skills && active.skills.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-slate-100">Skills:</strong>{' '}
                {active.skills.join(' · ')}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              {sanitizeUrl(active.downloadUrl) && (
                <a
                  href={sanitizeUrl(active.downloadUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950 text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Certificate</span>
                </a>
              )}
              {sanitizeUrl(active.verificationUrl) && (
                <a
                  href={sanitizeUrl(active.verificationUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-cyan-700 dark:text-cyan-300"
                >
                  <span>Verify Link</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
