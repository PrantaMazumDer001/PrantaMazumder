import { MotionConfig } from 'framer-motion';
import { ComingSoonProvider } from '../components/common/ComingSoonModal';
import { ScrollDisciplineRibbon, ScrollProgressBar } from '../components/common/ScrollStage';
import { AboutSection } from '../components/public/AboutSection';
import { ContactFooterSection } from '../components/public/ContactFooterSection';
import { CredentialsSection } from '../components/public/CredentialsSection';
import { FeaturedProjectsSection } from '../components/public/FeaturedProjectsSection';
import { HeroSection } from '../components/public/HeroSection';
import { JourneyEducationSection } from '../components/public/JourneyEducationSection';
import { KeynoteShowcaseSection } from '../components/public/KeynoteShowcaseSection';
import { Navbar } from '../components/public/Navbar';
import { PresentWorksSection } from '../components/public/PresentWorksSection';
import { PublicationsSection } from '../components/public/PublicationsSection';
import { SkillsSection } from '../components/public/SkillsSection';
import { usePortfolio } from '../context/PortfolioContext';

export function PortfolioPage() {
  const { data } = usePortfolio();

  return (
    <MotionConfig reducedMotion="user">
      <ComingSoonProvider>
        <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
          <Navbar profile={data.profile} />
          <ScrollProgressBar />
          <main>
            <HeroSection profile={data.profile} />
            <ScrollDisciplineRibbon />
            <KeynoteShowcaseSection />
            <AboutSection profile={data.profile} />
            <SkillsSection
              skills={data.skills}
              credentials={data.credentials}
              projects={data.projects}
              profile={data.profile}
            />
            {data.appearance.showCredentialsSection && (
              <CredentialsSection
                credentials={data.credentials}
                filters={data.filters}
                sectionBios={data.sectionBios}
              />
            )}
            {data.appearance.showPresentWorksSection !== false && (
              <PresentWorksSection
                presentWorks={data.presentWorks}
                projects={data.projects}
                publications={data.publications}
                credentials={data.credentials}
                filters={data.filters}
                sectionBios={data.sectionBios}
              />
            )}
            <PublicationsSection
              publications={data.publications}
              projects={data.projects}
              filters={data.filters}
              sectionBios={data.sectionBios}
              researchGateUrl={data.profile.researchGateUrl}
              orcidUrl={data.profile.orcidUrl}
              googleScholarUrl={data.profile.googleScholarUrl}
            />
            <FeaturedProjectsSection
              projects={data.projects}
              researchProjects={data.researchProjects}
              publications={data.publications}
              researchGateUrl={data.profile.researchGateUrl}
              orcidUrl={data.profile.orcidUrl}
              googleScholarUrl={data.profile.googleScholarUrl}
              showResearchProjects={data.appearance.showResearchProjectsSection}
              filters={data.filters}
              sectionBios={data.sectionBios}
            />
            <JourneyEducationSection
              experience={data.experience}
              education={data.education}
              achievements={data.achievements}
              showAchievements={data.appearance.showAchievementsSection}
              sectionBios={data.sectionBios}
            />
            <ContactFooterSection
              profile={data.profile}
              socialLinks={data.socialLinks}
              sectionBios={data.sectionBios}
            />
          </main>
        </div>
      </ComingSoonProvider>
    </MotionConfig>
  );
}
