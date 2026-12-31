import { ArrowLeft, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_OWNER_EMAIL } from '../../firebase';

export function AdminAuthGate({ children }: { children: ReactNode }) {
  const { user, authReady, isAdmin, authError, signInWithGoogle, logout } = useAuth();

  useEffect(() => {
    document.title = 'Pranta Mazumder';
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-secondary)] text-sm">
        Verifying authentication session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <div className="w-full max-w-md surface-card rounded-2xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold">Pranta Mazumder</h1>
              <p className="text-xs text-[var(--text-secondary)]">Authorized portfolio owner access only</p>
            </div>
          </div>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Sign in with the authorized Google account (<span className="font-mono text-xs">{ADMIN_OWNER_EMAIL}</span>) to manage publications, credentials, projects, media, and site settings. Public registration is disabled.
          </p>

          {authError && (
            <div className="p-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-2.5 px-4 text-sm font-medium rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950 transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>

          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-cyan-600 dark:hover:text-cyan-400">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to portfolio</span>
            </Link>
            <span>Owner access enforced by Firestore Rules</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <div className="w-full max-w-md surface-card rounded-2xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-6 h-6" />
            <h1 className="font-display text-xl font-semibold">Access Restricted</h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            You are signed in as <span className="font-mono text-xs">{user.email}</span>, which is not authorized to administer this portfolio. Only the verified owner account can perform administrative actions.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
            <Link
              to="/"
              className="px-4 py-2 text-sm font-medium rounded-lg border border-[var(--border-subtle)] hover:border-cyan-500/60"
            >
              View Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
