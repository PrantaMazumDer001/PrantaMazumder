import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { VERIFIED_ASSETS } from '../../data/verifiedAssets';
import type { ProfileSettings } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { SafeImage } from '../common/SafeImage';

const NAV_LINKS = [
  { id: 'about', label: 'About', mobileLabel: 'About' },
  { id: 'credentials', label: 'Credentials', mobileLabel: 'Credentials' },
  { id: 'present-works', label: 'Exploring', mobileLabel: 'Exploring' },
  { id: 'research', label: 'Research & Publications', mobileLabel: 'Research & Publications' },
  { id: 'projects', label: 'Projects', mobileLabel: 'Projects' },
  { id: 'journey', label: 'Professional & Academic Journey', mobileLabel: 'Professional & Academic Journey' },
];

export function Navbar({ profile }: { profile: ProfileSettings }) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const logoSrc =
    sanitizeUrl(profile.logoImageUrl) ||
    sanitizeUrl(profile.profileImageUrl) ||
    VERIFIED_ASSETS.profilePortrait;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transform-gpu will-change-transform transition-shadow duration-200 ${
        scrolled ? 'glass-nav' : 'glass-nav-top'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 xl:px-6 h-16 flex items-center justify-between gap-4 xl:gap-6">
        {/* Zone 1: Round brand avatar + Single-line name */}
        <button
          type="button"
          onClick={() => scrollTo('home')}
          className="inline-flex items-center gap-2.5 font-display text-base xl:text-lg font-semibold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-full pr-1"
        >
          <span className="w-8 h-8 xl:w-9 xl:h-9 rounded-full overflow-hidden border border-cyan-400/50 bg-slate-800 shrink-0">
            <SafeImage
              src={logoSrc}
              alt={`${profile.fullName} brand logo`}
              fallbackLabel={profile.fullName.slice(0, 1)}
              className="w-full h-full object-cover object-top"
            />
          </span>
          <span>{profile.fullName}</span>
        </button>

        {/* Zone 2: full single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollTo(link.id)}
              className="relative py-1 text-[13px] xl:text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm"
            >
              {link.label}
              <span className="absolute left-0 right-0 bottom-0 h-px bg-cyan-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-200" />
            </button>
          ))}
        </nav>

        {/* Zone 3: Theme switch + single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 text-slate-100 shadow-sm hover:border-cyan-400/70 transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg border border-white/20 text-slate-100 cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            aria-label="Mobile navigation"
            className="lg:hidden bg-[var(--surface-chrome)] border-b border-white/15 px-6 py-4 space-y-1 shadow-xl"
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollTo(link.id)}
                className="w-full text-left py-2.5 text-sm font-medium text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                {link.mobileLabel}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="w-full mt-2 py-2.5 px-4 text-sm font-medium rounded-lg bg-cyan-400 text-slate-950 cursor-pointer"
            >
              Contact
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
