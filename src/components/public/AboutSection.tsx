import { motion, useReducedMotion } from 'framer-motion';
import { Award, Code2, ExternalLink, GraduationCap } from 'lucide-react';
import { VERIFIED_ASSETS } from '../../data/verifiedAssets';
import type { ProfileSettings } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { SafeImage } from '../common/SafeImage';
import { ScrollAperture, ScrollFloat, ScrollStage } from '../common/ScrollStage';

export function AboutSection({ profile }: { profile: ProfileSettings }) {
  const prefersReduced = useReducedMotion();
  const profileImg = sanitizeUrl(profile.profileImageUrl) || VERIFIED_ASSETS.profilePortrait;

  return (
    <section id="about" className="band-about py-20 lg:py-28 border-t border-slate-400/25 dark:border-slate-700/45">
      <ScrollStage className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Portrait slides from left */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -56, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.16 }}
            transition={{ type: 'spring', stiffness: 170, damping: 22 }}
            className="lg:col-span-4"
          >
            <ScrollFloat offset={22}>
              <ScrollAperture className="aspect-square max-w-sm rounded-2xl border border-slate-400/60 dark:border-slate-700 bg-[#dfdfdf] dark:bg-[#18253d] shadow-xl">
                <SafeImage
                  src={profileImg}
                  alt={`Portrait of ${profile.fullName}`}
                  fallbackLabel={profile.fullName}
                  className="w-full h-full object-cover object-top"
                />
              </ScrollAperture>
            </ScrollFloat>
            <div className="mt-4 space-y-1 text-sm">
              <p className="font-semibold text-slate-900 dark:text-slate-100">{profile.fullName}</p>
              <p className="text-slate-600 dark:text-slate-400">{profile.location}</p>
              <div className="pt-3 flex flex-col gap-2.5 max-w-sm">
                {sanitizeUrl(profile.googleDeveloperUrl) && (
                  <a
                    href={sanitizeUrl(profile.googleDeveloperUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-400/60 dark:border-slate-700/80 bg-[#dfdfdf] dark:bg-[#18253d]/90 hover:bg-[#d0d0d0] hover:border-cyan-600/70 dark:hover:border-cyan-400/60 shadow-sm hover:shadow-md hover:shadow-cyan-500/10 px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-cyan-500/12 dark:bg-cyan-400/15 border border-cyan-500/20 flex items-center justify-center text-cyan-700 dark:text-cyan-300 shrink-0 group-hover:scale-105 transition-transform">
                        <Code2 className="w-4 h-4" strokeWidth={1.9} />
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition-colors truncate">
                        Google Developer Profile
                      </span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 shrink-0 transition-colors" />
                  </a>
                )}
                {sanitizeUrl(profile.credlyUrl) && (
                  <a
                    href={sanitizeUrl(profile.credlyUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-400/60 dark:border-slate-700/80 bg-[#dfdfdf] dark:bg-[#18253d]/90 hover:bg-[#d0d0d0] hover:border-violet-600/70 dark:hover:border-violet-400/60 shadow-sm hover:shadow-md hover:shadow-violet-500/10 px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-violet-500/12 dark:bg-violet-400/15 border border-violet-500/20 flex items-center justify-center text-violet-700 dark:text-violet-300 shrink-0 group-hover:scale-105 transition-transform">
                        <Award className="w-4 h-4" strokeWidth={1.9} />
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors truncate">
                        Credly Profile
                      </span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-violet-600 dark:group-hover:text-violet-400 shrink-0 transition-colors" />
                  </a>
                )}
                {sanitizeUrl(profile.googleSkillsUrl) && (
                  <a
                    href={sanitizeUrl(profile.googleSkillsUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-400/60 dark:border-slate-700/80 bg-[#dfdfdf] dark:bg-[#18253d]/90 hover:bg-[#d0d0d0] hover:border-sky-600/70 dark:hover:border-sky-400/60 shadow-sm hover:shadow-md hover:shadow-sky-500/10 px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-sky-500/12 dark:bg-sky-400/15 border border-sky-500/20 flex items-center justify-center text-sky-700 dark:text-sky-300 shrink-0 group-hover:scale-105 transition-transform">
                        <GraduationCap className="w-4 h-4" strokeWidth={1.9} />
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors truncate">
                        Google Skills Profile
                      </span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0 transition-colors" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>

          {/* Biography & Interests slides from right */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 56, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.16 }}
            transition={{ type: 'spring', stiffness: 170, damping: 22, delay: 0.06 }}
            className="lg:col-span-8 space-y-8"
          >
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                About Me
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-2xl">
                {profile.aboutIntro}
              </p>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400 max-w-2xl">
                {profile.aboutAcademic}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-200 dark:border-slate-800/80">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  Research Interests
                </h3>
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {profile.aboutResearchInterests.map((interest, idx) => (
                    <span key={interest}>
                      <span className="text-slate-800 dark:text-slate-200">{interest}</span>
                      {idx < profile.aboutResearchInterests.length - 1 && (
                        <span className="mx-2 text-slate-400 dark:text-slate-600" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    Technical Focus
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {profile.aboutTechnicalInterests.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    Professional Direction
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {profile.aboutGoals}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </ScrollStage>
    </section>
  );
}
