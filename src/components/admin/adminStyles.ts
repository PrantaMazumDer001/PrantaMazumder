export const inputCls =
  'w-full px-3 py-2 text-sm rounded-lg border border-slate-700/45 dark:border-slate-700 bg-[#9a9a9a] dark:bg-[#0B1120] text-slate-950 dark:text-slate-100 placeholder:text-slate-700 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:bg-[#a6a6a6] dark:focus:bg-[#0B1120]';

export const labelCls = 'block text-xs font-medium text-slate-900 dark:text-slate-300 mb-1.5';

export const btnPrimaryCls =
  'inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer';

export const btnSecondaryCls =
  'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-700/45 dark:border-slate-700 bg-[#969696] hover:bg-[#8a8a8a] dark:bg-[#172033] dark:hover:bg-[#1f2b44] text-slate-950 dark:text-slate-100 hover:border-cyan-600/70 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer';

export const btnDangerCls =
  'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer';

export function statusTextColor(status: string): string {
  if (status === 'published' || status === 'completed') return 'text-emerald-700 dark:text-emerald-400';
  if (status === 'draft' || status === 'in_progress') return 'text-amber-700 dark:text-amber-400';
  return 'text-slate-500 dark:text-slate-400';
}
