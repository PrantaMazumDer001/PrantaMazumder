import { Clock } from 'lucide-react';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Modal } from './Modal';

interface ComingSoonPayload {
  title: string;
  message: string;
}

interface ComingSoonContextValue {
  showComingSoon: (title: string, message?: string) => void;
}

const ComingSoonContext = createContext<ComingSoonContextValue>({
  showComingSoon: () => undefined,
});

export function useComingSoon() {
  return useContext(ComingSoonContext);
}

export function ComingSoonProvider({ children }: { children: ReactNode }) {
  const [payload, setPayload] = useState<ComingSoonPayload | null>(null);

  const showComingSoon = useCallback((title: string, message?: string) => {
    setPayload({
      title,
      message:
        message ??
        'This item has not been added yet. It will be updated and available here soon.',
    });
  }, []);

  return (
    <ComingSoonContext.Provider value={{ showComingSoon }}>
      {children}
      <Modal
        open={Boolean(payload)}
        onClose={() => setPayload(null)}
        title={payload?.title ?? 'Coming Soon'}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-5 text-sm">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0 text-cyan-600 dark:text-cyan-400">
              <Clock className="w-5 h-5" strokeWidth={1.7} />
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5">
              {payload?.message}
            </p>
          </div>
          <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setPayload(null)}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950 transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      </Modal>
    </ComingSoonContext.Provider>
  );
}
