import { ExternalLink, FlaskConical } from 'lucide-react';
import { useState } from 'react';
import { VERIFIED_ASSETS } from '../../data/verifiedAssets';
import type { Publication, ResearchProject } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { Modal } from '../common/Modal';
import { SafeImage } from '../common/SafeImage';
import { DirectionalReveal, ScrollAperture, ScrollHeadline, ScrollStage, SpotlightCard } from '../common/ScrollStage';
import { AcademicProfileButtons } from './AcademicProfileButtons';

interface ResearchProjectsSectionProps {
  researchProjects: ResearchProject[];
  publications: Publication[];
  researchGateUrl?: string;
  orcidUrl?: string;
  googleScholarUrl?: string;
}

const STATUS_LABEL: Record<ResearchProject['projectStatus'], string> = {
  ongoing: 'Ongoing Research',
  completed: 'Completed Research',
  proposal: 'Research Proposal',
  archived: 'Archived',
};

export function ResearchProjectsSection({
  researchProjects,
  publications,
  researchGateUrl,
  orcidUrl,
  googleScholarUrl,
}: ResearchProjectsSectionProps) {
  const [active, setActive] = useState<ResearchProject | null>(null);

  if (researchProjects.length === 0) return null;

  return (
    <section
      id="research-projects"
      className="band-rprojects py-20 lg:py-28 border-t border-slate-400/25 dark:border-slate-700/45"
    >
      <ScrollStage className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col gap-6 mb-10">
          <ScrollHeadline>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Research Projects
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              Ongoing and exploratory research initiatives — kept clearly distinct from peer-reviewed published papers.
            </p>
          </ScrollHeadline>

          <AcademicProfileButtons
            researchGateUrl={researchGateUrl}
            orcidUrl={orcidUrl}
            googleScholarUrl={googleScholarUrl}
            align="start"
          />
        </div>

        <div className="space-y-6">
          {researchProjects.map((rp, idx) => {
            const img = sanitizeUrl(rp.diagramUrl) || (rp.id === 'rp-qr-statelock' ? VERIFIED_ASSETS.projectQrStateLock : null);
            const relatedPubs = publications.filter((p) => rp.relatedPublicationIds?.includes(p.id));
            return (
              <DirectionalReveal
                key={rp.id}
                direction={idx % 2 === 0 ? 'left' : 'right'}
                delay={0.05}
              >
                <SpotlightCard className="surface-card rounded-2xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 bg-[#0B1120] min-h-[240px]">
                    <ScrollAperture className="w-full h-full">
                      <SafeImage
                        src={img}
                        alt={`${rp.title} research architecture visualization`}
                        fallbackLabel={rp.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </ScrollAperture>
                  </div>
                  <div className="relative z-20 lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <FlaskConical className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                    <span className="font-medium text-violet-700 dark:text-violet-400">
                      {STATUS_LABEL[rp.projectStatus]}
                    </span>
                    {rp.domain && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{rp.domain}</span>
                      </>
                    )}
                  </p>

                  <h3 className="mt-2.5 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
                    {rp.title}
                  </h3>

                  {rp.subtitle && (
                    <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                      &ldquo;{rp.subtitle}&rdquo;
                    </p>
                  )}

                  {rp.summary && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {rp.summary}
                    </p>
                  )}

                  {rp.concepts && rp.concepts.length > 0 && (
                    <p className="mt-4 text-xs leading-6 text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-900 dark:text-slate-200">Core concepts:</strong>{' '}
                      {rp.concepts.join(' · ')}
                    </p>
                  )}

                  {relatedPubs.length > 0 && (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Linked publications: {relatedPubs.map((p) => p.title).join(', ')}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActive(rp)}
                      className="px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950 hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Inspect Research Brief
                    </button>
                    {sanitizeUrl(rp.documentationUrl) && (
                      <a
                        href={sanitizeUrl(rp.documentationUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-cyan-500/60"
                      >
                        <span>Documentation</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
                </SpotlightCard>
              </DirectionalReveal>
            );
          })}
        </div>
      </ScrollStage>

        <Modal
          open={Boolean(active)}
          onClose={() => setActive(null)}
          title={active?.title ?? ''}
          subtitle={active ? `${STATUS_LABEL[active.projectStatus]}${active.domain ? ` · ${active.domain}` : ''}` : undefined}
          maxWidthClass="max-w-2xl"
        >
          {active && (
            <div className="space-y-5 text-sm">
              {active.subtitle && (
                <p className="font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  {active.subtitle}
                </p>
              )}
              {active.researchQuestion && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Research Question
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{active.researchQuestion}</p>
                </div>
              )}
              {active.problemStatement && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Problem Statement
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{active.problemStatement}</p>
                </div>
              )}
              {active.methodology && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Methodology
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{active.methodology}</p>
                </div>
              )}
              {active.concepts && active.concepts.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Research Concepts
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300">{active.concepts.join(' · ')}</p>
                </div>
              )}
            </div>
          )}
        </Modal>
    </section>
  );
}
