import { CheckCircle2, Clock, ExternalLink, ListChecks } from 'lucide-react';
import type { LearningPath, ProgressStatus } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { DirectionalReveal, ScrollHeadline, ScrollStage, SpotlightCard, cycleDirection } from '../common/ScrollStage';

const STATUS_META: Record<ProgressStatus, { label: string; heading: string }> = {
  completed: { label: 'Completed', heading: 'Completed Learning Paths' },
  in_progress: { label: 'In Progress', heading: 'Started / In Progress' },
  planned: { label: 'Planned', heading: 'Planned Learning' },
};

export function LearningPathsSection({ learningPaths }: { learningPaths: LearningPath[] }) {
  const completed = learningPaths.filter((l) => l.progressStatus === 'completed');
  const inProgress = learningPaths.filter((l) => l.progressStatus === 'in_progress');
  const planned = learningPaths.filter((l) => l.progressStatus === 'planned');

  const groups: Array<[ProgressStatus, LearningPath[]]> = [
    ['completed', completed],
    ['in_progress', inProgress],
    ['planned', planned],
  ].filter(([, list]) => (list as LearningPath[]).length > 0) as Array<[ProgressStatus, LearningPath[]]>;

  return (
    <section
      id="learning-paths"
      className="band-learning py-20 lg:py-24 border-t border-slate-400/25 dark:border-slate-700/45"
    >
      <ScrollStage className="max-w-7xl mx-auto px-6">
        <ScrollHeadline className="mb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Professional Development
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Continuous Google Skills and technical learning paths — clearly distinguishing completed paths from active certifications currently in progress.
          </p>
        </ScrollHeadline>

        <div className="space-y-10">
          {groups.map(([status, items]) => {
            const Icon = status === 'completed' ? CheckCircle2 : status === 'in_progress' ? Clock : ListChecks;
            const iconColor =
              status === 'completed'
                ? 'text-emerald-600 dark:text-emerald-400'
                : status === 'in_progress'
                  ? 'text-cyan-600 dark:text-cyan-400'
                  : 'text-violet-600 dark:text-violet-400';

            return (
              <div key={status}>
                <div className="flex items-center gap-2 mb-4">
                  <Icon className={`w-4 h-4 ${iconColor}`} />
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {STATUS_META[status].heading}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    ({items.length})
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map((item, idx) => {
                    const url = sanitizeUrl(item.profileUrl);
                    return (
                      <DirectionalReveal
                        key={item.id}
                        direction={cycleDirection(idx)}
                        delay={Math.min((idx % 3) * 0.06, 0.18)}
                      >
                        <SpotlightCard className="surface-card rounded-2xl p-5 flex flex-col h-full">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <span>{item.provider}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span
                            className={
                              status === 'completed'
                                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                                : status === 'in_progress'
                                  ? 'text-cyan-700 dark:text-cyan-400 font-medium'
                                  : 'text-violet-700 dark:text-violet-400 font-medium'
                            }
                          >
                            {STATUS_META[status].label}
                          </span>
                        </p>
                        <h4 className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                          {item.title}
                        </h4>
                        <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums space-y-0.5">
                          {item.startDate && <p>Started: {item.startDate}</p>}
                          {item.completedDate && <p>Completed: {item.completedDate}</p>}
                        </div>
                        {item.description && (
                          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {item.description}
                          </p>
                        )}
                        {url && (
                          <div className="mt-auto pt-4">
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-700 dark:text-cyan-400 hover:underline"
                            >
                              <span>View Profile</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                        </SpotlightCard>
                      </DirectionalReveal>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollStage>
    </section>
  );
}
