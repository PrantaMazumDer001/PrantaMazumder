import { motion, useReducedMotion } from 'framer-motion';
import { BadgeCheck } from 'lucide-react';
import { GOOGLE_SCHOLAR_URL, ORCID_URL, RESEARCHGATE_URL } from '../../data/verifiedBaseline';
import { sanitizeUrl } from '../../utils/safeUrl';
import { useComingSoon } from '../common/ComingSoonModal';

interface AcademicProfileButtonsProps {
  researchGateUrl?: string;
  orcidUrl?: string;
  googleScholarUrl?: string;
  align?: 'start' | 'center';
}

function ResearchGateMark() {
  return (
    <span className="w-8 h-8 rounded-lg bg-[#00CCBB]/15 dark:bg-[#00CCBB]/20 border border-[#00CCBB]/40 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <path
          fill="#00A89A"
          d="M5.5 5h5.2c2.7 0 4.3 1.4 4.3 3.7 0 1.7-.9 2.9-2.4 3.4l2.8 5.2h-2.7l-2.4-4.7H7.9v4.7H5.5V5Zm2.4 2v3.8h2.6c1.3 0 2.1-.7 2.1-1.9S11.8 7 10.5 7H7.9Zm9.8 6.4c1.3 0 2.3.9 2.3 2.2s-1 2.2-2.3 2.2-2.3-.9-2.3-2.2 1-2.2 2.3-2.2Zm0 1.5c-.4 0-.7.3-.7.7s.3.7.7.7.7-.3.7-.7-.3-.7-.7-.7Z"
        />
      </svg>
    </span>
  );
}

function OrcidMark() {
  return (
    <span className="w-8 h-8 rounded-lg bg-[#A6CE39]/18 dark:bg-[#A6CE39]/20 border border-[#A6CE39]/45 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#A6CE39" />
        <path
          fill="#FFFFFF"
          d="M8.6 8.3a.85.85 0 1 1 0-1.7.85.85 0 0 1 0 1.7Zm-.7 1.3h1.4v7.4H7.9V9.6Zm3.1 0h3.1c2.7 0 4.3 1.5 4.3 3.7s-1.6 3.7-4.3 3.7H11V9.6Zm1.4 1.3v4.8h1.6c1.9 0 2.9-.9 2.9-2.4s-1-2.4-2.9-2.4h-1.6Z"
        />
      </svg>
    </span>
  );
}

function GoogleScholarMark() {
  return (
    <span className="w-8 h-8 rounded-lg bg-[#4285F4]/14 dark:bg-[#4285F4]/20 border border-[#4285F4]/40 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <path fill="#4285F4" d="M12 3 2 9.5l10 6.5 8.2-5.3V16h1.8V9.5L12 3Z" />
        <path fill="#356AC3" d="M6.2 13.4V17c0 2 2.6 3.7 5.8 3.7s5.8-1.7 5.8-3.7v-3.6L12 17.2l-5.8-3.8Z" />
      </svg>
    </span>
  );
}

function normalizeOrcidUrl(raw?: string): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(trimmed)) {
    return `https://orcid.org/${trimmed}`;
  }
  return sanitizeUrl(trimmed);
}

export function AcademicProfileButtons({
  researchGateUrl,
  orcidUrl,
  googleScholarUrl,
  align = 'start',
}: AcademicProfileButtonsProps) {
  const prefersReduced = useReducedMotion();
  const { showComingSoon } = useComingSoon();

  const safeResearchGate = sanitizeUrl(researchGateUrl) || RESEARCHGATE_URL;
  const safeOrcid = normalizeOrcidUrl(orcidUrl) || ORCID_URL;
  const safeGoogleScholar = sanitizeUrl(googleScholarUrl) || GOOGLE_SCHOLAR_URL;

  const baseCardCls =
    'group relative overflow-hidden inline-flex items-center gap-3 px-4 py-2.5 rounded-xl border bg-[#dfdfdf] dark:bg-[#142038]/95 hover:bg-[#d0d0d0] shadow-sm transition-all cursor-pointer select-none';

  const items = [
    {
      key: 'researchgate',
      label: 'ResearchGate',
      sublabel: 'Verify Profile',
      href: safeResearchGate,
      onMissingTitle: 'ResearchGate Profile Coming Soon',
      onMissingBody: 'The ResearchGate profile link will be coming soon.',
      mark: <ResearchGateMark />,
      borderCls:
        'border-teal-500/40 dark:border-teal-400/35 hover:border-teal-500/85 hover:shadow-md hover:shadow-teal-500/15',
      stripCls: 'from-teal-500 via-emerald-400 to-cyan-500',
      badgeCls: 'text-teal-700 dark:text-teal-300',
    },
    {
      key: 'orcid',
      label: 'ORCID',
      sublabel: 'Verify Profile',
      href: safeOrcid,
      onMissingTitle: 'ORCID Profile Coming Soon',
      onMissingBody: 'The ORCID profile link will be coming soon.',
      mark: <OrcidMark />,
      borderCls:
        'border-lime-500/40 dark:border-lime-400/35 hover:border-lime-500/85 hover:shadow-md hover:shadow-lime-500/15',
      stripCls: 'from-lime-500 via-emerald-400 to-teal-500',
      badgeCls: 'text-lime-700 dark:text-lime-300',
    },
    {
      key: 'google-scholar',
      label: 'Google Scholar',
      sublabel: 'Verify Profile',
      href: safeGoogleScholar,
      onMissingTitle: 'Google Scholar Profile Coming Soon',
      onMissingBody: 'The Google Scholar profile link will be coming soon.',
      mark: <GoogleScholarMark />,
      borderCls:
        'border-sky-500/40 dark:border-sky-400/35 hover:border-sky-500/85 hover:shadow-md hover:shadow-sky-500/15',
      stripCls: 'from-sky-500 via-blue-500 to-indigo-500',
      badgeCls: 'text-sky-700 dark:text-sky-300',
    },
  ];

  return (
    <div
      className={`flex flex-wrap items-center gap-3 ${
        align === 'center' ? 'justify-center' : 'justify-start'
      }`}
    >
      {items.map((item) => {
        const inner = (
          <>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r ${item.stripCls}`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent group-hover:translate-x-[320%] transition-transform duration-700 ease-out"
            />
            {item.mark}
            <div className="text-left leading-tight">
              <p className="font-display text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-50 whitespace-nowrap">
                {item.label}
              </p>
              <p className={`text-[11px] font-medium whitespace-nowrap ${item.badgeCls}`}>
                {item.sublabel}
              </p>
            </div>
            <BadgeCheck
              className={`w-4 h-4 ml-1 opacity-80 group-hover:scale-110 transition-transform shrink-0 ${item.badgeCls}`}
            />
          </>
        );

        if (item.href) {
          return (
            <motion.a
              key={item.key}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={prefersReduced ? undefined : { y: -2, scale: 1.015 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              className={`${baseCardCls} ${item.borderCls}`}
            >
              {inner}
            </motion.a>
          );
        }

        return (
          <motion.button
            key={item.key}
            type="button"
            onClick={() => showComingSoon(item.onMissingTitle, item.onMissingBody)}
            whileHover={prefersReduced ? undefined : { y: -2, scale: 1.015 }}
            whileTap={prefersReduced ? undefined : { scale: 0.98 }}
            className={`${baseCardCls} ${item.borderCls}`}
          >
            {inner}
          </motion.button>
        );
      })}
    </div>
  );
}
