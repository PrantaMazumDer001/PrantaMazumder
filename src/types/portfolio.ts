export type ContentStatus = 'draft' | 'published' | 'archived';

export type PublicationType =
  | 'conference'
  | 'journal'
  | 'workshop'
  | 'book_chapter'
  | 'technical_report'
  | 'preprint';

export type CredentialSource = 'credly' | 'google_skills' | 'google_developer' | 'manual' | 'others';
export type CredentialKind = 'badge' | 'certificate';
export type CertificateSubtype =
  | 'Course Certificate'
  | 'Professional Certification'
  | 'Workshop & Training'
  | 'Academic & Honour'
  | 'Other Certificate';
export type SkillSource =
  | 'credly'
  | 'google_skills'
  | 'google_developer'
  | 'researchgate'
  | 'cisco'
  | 'manual';
export type ProgressStatus = 'completed' | 'in_progress' | 'planned';
export type ResearchProjectStatus = 'ongoing' | 'completed' | 'proposal' | 'archived';
export type ExperienceKind = 'conference' | 'research' | 'engineering' | 'milestone' | 'education';
export type MediaCategory =
  | 'profile'
  | 'certificate'
  | 'badge'
  | 'paper'
  | 'project'
  | 'diagram'
  | 'cv'
  | 'other';

export type PresentWorkCategory =
  | 'Ongoing Research'
  | 'Research & Development'
  | 'Technical Projects'
  | 'Web Development & Digital Creations'
  | 'Professional Development'
  | 'Upcoming Publications';

export type PresentWorkStatus =
  | 'Researching'
  | 'In Development'
  | 'Experimenting'
  | 'Learning'
  | 'In Progress'
  | 'Completed'
  | 'On Hold'
  | 'Upcoming'
  | 'Planning'
  | 'Designing'
  | 'Testing'
  | 'Maintaining';

export interface BaseRecord {
  id: string;
  status: ContentStatus;
  isVisible: boolean;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProfileSettings {
  fullName: string;
  heroHeadingLine1: string;
  heroHeadingLine2: string;
  heroIntro: string;
  professionalTitle: string;
  heroDescription: string;
  profileImageUrl: string;
  logoImageUrl?: string;
  heroImageUrl?: string;
  cvUrl: string;
  cvLabel: string;
  aboutIntro: string;
  aboutAcademic: string;
  aboutResearchInterests: string[];
  aboutTechnicalInterests: string[];
  aboutGoals: string;
  email: string;
  whatsapp: string;
  telegram: string;
  location: string;
  githubUrl: string;
  credlyUrl: string;
  credlySkillsUrl: string;
  googleSkillsUrl: string;
  googleDeveloperUrl: string;
  researchGateUrl?: string;
  orcidUrl?: string;
  googleScholarUrl?: string;
  linkedinUrl: string;
}

export interface AppearanceSettings {
  defaultTheme: 'dark' | 'light';
  showCredentialsSection: boolean;
  showLearningPathsSection: boolean;
  showPresentWorksSection: boolean;
  showResearchProjectsSection: boolean;
  showAchievementsSection: boolean;
}

export interface SeoSettings {
  siteTitle: string;
  metaDescription: string;
  keywords: string[];
  ogImageUrl: string;
  canonicalUrl: string;
}

export interface SectionBiosSettings {
  credentialsBio: string;
  badgesBio: string;
  certificatesBio: string;
  exploringEyebrow: string;
  exploringBio: string;
  researchBio: string;
  projectsBio: string;
  researchProjectsBio: string;
  webDevProjectsBio: string;
  otherProjectsBio: string;
  journeyBio: string;
  academicJourneyBio: string;
  professionalJourneyBio: string;
  achievementsBio: string;
  contactBio: string;
}

export interface FilterOptionItem {
  key: string;
  label: string;
  keywords?: string[];
}

export interface FilterSettings {
  badgeSources: FilterOptionItem[];
  certificateSources: FilterOptionItem[];
  credentialIssuers: FilterOptionItem[];
  credentialCategories: FilterOptionItem[];
  certificateTypes: FilterOptionItem[];
  presentWorkCategories: FilterOptionItem[];
  publicationTypes: FilterOptionItem[];
  publicationShowYearFilter: boolean;
  publicationShowDomainFilter: boolean;
  publicationShowPublisherFilter: boolean;
  researchProjectCategories: FilterOptionItem[];
  webDevCategories: FilterOptionItem[];
  otherProjectCategories: FilterOptionItem[];
}

export interface Publication extends BaseRecord {
  title: string;
  publicationType: PublicationType;
  authors?: string[];
  affiliations?: string;
  abstract?: string;
  keywords?: string[];
  researchDomain?: string;
  venueName?: string;
  venueAcronym?: string;
  conferenceLocation?: string;
  conferenceDates?: string;
  presentationType?: string;
  proceedingsInfo?: string;
  publisher?: string;
  publicationYear?: number | null;
  publicationDate?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  issnIsbn?: string;
  indexing?: string;
  publicationUrl?: string;
  pdfUrl?: string;
  pdfStoragePath?: string;
  allowPublicPdfDownload?: boolean;
  supplementaryUrl?: string;
  coverImageUrl?: string;
  apaCitation?: string;
  ieeeCitation?: string;
  bibtex?: string;
  relatedProjectIds?: string[];
  relatedTopics?: string[];
  featured?: boolean;
  seoDescription?: string;
}

export interface Credential extends BaseRecord {
  title: string;
  issuer: string;
  category: string;
  source: CredentialSource;
  credentialKind?: CredentialKind;
  certificateType?: CertificateSubtype;
  issueDate?: string;
  expirationDate?: string;
  credentialId?: string;
  verificationUrl?: string;
  downloadUrl?: string;
  imageUrl?: string;
  storagePath?: string;
  description?: string;
  verified?: boolean;
  skills?: string[];
  relatedProjectIds?: string[];
}

export interface Skill extends BaseRecord {
  name: string;
  category: string;
  description?: string;
  kindNote?: string;
  source?: SkillSource;
  sourceUrl?: string;
  relatedCredentialIds?: string[];
  relatedProjectIds?: string[];
}

export interface LearningPath extends BaseRecord {
  title: string;
  provider: string;
  progressStatus: ProgressStatus;
  startDate?: string;
  completedDate?: string;
  profileUrl?: string;
  description?: string;
}

export interface ResearchProject extends BaseRecord {
  title: string;
  subtitle?: string;
  researchQuestion?: string;
  problemStatement?: string;
  methodology?: string;
  domain?: string;
  concepts?: string[];
  technologies?: string[];
  projectStatus: ResearchProjectStatus;
  diagramUrl?: string;
  documentationUrl?: string;
  summary?: string;
  relatedPublicationIds?: string[];
}

export type ProjectSectionType = 'research' | 'web_dev' | 'other';

export interface Project extends BaseRecord {
  title: string;
  summary?: string;
  caseStudy?: string;
  category?: string;
  projectType?: ProjectSectionType;
  projectStatus?: string;
  projectYear?: string;
  isWebDev?: boolean;
  thumbnailUrl?: string;
  galleryUrls?: string[];
  technologies?: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  documentationUrl?: string;
  relatedPublicationIds?: string[];
  featured?: boolean;
}

export interface PresentWork extends BaseRecord {
  title: string;
  subtitle?: string;
  description: string;
  category: PresentWorkCategory;
  workStatus: PresentWorkStatus;
  researchDomains?: string[];
  technologies?: string[];
  startDate?: string;
  lastUpdated?: string;
  expectedCompletionDate?: string;
  progressDescription?: string;
  currentMilestone?: string;
  progressPercentage?: number | null;
  objectives?: string;
  methodology?: string;
  mathematicalFormulation?: string;
  evaluationNotes?: string;
  datasetInfo?: string;
  thumbnailUrl?: string;
  coverImageUrl?: string;
  diagramUrl?: string;
  screenshotUrls?: string[];
  videoUrl?: string;
  githubUrl?: string;
  demoUrl?: string;
  documentationUrl?: string;
  paperUrl?: string;
  relatedPublicationIds?: string[];
  relatedCredentialIds?: string[];
  relatedProjectIds?: string[];
  featured?: boolean;
}

export interface Education extends BaseRecord {
  degree: string;
  institution: string;
  period?: string;
  result?: string;
  state?: string;
  description?: string;
}

export interface Experience extends BaseRecord {
  title: string;
  organization: string;
  kind: ExperienceKind;
  dateLabel?: string;
  location?: string;
  description?: string;
  url?: string;
}

export interface Achievement extends BaseRecord {
  title: string;
  issuer?: string;
  dateLabel?: string;
  description?: string;
  url?: string;
}

export interface SocialLink extends BaseRecord {
  platform: string;
  label: string;
  url: string;
  handle?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  createdAt?: unknown;
}

export interface MediaAsset {
  id: string;
  name: string;
  category: MediaCategory;
  url: string;
  storagePath?: string;
  mimeType?: string;
  sizeBytes?: number;
  isPublic: boolean;
  altText?: string;
  createdAt?: unknown;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  summary: string;
  actorEmail: string;
  createdAt?: unknown;
}

export interface PortfolioSnapshot {
  profile: ProfileSettings;
  appearance: AppearanceSettings;
  seo: SeoSettings;
  filters: FilterSettings;
  sectionBios: SectionBiosSettings;
  skills: Skill[];
  credentials: Credential[];
  learningPaths: LearningPath[];
  presentWorks: PresentWork[];
  publications: Publication[];
  researchProjects: ResearchProject[];
  projects: Project[];
  education: Education[];
  experience: Experience[];
  achievements: Achievement[];
  socialLinks: SocialLink[];
}
