import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Lock, Mail, MessageSquare, Send } from 'lucide-react';
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DEFAULT_SECTION_BIOS, VERIFIED_SOCIAL_LINKS } from '../../data/verifiedBaseline';
import { submitContactMessage } from '../../services/firestoreService';
import type { ProfileSettings, SectionBiosSettings, SocialLink } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { DirectionalReveal, ScrollHeadline, ScrollStage, SpotlightCard } from '../common/ScrollStage';

interface ContactFooterSectionProps {
  profile: ProfileSettings;
  socialLinks: SocialLink[];
  sectionBios?: SectionBiosSettings;
}

interface ChannelTile {
  key: string;
  label: string;
  href: string;
  title?: string;
  icon: ReactNode;
  hoverBorder: string;
  external?: boolean;
}

function EmailLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <rect x="2" y="4.5" width="20" height="15" rx="3" fill="#0891b2" />
      <path
        d="M3.5 6.5L12 13L20.5 6.5"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WhatsAppLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <path
        fill="#25D366"
        d="M12 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.45A9.95 9.95 0 1 0 12 2Z"
      />
      <path
        fill="#ffffff"
        d="M17.2 14.3c-.26-.13-1.56-.77-1.8-.86-.24-.09-.42-.13-.6.13-.18.26-.69.86-.85 1.04-.16.18-.31.2-.57.07a7.2 7.2 0 0 1-2.12-1.31 7.9 7.9 0 0 1-1.46-1.82c-.15-.26-.02-.4.11-.53.12-.12.26-.31.39-.46.13-.16.17-.26.26-.44.09-.18.04-.33-.02-.46-.07-.13-.6-1.44-.82-1.97-.22-.52-.44-.45-.6-.46h-.51c-.18 0-.46.07-.7.33-.24.26-.92.9-.92 2.2s.94 2.55 1.07 2.73c.13.18 1.85 2.83 4.49 3.97.63.27 1.12.43 1.5.55.63.2 1.2.17 1.65.1.5-.08 1.56-.64 1.78-1.26.22-.62.22-1.15.15-1.26-.06-.11-.24-.18-.5-.31Z"
      />
    </svg>
  );
}

function TelegramLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#229ED9" />
      <path
        fill="#ffffff"
        d="M17.1 7.45c.14-.55-.35-.94-.87-.74L5.8 10.72c-.57.22-.54 1.03.05 1.2l2.67.79 6.2-3.91c.29-.18.56.22.3.45l-5.02 4.53-.19 2.78c.28 0 .4-.13.56-.28l1.34-1.3 2.79 2.06c.51.28.88.14 1.01-.47l1.59-9.12Z"
      />
    </svg>
  );
}

function GitHubLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-slate-900 dark:fill-slate-100" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

function CredlyLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#FF6B00" />
      <path
        d="M15.4 8.7A4.7 4.7 0 1 0 15.4 15.3"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="15.8" cy="12" r="1.4" fill="#ffffff" />
    </svg>
  );
}

function GoogleDeveloperLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <path d="M8.5 7.5 3.8 12l4.7 4.5" stroke="#EA4335" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 16.5 6.2 14.3" stroke="#FBBC05" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M15.5 7.5 20.2 12l-4.7 4.5" stroke="#4285F4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5 16.5 17.8 14.3" stroke="#34A853" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M13.2 6.5 10.8 17.5" stroke="#34A853" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function GoogleSkillsLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <path d="M16.9 10.2A5.2 5.2 0 0 0 7.1 9.6" stroke="#EA4335" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M7.1 9.6A4.1 4.1 0 0 0 6.8 17.7H11" stroke="#4285F4" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 17.7h6.3a3.8 3.8 0 0 0 .4-7.5" stroke="#34A853" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M16.9 10.2a3.8 3.8 0 0 1 3.7 2.8" stroke="#FBBC05" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
      <circle cx="7.4" cy="7.6" r="1.45" fill="#ffffff" />
      <path d="M6.1 10.3h2.6v7.6H6.1v-7.6ZM10.4 10.3h2.5v1.05c.38-.66 1.24-1.28 2.48-1.28 2.15 0 3.02 1.38 3.02 3.55v4.28h-2.6v-3.78c0-1.08-.39-1.82-1.36-1.82-.74 0-1.18.5-1.38.98-.07.17-.09.42-.09.66v3.96h-2.57v-7.6Z" fill="#ffffff" />
    </svg>
  );
}

function ThreadsLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-slate-900 dark:fill-slate-100" aria-hidden="true">
      <path d="M16.4 11.2c-.1-.05-.2-.1-.31-.14-.18-3.36-2.02-5.28-5.1-5.3h-.05c-1.84 0-3.38.79-4.33 2.22l1.69 1.16c.7-1.07 1.81-1.3 2.63-1.3h.03c1.01.01 1.77.3 2.26.87.36.42.6.99.72 1.73a9.1 9.1 0 0 0-2.6-.16c-2.61.15-4.29 1.67-4.18 3.79.06 1.07.59 2 1.5 2.61.77.51 1.77.76 2.8.71 1.36-.08 2.43-.59 3.18-1.54.57-.72.93-1.66 1.09-2.83.65.39 1.14.91 1.4 1.53.46 1.07.49 2.82-.95 4.26-1.26 1.26-2.78 1.81-5.07 1.83-2.54-.02-4.46-.83-5.71-2.42-1.17-1.49-1.78-3.63-1.8-6.37.02-2.74.63-4.88 1.8-6.37 1.25-1.59 3.17-2.4 5.71-2.42 2.56.02 4.51.84 5.8 2.44.64.79 1.11 1.77 1.42 2.93l1.98-.53c-.37-1.42-.97-2.65-1.78-3.68C17.07 2.09 14.62 1.02 11.46 1h-.02c-3.16.02-5.58 1.09-7.19 3.18-1.44 1.87-2.19 4.46-2.21 7.72v.02c.02 3.26.77 5.85 2.21 7.72 1.61 2.09 4.03 3.16 7.19 3.18h.02c2.83-.02 4.83-.76 6.49-2.42 2.18-2.18 2.12-4.91 1.4-6.59-.52-1.21-1.51-2.19-2.95-2.61Zm-4.9 4.3c-1.14.06-2.32-.45-2.38-1.53-.04-.81.58-1.71 2.45-1.82.22-.01.43-.02.63-.02.68 0 1.32.07 1.9.19-.21 2.68-1.48 3.11-2.6 3.18Z" />
    </svg>
  );
}

function InstagramLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ig-contact-grad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEDA75" />
          <stop offset="30%" stopColor="#FA7E1E" />
          <stop offset="60%" stopColor="#D62976" />
          <stop offset="85%" stopColor="#962FBF" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-contact-grad)" />
      <rect x="6" y="6" width="12" height="12" rx="3.6" stroke="#ffffff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.8" stroke="#ffffff" strokeWidth="1.8" />
      <circle cx="15.8" cy="8.2" r="1" fill="#ffffff" />
    </svg>
  );
}

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-slate-900 dark:fill-slate-100" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

function FacebookLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1877F2" />
      <path
        fill="#ffffff"
        d="M15.4 12.9l.44-2.88h-2.76V8.15c0-.79.39-1.56 1.62-1.56h1.26V4.14s-1.14-.2-2.23-.2c-2.27 0-3.76 1.38-3.76 3.88v2.2H7.45v2.88h2.52v6.95a10.2 10.2 0 0 0 3.11 0V12.9h2.32Z"
      />
    </svg>
  );
}

function VerticalChannelRow({ tile }: { tile: ChannelTile }) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.a
      href={tile.href}
      target={tile.external ? '_blank' : undefined}
      rel={tile.external ? 'noopener noreferrer' : undefined}
      title={tile.title ?? tile.label}
      aria-label={tile.title ? `${tile.label}: ${tile.title}` : tile.label}
      whileHover={prefersReduced ? undefined : { x: 4 }}
      whileTap={prefersReduced ? undefined : { scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      className="group/row flex items-center justify-between gap-3 py-3 px-2.5 -mx-2.5 rounded-xl hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
    >
      <span className="flex items-center gap-3.5 min-w-0">
        <span className="flex items-center justify-center w-8 h-8 shrink-0 transition-transform duration-200 group-hover/row:scale-110">
          {tile.icon}
        </span>
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover/row:text-cyan-700 dark:group-hover/row:text-cyan-300 transition-colors truncate">
          {tile.label}
        </span>
      </span>

      {tile.title && (
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate max-w-[200px] shrink-0">
          {tile.title}
        </span>
      )}
    </motion.a>
  );
}

export function ContactFooterSection({
  profile,
  socialLinks,
  sectionBios,
}: ContactFooterSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resultState, setResultState] = useState<'idle' | 'saved' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const { directTiles, profileRow1, profileRow2 } = useMemo(() => {
    const findUrl = (platform: string, fallback: string): string => {
      const fromLive = socialLinks.find((s) => s.platform.toLowerCase() === platform)?.url;
      const fromBase = VERIFIED_SOCIAL_LINKS.find((s) => s.platform === platform)?.url;
      return sanitizeUrl(fromLive) || sanitizeUrl(fallback) || sanitizeUrl(fromBase) || '#contact';
    };

    const direct: ChannelTile[] = [
      {
        key: 'email',
        label: 'Email',
        href: `mailto:${profile.email}`,
        title: profile.email,
        icon: <EmailLogo />,
        hoverBorder: 'hover:border-cyan-500/75 dark:hover:border-cyan-400/75',
      },
      {
        key: 'whatsapp',
        label: 'WhatsApp',
        href: profile.whatsapp
          ? `https://wa.me/88${profile.whatsapp.replace(/\D/g, '')}`
          : findUrl('whatsapp', ''),
        title: profile.whatsapp || 'WhatsApp',
        icon: <WhatsAppLogo />,
        hoverBorder: 'hover:border-emerald-500/75 dark:hover:border-emerald-400/75',
        external: true,
      },
      {
        key: 'telegram',
        label: 'Telegram',
        href: profile.telegram
          ? `https://t.me/+88${profile.telegram.replace(/\D/g, '')}`
          : findUrl('telegram', ''),
        title: profile.telegram || 'Telegram',
        icon: <TelegramLogo />,
        hoverBorder: 'hover:border-sky-500/75 dark:hover:border-sky-400/75',
        external: true,
      },
    ];

    const row1: ChannelTile[] = [
      {
        key: 'github',
        label: 'GitHub',
        href: findUrl('github', profile.githubUrl),
        icon: <GitHubLogo />,
        hoverBorder: 'hover:border-slate-500 dark:hover:border-slate-400',
        external: true,
      },
      {
        key: 'credly',
        label: 'Credly',
        href: findUrl('credly', profile.credlyUrl),
        icon: <CredlyLogo />,
        hoverBorder: 'hover:border-orange-500/75 dark:hover:border-orange-400/75',
        external: true,
      },
      {
        key: 'google_developer',
        label: 'Google Developer',
        href: findUrl('google_developer', profile.googleDeveloperUrl),
        icon: <GoogleDeveloperLogo />,
        hoverBorder: 'hover:border-blue-500/75 dark:hover:border-blue-400/75',
        external: true,
      },
      {
        key: 'google_skills',
        label: 'Google Skills',
        href: findUrl('google_skills', profile.googleSkillsUrl),
        icon: <GoogleSkillsLogo />,
        hoverBorder: 'hover:border-sky-500/75 dark:hover:border-sky-400/75',
        external: true,
      },
    ];

    const row2: ChannelTile[] = [
      {
        key: 'linkedin',
        label: 'LinkedIn',
        href: findUrl('linkedin', profile.linkedinUrl),
        icon: <LinkedInLogo />,
        hoverBorder: 'hover:border-blue-600/75 dark:hover:border-blue-400/75',
        external: true,
      },
      {
        key: 'threads',
        label: 'Threads',
        href: findUrl('threads', ''),
        icon: <ThreadsLogo />,
        hoverBorder: 'hover:border-slate-500 dark:hover:border-slate-400',
        external: true,
      },
      {
        key: 'instagram',
        label: 'Instagram',
        href: findUrl('instagram', ''),
        icon: <InstagramLogo />,
        hoverBorder: 'hover:border-pink-500/75 dark:hover:border-pink-400/75',
        external: true,
      },
      {
        key: 'x',
        label: 'X',
        href: findUrl('x', ''),
        icon: <XLogo />,
        hoverBorder: 'hover:border-slate-500 dark:hover:border-slate-400',
        external: true,
      },
      {
        key: 'facebook',
        label: 'Facebook',
        href: findUrl('facebook', ''),
        icon: <FacebookLogo />,
        hoverBorder: 'hover:border-blue-600/75 dark:hover:border-blue-400/75',
        external: true,
      },
    ];

    return { directTiles: direct, profileRow1: row1, profileRow2: row2 };
  }, [profile, socialLinks]);

  const buildMailtoHref = () => {
    const sub = encodeURIComponent(subject || 'Portfolio Inquiry');
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    return `mailto:${profile.email}?subject=${sub}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !email.trim() || !subject.trim() || message.trim().length < 5) {
      setErrorMsg('Please complete all fields (message must be at least 5 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setResultState('saved');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setResultState('error');
      setErrorMsg(
        'Could not save directly to the private inbox right now. Please use the email button below to send via your mail client.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        id="contact"
        className="band-contact py-20 lg:py-28 border-t border-slate-400/30 dark:border-slate-700/50"
      >
        <ScrollStage className="max-w-7xl mx-auto px-6 space-y-12">
          <ScrollHeadline className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Contact
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {sectionBios?.contactBio || DEFAULT_SECTION_BIOS.contactBio}
            </p>
          </ScrollHeadline>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left column: Two distinct vertical channel boxes */}
            <DirectionalReveal direction="left" className="lg:col-span-5 space-y-6">
              {/* Box 1: Direct Contact (vertical stack: Email, WhatsApp, Telegram) */}
              <SpotlightCard className="surface-card rounded-2xl">
                <div className="relative z-20 p-5 sm:p-6 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 pb-1">
                    Direct Contact
                  </h3>
                  <div className="flex flex-col divide-y divide-slate-200/70 dark:divide-slate-800/75">
                    {directTiles.map((tile) => (
                      <VerticalChannelRow key={tile.key} tile={tile} />
                    ))}
                  </div>
                </div>
              </SpotlightCard>

              {/* Box 2: Profiles & Social Channels (vertical stack) */}
              <SpotlightCard className="surface-card rounded-2xl">
                <div className="relative z-20 p-5 sm:p-6 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 pb-1">
                    Profiles &amp; Social Channels
                  </h3>
                  <div className="flex flex-col divide-y divide-slate-200/70 dark:divide-slate-800/75">
                    {[...profileRow1, ...profileRow2].map((tile) => (
                      <VerticalChannelRow key={tile.key} tile={tile} />
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </DirectionalReveal>

            {/* Right column: Send a Message form aligned alongside boxes under Contact header */}
            <DirectionalReveal direction="right" delay={0.08} className="lg:col-span-7 flex">
              <SpotlightCard className="surface-card rounded-2xl w-full flex flex-col">
                <form onSubmit={handleSubmit} className="relative z-20 p-6 sm:p-8 flex-1 flex flex-col gap-5">
                  <div className="flex items-start gap-3">
                    <MessageSquare className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                        Send a Message
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Messages are stored privately for the site owner&apos;s inbox. You can also launch your email client directly below.
                      </p>
                    </div>
                  </div>

                  {resultState === 'saved' && (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5 text-sm text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">Message recorded in the private inbox.</p>
                        <p className="text-xs mt-0.5 opacity-90">
                          Note: No automated email server is attached — use &ldquo;Open in Email Client&rdquo; below if you also want to email directly.
                        </p>
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{errorMsg}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={120}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="surface-input w-full px-3.5 py-2 text-sm rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={180}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="surface-input w-full px-3.5 py-2 text-sm rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      maxLength={200}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="surface-input w-full px-3.5 py-2 text-sm rounded-lg"
                    />
                  </div>

                  <div className="flex-1 flex flex-col">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={6}
                      minLength={5}
                      maxLength={4000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="surface-input w-full flex-1 min-h-[160px] px-3.5 py-2 text-sm rounded-lg resize-y"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950 transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Saving...' : 'Submit Message'}</span>
                    </button>

                    <a
                      href={buildMailtoHref()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-500/45 dark:border-slate-700 bg-[#d8d8d8] hover:bg-[#cbcbcb] dark:bg-transparent text-slate-900 dark:text-slate-100 hover:border-cyan-600/70 transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Open in Email Client</span>
                    </a>
                  </div>
                </form>
              </SpotlightCard>
            </DirectionalReveal>
          </div>
        </ScrollStage>
      </section>

      <footer className="band-footer py-9">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-200">
          <p>© {new Date().getFullYear()} {profile.fullName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>Designed &amp; developed by {profile.fullName}</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-slate-200 hover:text-cyan-300 transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
