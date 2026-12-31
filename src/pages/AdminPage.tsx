import {
  Award,
  BookMarked,
  Briefcase,
  Code2,
  Database,
  ExternalLink,
  FileBadge2,
  FileImage,
  FileUp,
  FlaskConical,
  FolderKanban,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Moon,
  Palette,
  Shield,
  SlidersHorizontal,
  Sun,
  Trophy,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import { btnSecondaryCls } from '../components/admin/adminStyles';
import { CredentialImportPanel } from '../components/admin/CredentialImportPanel';
import { CredentialManager } from '../components/admin/CredentialManager';
import { FilterManager } from '../components/admin/FilterManager';
import { GenericRecordManager, type FieldSpec } from '../components/admin/GenericRecordManager';
import {
  AccountSecurityPanel,
  BackupAndExportPanel,
  ContactMessagesPanel,
  MediaLibraryPanel,
} from '../components/admin/InboxMediaBackupPanel';
import { JourneyManager } from '../components/admin/JourneyManager';
import { PresentWorksManager } from '../components/admin/PresentWorksManager';
import { ProfileSettingsManager } from '../components/admin/ProfileSettingsManager';
import { PublicationManager } from '../components/admin/PublicationManager';
import { SectionBioEditor } from '../components/admin/SectionBioEditor';
import { classifyProjectSection, isWebDevProject } from '../components/public/FeaturedProjectsSection';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useTheme } from '../context/ThemeContext';
import {
  DEFAULT_APPEARANCE,
  DEFAULT_FILTERS,
  DEFAULT_PROFILE,
  DEFAULT_SECTION_BIOS,
  DEFAULT_SEO,
  SKILL_CATEGORIES,
  WEB_DEV_CATEGORIES,
} from '../data/verifiedBaseline';
import {
  fetchAdminCollection,
  fetchSiteSetting,
  isLegacyEducationSeed,
  isLegacyExperienceSeed,
  syncJourneyRecordsToFirestore,
} from '../services/firestoreService';
import type {
  Achievement,
  ActivityLog,
  AppearanceSettings,
  ContactMessage,
  Credential,
  Education,
  Experience,
  FilterSettings,
  MediaAsset,
  PresentWork,
  ProfileSettings,
  Project,
  Publication,
  ResearchProject,
  SectionBiosSettings,
  SeoSettings,
  Skill,
  SocialLink,
} from '../types/portfolio';
import { formatTimestamp } from '../utils/safeUrl';

type ModuleId =
  | 'overview'
  | 'personal'
  | 'about'
  | 'contact'
  | 'present_works'
  | 'skills'
  | 'credentials_overview'
  | 'credentials'
  | 'manual_certificates'
  | 'credential_import'
  | 'publications'
  | 'research_projects'
  | 'projects'
  | 'web_dev'
  | 'other_projects'
  | 'journey_manager'
  | 'education'
  | 'experience'
  | 'achievements'
  | 'social'
  | 'messages'
  | 'media'
  | 'filters'
  | 'appearance'
  | 'seo'
  | 'backup'
  | 'security';

interface SidebarEntry {
  id: ModuleId;
  label: string;
  group: string;
  icon: typeof LayoutDashboard;
}

const SIDEBAR_MODULES: SidebarEntry[] = [
  { id: 'overview', label: 'Overview', group: 'Dashboard', icon: LayoutDashboard },
  { id: 'personal', label: 'Personal & Hero Info', group: 'Hero & Personal', icon: User },
  { id: 'about', label: 'About Section & Bio', group: 'About Section', icon: UserCheck },
  { id: 'credentials_overview', label: 'Overview & Bios', group: 'Credential Section', icon: Award },
  { id: 'credentials', label: 'Badges (Credly & Cloud)', group: 'Credential Section', icon: Award },
  { id: 'manual_certificates', label: 'Certificates Vault', group: 'Credential Section', icon: FileBadge2 },
  { id: 'skills', label: 'Technical Skills', group: 'Credential Section', icon: Code2 },
  { id: 'credential_import', label: 'Credential Import', group: 'Credential Section', icon: FileUp },
  { id: 'present_works', label: 'Overview, Bio & Works', group: 'Exploring Section', icon: Layers },
  { id: 'publications', label: 'Bio & Publications', group: 'Research & Publication Section', icon: BookMarked },
  { id: 'projects', label: 'Overview & All Bios', group: 'Project Section', icon: FolderKanban },
  { id: 'research_projects', label: 'Research Projects', group: 'Project Section', icon: FlaskConical },
  { id: 'web_dev', label: 'Web Dev Projects', group: 'Project Section', icon: Globe },
  { id: 'other_projects', label: 'Other Projects', group: 'Project Section', icon: FolderKanban },
  { id: 'journey_manager', label: 'Overview & All Bios', group: 'Professional & Academic Journey', icon: GraduationCap },
  { id: 'education', label: 'Academic Journey', group: 'Professional & Academic Journey', icon: GraduationCap },
  { id: 'experience', label: 'Professional Journey', group: 'Professional & Academic Journey', icon: Briefcase },
  { id: 'achievements', label: 'Achievements', group: 'Professional & Academic Journey', icon: Trophy },
  { id: 'contact', label: 'Bio, Contact & Links', group: 'Contact', icon: Mail },
  { id: 'social', label: 'Social Links', group: 'Contact', icon: Link2 },
  { id: 'messages', label: 'Contact Messages', group: 'Contact', icon: Mail },
  { id: 'media', label: 'Media Library', group: 'Site Settings', icon: FileImage },
  { id: 'filters', label: 'Filter Management', group: 'Site Settings', icon: SlidersHorizontal },
  { id: 'appearance', label: 'Website Appearance', group: 'Site Settings', icon: Palette },
  { id: 'seo', label: 'SEO Settings', group: 'Site Settings', icon: Globe },
  { id: 'backup', label: 'Backup & Export', group: 'Site Settings', icon: Database },
  { id: 'security', label: 'Account & Security', group: 'Site Settings', icon: Shield },
];

const SIDEBAR_GROUPS = [...new Set(SIDEBAR_MODULES.map((m) => m.group))];

const SKILL_FIELDS: FieldSpec[] = [
  { key: 'name', label: 'Skill Name', type: 'text', required: true },
  { key: 'category', label: 'Category', type: 'select', required: true, options: SKILL_CATEGORIES.map((c) => ({ value: c, label: c })) },
  {
    key: 'source',
    label: 'Verification Source',
    type: 'select',
    options: [
      { value: 'credly', label: 'Credly Skills Inventory' },
      { value: 'google_skills', label: 'Google Skills' },
      { value: 'google_developer', label: 'Google Developer Profile' },
      { value: 'cisco', label: 'Cisco Networking Academy' },
      { value: 'researchgate', label: 'ResearchGate Public Profile' },
      { value: 'manual', label: 'Manual' },
    ],
  },
  { key: 'sourceUrl', label: 'Source / Verification URL (optional)', type: 'text', placeholder: 'https://www.credly.com/users/pranta-mazumder/skills' },
  { key: 'kindNote', label: 'Classification Note (optional)', type: 'text', placeholder: 'e.g., Markup Language (not a programming language)', fullWidth: true },
  { key: 'description', label: 'Description', type: 'textarea', fullWidth: true },
];

const LEARNING_FIELDS: FieldSpec[] = [
  { key: 'title', label: 'Learning Path Title', type: 'text', required: true, fullWidth: true },
  { key: 'provider', label: 'Provider', type: 'text', required: true },
  {
    key: 'progressStatus',
    label: 'Progress Status',
    type: 'select',
    required: true,
    options: [
      { value: 'completed', label: 'Completed' },
      { value: 'in_progress', label: 'In Progress' },
      { value: 'planned', label: 'Planned' },
    ],
  },
  { key: 'startDate', label: 'Start Date', type: 'text', placeholder: 'e.g., June 20, 2025' },
  { key: 'completedDate', label: 'Completed Date (if finished)', type: 'text' },
  { key: 'profileUrl', label: 'Profile URL', type: 'text', fullWidth: true },
  { key: 'description', label: 'Description', type: 'textarea', fullWidth: true },
];

const RESEARCH_PROJ_FIELDS: FieldSpec[] = [
  { key: 'title', label: 'Title', type: 'text', required: true, fullWidth: true },
  { key: 'subtitle', label: 'Full Research Title / Subtitle', type: 'text', fullWidth: true },
  { key: 'domain', label: 'Research Domain', type: 'text' },
  {
    key: 'projectStatus',
    label: 'Research Status',
    type: 'select',
    options: [
      { value: 'ongoing', label: 'Ongoing' },
      { value: 'completed', label: 'Completed' },
      { value: 'proposal', label: 'Proposal' },
      { value: 'archived', label: 'Archived' },
    ],
  },
  { key: 'summary', label: 'Summary', type: 'textarea', fullWidth: true },
  { key: 'researchQuestion', label: 'Research Question', type: 'textarea', fullWidth: true },
  { key: 'problemStatement', label: 'Problem Statement', type: 'textarea', fullWidth: true },
  { key: 'methodology', label: 'Methodology', type: 'textarea', fullWidth: true },
  { key: 'concepts', label: 'Research Concepts (comma-separated)', type: 'list', fullWidth: true },
  { key: 'technologies', label: 'Technologies (comma-separated)', type: 'list', fullWidth: true },
  { key: 'diagramUrl', label: 'Architecture Diagram', type: 'uploadImage', mediaCategory: 'diagram', fullWidth: true },
  { key: 'documentationUrl', label: 'Documentation URL', type: 'text', fullWidth: true },
];

const PROJECT_FIELDS: FieldSpec[] = [
  { key: 'title', label: 'Project Title', type: 'text', required: true, fullWidth: true },
  {
    key: 'projectType',
    label: 'Project Section Track',
    type: 'select',
    options: [
      { value: 'research', label: 'Research Project' },
      { value: 'web_dev', label: 'Web Development Project' },
      { value: 'other', label: 'Other Project' },
    ],
  },
  { key: 'category', label: 'Category', type: 'text', placeholder: 'e.g., AI Security & DevSecOps' },
  { key: 'projectYear', label: 'Development Year', type: 'text', placeholder: 'e.g., 2026' },
  { key: 'projectStatus', label: 'Project Status Label', type: 'text', placeholder: 'e.g., Active Project' },
  { key: 'summary', label: 'Short Description', type: 'textarea', fullWidth: true },
  { key: 'caseStudy', label: 'Detailed Case Study', type: 'textarea', fullWidth: true },
  { key: 'technologies', label: 'Tech Stack (comma-separated)', type: 'list', fullWidth: true },
  { key: 'thumbnailUrl', label: 'Cover / Thumbnail Image', type: 'uploadImage', mediaCategory: 'project', fullWidth: true },
  { key: 'galleryUrls', label: 'Screenshot URLs (comma-separated)', type: 'list', fullWidth: true },
  { key: 'githubUrl', label: 'GitHub Repository URL', type: 'text' },
  { key: 'liveDemoUrl', label: 'Live Website / Demo URL', type: 'text' },
  { key: 'documentationUrl', label: 'Documentation URL', type: 'text', fullWidth: true },
  { key: 'featured', label: 'Featured Project', type: 'checkbox' },
];

const WEB_DEV_PROJECT_FIELDS: FieldSpec[] = [
  { key: 'title', label: 'Project Title', type: 'text', required: true, fullWidth: true },
  {
    key: 'category',
    label: 'Web Development Category',
    type: 'select',
    required: true,
    options: WEB_DEV_CATEGORIES.map((c) => ({ value: c, label: c })),
  },
  { key: 'projectYear', label: 'Development Year', type: 'text', placeholder: 'e.g., 2026' },
  { key: 'projectStatus', label: 'Project Status Label', type: 'text', placeholder: 'e.g., Live / In Development' },
  { key: 'summary', label: 'Short Description', type: 'textarea', fullWidth: true },
  { key: 'caseStudy', label: 'Detailed Case Study', type: 'textarea', fullWidth: true },
  { key: 'technologies', label: 'Technology Stack (comma-separated)', type: 'list', fullWidth: true },
  { key: 'thumbnailUrl', label: 'Cover Image', type: 'uploadImage', mediaCategory: 'project', fullWidth: true },
  { key: 'galleryUrls', label: 'Screenshots (comma-separated URLs)', type: 'list', fullWidth: true },
  { key: 'liveDemoUrl', label: 'Live Website URL', type: 'text' },
  { key: 'githubUrl', label: 'GitHub Repository URL', type: 'text' },
  { key: 'documentationUrl', label: 'Documentation URL', type: 'text', fullWidth: true },
  { key: 'isWebDev', label: 'List under Web Development Projects', type: 'checkbox' },
  { key: 'featured', label: 'Highlight as Featured', type: 'checkbox' },
];

const ACHIEVEMENT_FIELDS: FieldSpec[] = [
  { key: 'title', label: 'Achievement Title', type: 'text', required: true, fullWidth: true },
  { key: 'issuer', label: 'Issuing Body', type: 'text' },
  { key: 'dateLabel', label: 'Date', type: 'text' },
  { key: 'url', label: 'Reference URL', type: 'text', fullWidth: true },
  { key: 'description', label: 'Description', type: 'textarea', fullWidth: true },
];

const SOCIAL_FIELDS: FieldSpec[] = [
  { key: 'platform', label: 'Platform Key', type: 'text', required: true, placeholder: 'github, linkedin, x...' },
  { key: 'label', label: 'Display Label', type: 'text', required: true },
  { key: 'handle', label: 'Handle / Value', type: 'text' },
  { key: 'url', label: 'URL', type: 'text', required: true, fullWidth: true },
];

function AdminWorkspace() {
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { data: publicData, refreshPublicData } = usePortfolio();

  const [active, setActive] = useState<ModuleId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [journeySyncError, setJourneySyncError] = useState('');
  const didAutoSyncJourneyRef = useRef(false);

  const [profile, setProfile] = useState<ProfileSettings>(publicData.profile);
  const [appearance, setAppearance] = useState<AppearanceSettings>(publicData.appearance);
  const [seo, setSeo] = useState<SeoSettings>(publicData.seo);
  const [filters, setFilters] = useState<FilterSettings>(publicData.filters);
  const [sectionBios, setSectionBios] = useState<SectionBiosSettings>(
    publicData.sectionBios ?? DEFAULT_SECTION_BIOS
  );
  const [publications, setPublications] = useState<Publication[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [presentWorks, setPresentWorks] = useState<PresentWork[]>([]);
  const [researchProjects, setResearchProjects] = useState<ResearchProject[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [
        p,
        a,
        s,
        f,
        sb,
        pubs,
        creds,
        sks,
        pws,
        rps,
        projs,
        edus,
        exps,
        achs,
        socs,
        msgs,
        meds,
        actLogs,
      ] = await Promise.all([
        fetchSiteSetting<ProfileSettings>('profile'),
        fetchSiteSetting<AppearanceSettings>('appearance'),
        fetchSiteSetting<SeoSettings>('seo'),
        fetchSiteSetting<FilterSettings>('filters'),
        fetchSiteSetting<SectionBiosSettings>('sectionBios'),
        fetchAdminCollection<Publication>('publications'),
        fetchAdminCollection<Credential>('credentials'),
        fetchAdminCollection<Skill>('skills'),
        fetchAdminCollection<PresentWork>('presentWorks'),
        fetchAdminCollection<ResearchProject>('researchProjects'),
        fetchAdminCollection<Project>('projects'),
        fetchAdminCollection<Education>('education'),
        fetchAdminCollection<Experience>('experience'),
        fetchAdminCollection<Achievement>('achievements'),
        fetchAdminCollection<SocialLink>('socialLinks'),
        fetchAdminCollection<ContactMessage>('contactMessages'),
        fetchAdminCollection<MediaAsset>('media'),
        fetchAdminCollection<ActivityLog>('activityLogs', 25),
      ]);
      if (p) setProfile({ ...DEFAULT_PROFILE, ...p });
      if (a) setAppearance({ ...DEFAULT_APPEARANCE, ...a });
      if (s) setSeo({ ...DEFAULT_SEO, ...s });
      if (f) setFilters({ ...DEFAULT_FILTERS, ...f });
      if (sb) setSectionBios({ ...DEFAULT_SECTION_BIOS, ...sb });
      setPublications(pubs);
      setCredentials(creds);
      setSkills(sks);
      setPresentWorks(pws);
      setResearchProjects(rps);
      setProjects(projs);

      let resolvedEdus = edus;
      let resolvedExps = exps;
      const needsAcademicSync = isLegacyEducationSeed(edus);
      const needsProfessionalSync = isLegacyExperienceSeed(exps);

      if (!didAutoSyncJourneyRef.current && (needsAcademicSync || needsProfessionalSync)) {
        didAutoSyncJourneyRef.current = true;
        try {
          setJourneySyncError('');
          const synced = await syncJourneyRecordsToFirestore(edus, exps, {
            syncAcademic: needsAcademicSync,
            syncProfessional: needsProfessionalSync,
          });
          if (needsAcademicSync) resolvedEdus = synced.education;
          if (needsProfessionalSync) resolvedExps = synced.experience;
          void refreshPublicData();
        } catch (syncErr) {
          console.error('Journey auto-sync failed:', syncErr);
          setJourneySyncError(
            syncErr instanceof Error ? syncErr.message : 'Unable to sync Journey records to Firestore.'
          );
        }
      }

      setEducation(resolvedEdus);
      setExperience(resolvedExps);
      setAchievements(achs);
      setSocialLinks(socs);
      setMessages(msgs);
      setMedia(meds);
      setLogs(actLogs);
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  }, [refreshPublicData]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const refreshBoth = async () => {
    await Promise.all([loadAll(), refreshPublicData()]);
  };

  const webDevFields = useMemo<FieldSpec[]>(() => {
    const categoryOptions =
      filters.webDevCategories.length > 0
        ? filters.webDevCategories.map((c) => ({ value: c.key, label: c.label }))
        : WEB_DEV_CATEGORIES.map((c) => ({ value: c, label: c }));
    return WEB_DEV_PROJECT_FIELDS.map((field) =>
      field.key === 'category' ? { ...field, options: categoryOptions } : field
    );
  }, [filters.webDevCategories]);

  const activeLabel = SIDEBAR_MODULES.find((m) => m.id === active)?.label ?? 'Overview';

  const stats = [
    { label: 'Present Works', value: presentWorks.length },
    { label: 'Published Papers', value: publications.filter((p) => p.status === 'published').length },
    { label: 'Draft Papers', value: publications.filter((p) => p.status === 'draft').length },
    { label: 'Research Projects (Briefs)', value: researchProjects.length },
    { label: 'Portfolio Projects', value: projects.length },
    { label: 'Web Dev Projects', value: projects.filter(isWebDevProject).length },
    { label: 'Other Projects', value: projects.filter((p) => classifyProjectSection(p) === 'other').length },
    { label: 'Credentials', value: credentials.length },
    { label: 'Credly Badges', value: credentials.filter((c) => c.source === 'credly').length },
    { label: 'Total Skills', value: skills.length },
    { label: 'Credly Skills', value: skills.filter((s) => s.source === 'credly').length },
    { label: 'Academic Journey', value: education.length },
    { label: 'Professional Journey', value: experience.length },
    { label: 'Unread Messages', value: messages.filter((m) => m.status === 'new').length },
  ];

  useEffect(() => {
    document.title = 'Pranta Mazumder';
  }, []);

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-slate-500/35 dark:border-slate-800 bg-[#dcdcdc] dark:bg-[#0E1525] h-screen sticky top-0">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <span className="font-display font-semibold text-sm tracking-tight truncate">
            Pranta Mazumder
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-4">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group} className="space-y-0.5">
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group}
              </p>
              {SIDEBAR_MODULES.filter((m) => m.group === group).map((m) => {
                const Icon = m.icon;
                const isActive = active === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActive(m.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer text-left ${
                      isActive
                        ? 'bg-cyan-600/12 dark:bg-cyan-400/15 text-cyan-800 dark:text-cyan-300'
                        : 'text-slate-700 dark:text-slate-400 hover:bg-[#cbcbcb] dark:hover:bg-slate-800/60 hover:text-slate-950 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{m.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
          <p className="px-2 truncate text-slate-500 font-mono">{user?.email}</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-[#cbcbcb] dark:hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[85vw] bg-[#dcdcdc] dark:bg-[#0E1525] border-r border-slate-500/35 dark:border-slate-800 flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="font-display font-semibold text-sm">Pranta Mazumder</span>
              <button type="button" onClick={() => setSidebarOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-4">
              {SIDEBAR_GROUPS.map((group) => (
                <div key={group} className="space-y-0.5">
                  <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {group}
                  </p>
                  {SIDEBAR_MODULES.filter((m) => m.group === group).map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setActive(m.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg text-left cursor-pointer ${
                          active === m.id
                            ? 'bg-cyan-600/12 dark:bg-cyan-400/15 text-cyan-800 dark:text-cyan-300'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-500/35 dark:border-slate-800 bg-[#d8d8d8]/95 dark:bg-[#0B1120]/85 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <p className="text-sm font-medium truncate">
              <span className="text-slate-500">Pranta Mazumder / </span>
              <span>{activeLabel}</span>
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link to="/" className={btnSecondaryCls}>
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Public Site</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {loading && active === 'overview' ? (
            <p className="text-sm text-slate-500">Loading Firestore records...</p>
          ) : (
            <>
              {active === 'overview' && (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="font-display text-2xl font-semibold">Dashboard Overview</h1>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Live counts directly from Firestore — zero invented metrics.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setActive('present_works')} className={btnSecondaryCls}>
                        Present Works
                      </button>
                      <button type="button" onClick={() => setActive('credentials')} className={btnSecondaryCls}>
                        Credly Badges
                      </button>
                      <button type="button" onClick={() => setActive('publications')} className={btnSecondaryCls}>
                        Publications
                      </button>
                      <button type="button" onClick={() => setActive('journey_manager')} className={btnSecondaryCls}>
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Journey Timeline</span>
                      </button>
                      <button type="button" onClick={() => setActive('filters')} className={btnSecondaryCls}>
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Manage Filters</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {stats.map((s) => (
                      <div key={s.label} className="surface-card rounded-xl p-4">
                        <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
                        <p className="mt-1 font-display text-2xl font-semibold tabular-nums">
                          {s.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="surface-card rounded-xl p-5 space-y-3">
                    <h2 className="text-sm font-semibold">Recent Activity</h2>
                    {logs.length === 0 ? (
                      <p className="text-xs text-slate-500">No admin changes logged yet. Any edit or publish action appears here.</p>
                    ) : (
                      <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-xs">
                        {logs.map((l) => (
                          <li key={l.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                            <span>
                              <strong className="capitalize">{l.action}</strong> · {l.summary}
                            </span>
                            <span className="text-slate-500 tabular-nums">{formatTimestamp(l.createdAt)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {active === 'personal' && (
                <ProfileSettingsManager mode="personal" profile={profile} appearance={appearance} seo={seo} onSaved={refreshBoth} />
              )}
              {active === 'about' && (
                <ProfileSettingsManager mode="about" profile={profile} appearance={appearance} seo={seo} onSaved={refreshBoth} />
              )}
              {active === 'contact' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Contact Section — Editable Bio"
                    subtitle="Edit the short bio text shown right underneath the Contact heading on the public website."
                    sectionBios={sectionBios}
                    fields={[
                      {
                        key: 'contactBio',
                        label: 'Contact Section Bio',
                        rows: 3,
                        placeholder:
                          'Reach out regarding cybersecurity research collaboration, DevSecOps engineering, or academic inquiries.',
                      },
                    ]}
                    onSaved={refreshBoth}
                  />
                  <ProfileSettingsManager mode="contact" profile={profile} appearance={appearance} seo={seo} onSaved={refreshBoth} />
                </div>
              )}
              {active === 'filters' && (
                <FilterManager filters={filters} onSaved={refreshBoth} />
              )}
              {active === 'appearance' && (
                <ProfileSettingsManager mode="appearance" profile={profile} appearance={appearance} seo={seo} onSaved={refreshBoth} />
              )}
              {active === 'seo' && (
                <ProfileSettingsManager mode="seo" profile={profile} appearance={appearance} seo={seo} onSaved={refreshBoth} />
              )}

              {active === 'present_works' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Exploring Section — Eyebrow & Bio"
                    subtitle="Edit the heading label and intro bio displayed above Currently Exploring & Building."
                    sectionBios={sectionBios}
                    fields={[
                      { key: 'exploringEyebrow', label: 'Section Small Label', type: 'input', placeholder: 'Present Works & Active Research' },
                      { key: 'exploringBio', label: 'Exploring Section Bio', rows: 3 },
                    ]}
                    onSaved={refreshBoth}
                  />
                  <PresentWorksManager
                    presentWorks={presentWorks}
                    credentials={credentials}
                    projects={projects}
                    publications={publications}
                    filters={filters}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'publications' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Research & Publications Section Bio"
                    subtitle="Edit the intro bio displayed under Research & Publications."
                    sectionBios={sectionBios}
                    fields={[
                      { key: 'researchBio', label: 'Research & Publications Bio', rows: 3 },
                    ]}
                    onSaved={refreshBoth}
                  />
                  <PublicationManager publications={publications} projects={projects} onRefresh={refreshBoth} />
                </div>
              )}
              {active === 'credentials_overview' && (
                <div className="space-y-6">
                  <div className="surface-card rounded-2xl p-6 space-y-4">
                    <div>
                      <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
                        Credential Section
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Manage the main Credentials bio plus the Badges and Certificates subsection bios, or jump straight into each subsection below.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setActive('credentials')} className={btnSecondaryCls}>
                        <Award className="w-3.5 h-3.5" />
                        <span>Badges ({credentials.filter((c) => c.credentialKind !== 'certificate').length})</span>
                      </button>
                      <button type="button" onClick={() => setActive('manual_certificates')} className={btnSecondaryCls}>
                        <FileBadge2 className="w-3.5 h-3.5" />
                        <span>Certificates ({credentials.filter((c) => c.credentialKind === 'certificate').length})</span>
                      </button>
                      <button type="button" onClick={() => setActive('skills')} className={btnSecondaryCls}>
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Technical Skills ({skills.length})</span>
                      </button>
                    </div>
                  </div>
                  <SectionBioEditor
                    title="Credentials Section & Subsections Bios"
                    subtitle="Edit the main Credentials bio along with the short bios under Badges and Certificates."
                    sectionBios={sectionBios}
                    fields={[
                      { key: 'credentialsBio', label: 'Main Credentials & Certifications Bio', rows: 3 },
                      { key: 'badgesBio', label: 'Badges Subsection Bio', rows: 2 },
                      { key: 'certificatesBio', label: 'Certificates Subsection Bio', rows: 2 },
                    ]}
                    onSaved={refreshBoth}
                  />
                </div>
              )}
              {active === 'credentials' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Badges Subsection Bio"
                    subtitle="Shown centered beneath the Badges heading inside Credentials & Certifications."
                    sectionBios={sectionBios}
                    fields={[{ key: 'badgesBio', label: 'Badges Short Bio', rows: 2 }]}
                    onSaved={refreshBoth}
                  />
                  <CredentialManager
                    key="all-creds"
                    credentials={credentials}
                    researchProjects={researchProjects}
                    filters={filters}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'manual_certificates' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Certificates Subsection Bio"
                    subtitle="Shown centered beneath the Certificates heading inside Credentials & Certifications."
                    sectionBios={sectionBios}
                    fields={[{ key: 'certificatesBio', label: 'Certificates Short Bio', rows: 2 }]}
                    onSaved={refreshBoth}
                  />
                  <CredentialManager
                    key="manual-creds"
                    credentials={credentials}
                    researchProjects={researchProjects}
                    filters={filters}
                    onRefresh={refreshBoth}
                    manualOnly
                  />
                </div>
              )}
              {active === 'credential_import' && (
                <CredentialImportPanel credentials={credentials} onRefresh={refreshBoth} />
              )}
              {active === 'skills' && (
                <GenericRecordManager<Skill>
                  title="Technical Skills Manager"
                  description="Manage your verified Credly skills and additional domain expertise without fabricated proficiency scores."
                  collectionName="skills"
                  records={skills}
                  fields={SKILL_FIELDS}
                  primaryField="name"
                  secondaryField="category"
                  defaultValues={{ category: SKILL_CATEGORIES[0], source: 'credly' }}
                  onRefresh={refreshBoth}
                />
              )}
              {active === 'research_projects' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Research Projects Subsection Bio"
                    subtitle="Shown centered beneath the Research Projects heading under Projects."
                    sectionBios={sectionBios}
                    fields={[{ key: 'researchProjectsBio', label: 'Research Projects Short Bio', rows: 2 }]}
                    onSaved={refreshBoth}
                  />
                  <GenericRecordManager<ResearchProject>
                    title="Research Projects"
                    description="Manage ongoing research initiatives separately from published papers."
                    collectionName="researchProjects"
                    records={researchProjects}
                    fields={RESEARCH_PROJ_FIELDS}
                    primaryField="title"
                    secondaryField="projectStatus"
                    defaultValues={{ projectStatus: 'ongoing' }}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'projects' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Projects Section & Subsections Bios"
                    subtitle="Edit the main Projects intro bio and the short bios under Research Projects, Web Development Projects, and Other Projects."
                    sectionBios={sectionBios}
                    fields={[
                      { key: 'projectsBio', label: 'Main Projects Section Bio', rows: 3 },
                      { key: 'researchProjectsBio', label: 'Research Projects Subsection Bio', rows: 2 },
                      { key: 'webDevProjectsBio', label: 'Web Development Projects Subsection Bio', rows: 2 },
                      { key: 'otherProjectsBio', label: 'Other Projects Subsection Bio', rows: 2 },
                    ]}
                    onSaved={refreshBoth}
                  />
                  <GenericRecordManager<Project>
                    title="All Projects (Research, Web Dev & Other)"
                    description="Manage projects and assign each to Research Projects, Web Development Projects, or Other Projects under the unified Projects section."
                    collectionName="projects"
                    records={projects}
                    fields={PROJECT_FIELDS}
                    primaryField="title"
                    secondaryField="category"
                    defaultValues={{ projectType: 'other', featured: true }}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'web_dev' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Web Development Projects Subsection Bio"
                    subtitle="Shown centered beneath the Web Development Projects heading under Projects."
                    sectionBios={sectionBios}
                    fields={[{ key: 'webDevProjectsBio', label: 'Web Development Projects Short Bio', rows: 2 }]}
                    onSaved={refreshBoth}
                  />
                  <GenericRecordManager<Project>
                    title="Web Development Projects"
                    description="Stored in the shared projects collection and displayed directly inside the Web Development Projects subsection."
                    collectionName="projects"
                    records={projects.filter(isWebDevProject)}
                    fields={webDevFields}
                    primaryField="title"
                    secondaryField="category"
                    defaultValues={{
                      category: filters.webDevCategories[0]?.key ?? WEB_DEV_CATEGORIES[0],
                      projectType: 'web_dev',
                      isWebDev: true,
                      featured: false,
                    }}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'other_projects' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Other Projects Subsection Bio"
                    subtitle="Shown centered beneath the Other Projects heading under Projects."
                    sectionBios={sectionBios}
                    fields={[{ key: 'otherProjectsBio', label: 'Other Projects Short Bio', rows: 2 }]}
                    onSaved={refreshBoth}
                  />
                  <GenericRecordManager<Project>
                    title="Other Projects"
                    description="Stored in the shared projects collection and displayed directly inside the Other Projects subsection."
                    collectionName="projects"
                    records={projects.filter((p) => classifyProjectSection(p) === 'other')}
                    fields={PROJECT_FIELDS}
                    primaryField="title"
                    secondaryField="category"
                    defaultValues={{ projectType: 'other', featured: false }}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'journey_manager' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Professional & Academic Journey — All Bios"
                    subtitle="Edit the main Journey intro bio and the short bios for Academic Journey, Professional Journey, and Achievements."
                    sectionBios={sectionBios}
                    fields={[
                      { key: 'journeyBio', label: 'Main Journey Section Bio', rows: 3 },
                      { key: 'academicJourneyBio', label: 'Academic Journey Subsection Bio', rows: 2 },
                      { key: 'professionalJourneyBio', label: 'Professional Journey Subsection Bio', rows: 2 },
                      { key: 'achievementsBio', label: 'Achievements Subsection Bio', rows: 2 },
                    ]}
                    onSaved={refreshBoth}
                  />
                  <JourneyManager
                    key="journey-combined"
                    education={education}
                    experience={experience}
                    achievements={achievements}
                    autoSyncError={journeySyncError}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'education' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Academic Journey Subsection Bio"
                    subtitle="Shown directly beneath the Academic Journey heading."
                    sectionBios={sectionBios}
                    fields={[{ key: 'academicJourneyBio', label: 'Academic Journey Short Bio', rows: 2 }]}
                    onSaved={refreshBoth}
                  />
                  <JourneyManager
                    key="journey-academic-only"
                    education={education}
                    experience={experience}
                    achievements={achievements}
                    initialTab="academic"
                    autoSyncError={journeySyncError}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'experience' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Professional Journey Subsection Bio"
                    subtitle="Shown directly beneath the Professional Journey heading."
                    sectionBios={sectionBios}
                    fields={[{ key: 'professionalJourneyBio', label: 'Professional Journey Short Bio', rows: 2 }]}
                    onSaved={refreshBoth}
                  />
                  <JourneyManager
                    key="journey-professional-only"
                    education={education}
                    experience={experience}
                    achievements={achievements}
                    initialTab="professional"
                    autoSyncError={journeySyncError}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'achievements' && (
                <div className="space-y-6">
                  <SectionBioEditor
                    title="Achievements Subsection Bio"
                    subtitle="Shown directly beneath the Achievements & Honors heading."
                    sectionBios={sectionBios}
                    fields={[{ key: 'achievementsBio', label: 'Achievements Short Bio', rows: 2 }]}
                    onSaved={refreshBoth}
                  />
                  <GenericRecordManager<Achievement>
                    title="Achievements"
                    description="Manage verified honors, awards, and recognitions."
                    collectionName="achievements"
                    records={achievements}
                    fields={ACHIEVEMENT_FIELDS}
                    primaryField="title"
                    secondaryField="issuer"
                    defaultValues={{}}
                    onRefresh={refreshBoth}
                  />
                </div>
              )}
              {active === 'social' && (
                <GenericRecordManager<SocialLink>
                  title="Social Links"
                  description="Manage verified contact channels and external developer/research profiles."
                  collectionName="socialLinks"
                  records={socialLinks}
                  fields={SOCIAL_FIELDS}
                  primaryField="label"
                  secondaryField="url"
                  defaultValues={{}}
                  onRefresh={refreshBoth}
                />
              )}

              {active === 'messages' && <ContactMessagesPanel messages={messages} onRefresh={refreshBoth} />}
              {active === 'media' && <MediaLibraryPanel media={media} onRefresh={refreshBoth} />}
              {active === 'backup' && <BackupAndExportPanel onRefresh={refreshBoth} />}
              {active === 'security' && <AccountSecurityPanel onRefresh={refreshBoth} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export function AdminPage() {
  return (
    <AdminAuthGate>
      <AdminWorkspace />
    </AdminAuthGate>
  );
}
