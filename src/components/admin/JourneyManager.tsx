import { Briefcase, GraduationCap, Sparkles, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { syncJourneyRecordsToFirestore } from '../../services/firestoreService';
import type { Achievement, Education, Experience } from '../../types/portfolio';
import { btnSecondaryCls } from './adminStyles';
import { GenericRecordManager, type FieldSpec } from './GenericRecordManager';

type JourneyTab = 'academic' | 'professional' | 'achievements';

const EDUCATION_FIELDS: FieldSpec[] = [
  { key: 'degree', label: 'Degree / Qualification Name', type: 'text', required: true, fullWidth: true, placeholder: 'e.g., B.Sc. in Computer Science and Engineering' },
  { key: 'institution', label: 'Institution / School / University', type: 'text', required: true, fullWidth: true, placeholder: 'e.g., Rangamati Science and Technology University' },
  { key: 'period', label: 'Timeline Date / Period', type: 'text', placeholder: 'e.g., 2020 – 2024 or Running' },
  { key: 'state', label: 'Status / Stage', type: 'text', placeholder: 'Completed / Running' },
  { key: 'result', label: 'Result / GPA / Distinction (optional)', type: 'text', placeholder: 'e.g., Second in First Class', fullWidth: true },
  { key: 'description', label: 'Short Bio / Description', type: 'textarea', fullWidth: true, placeholder: 'Brief summary of studies, focus areas, or achievements.' },
];

const EXPERIENCE_FIELDS: FieldSpec[] = [
  { key: 'title', label: 'Title / Course / Conference Milestone', type: 'text', required: true, fullWidth: true, placeholder: 'e.g., MobiSec 2025 or IBM Quantum Platform' },
  { key: 'organization', label: 'Organization / Platform / Event', type: 'text', required: true, placeholder: 'e.g., Google Skills, IBM, MobiSec 2025' },
  {
    key: 'kind',
    label: 'Milestone Type',
    type: 'select',
    options: [
      { value: 'conference', label: 'Conference' },
      { value: 'research', label: 'Research & Platform' },
      { value: 'engineering', label: 'Engineering' },
      { value: 'milestone', label: 'Course & Milestone' },
      { value: 'education', label: 'Academic Milestone' },
    ],
  },
  { key: 'dateLabel', label: 'Timeline Date / Period', type: 'text', placeholder: 'e.g., December 16–18, 2025' },
  { key: 'location', label: 'Location / Format', type: 'text', placeholder: 'e.g., Sapporo, Japan or Online' },
  { key: 'url', label: 'Reference / Verification URL (optional)', type: 'text', fullWidth: true, placeholder: 'https://...' },
  { key: 'description', label: 'Short Bio / Description', type: 'textarea', fullWidth: true, placeholder: 'Short overview of this course, platform, or conference milestone.' },
];

const ACHIEVEMENT_FIELDS: FieldSpec[] = [
  { key: 'title', label: 'Achievement Title', type: 'text', required: true, fullWidth: true },
  { key: 'issuer', label: 'Issuing Body', type: 'text' },
  { key: 'dateLabel', label: 'Date / Period', type: 'text' },
  { key: 'url', label: 'Reference URL', type: 'text', fullWidth: true },
  { key: 'description', label: 'Short Description', type: 'textarea', fullWidth: true },
];

interface JourneyManagerProps {
  education: Education[];
  experience: Experience[];
  achievements: Achievement[];
  initialTab?: JourneyTab;
  autoSyncError?: string;
  onRefresh: () => Promise<void>;
}

export function JourneyManager({
  education,
  experience,
  achievements,
  initialTab = 'academic',
  autoSyncError = '',
  onRefresh,
}: JourneyManagerProps) {
  const [tab, setTab] = useState<JourneyTab>(initialTab);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const handleSyncAcademic = async () => {
    setSyncing(true);
    setSyncMessage('');
    setSyncError('');
    try {
      await syncJourneyRecordsToFirestore(education, experience, {
        syncAcademic: true,
        syncProfessional: false,
      });
      setSyncMessage('Synced Academic Journey in order: SSC → HSC → B.Sc. → M.Sc. (Running).');
      await onRefresh();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to sync academic records.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncProfessional = async () => {
    setSyncing(true);
    setSyncMessage('');
    setSyncError('');
    try {
      await syncJourneyRecordsToFirestore(education, experience, {
        syncAcademic: false,
        syncProfessional: true,
      });
      setSyncMessage('Synced Professional Journey: DevSecOps → 3 In-Progress Paths → 7 IBM Courses → MobiSec 2025.');
      await onRefresh();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to sync professional records.');
    } finally {
      setSyncing(false);
    }
  };

  const activeError = syncError || autoSyncError;

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
              Academic and Professional Journey
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Every Academic ({education.length}) and Professional ({experience.length}) timeline entry shown on your public site is listed below. Edit titles, dates, bios, publish state, or reorder items using the Up / Down arrows.
            </p>
          </div>
          {tab === 'academic' && (
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSyncAcademic()}
              className={btnSecondaryCls}
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>{syncing ? 'Syncing...' : 'Sync SSC → HSC → B.Sc. → M.Sc.'}</span>
            </button>
          )}
          {tab === 'professional' && (
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSyncProfessional()}
              className={btnSecondaryCls}
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              <span>{syncing ? 'Syncing...' : 'Sync Ordered Professional Journey'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab('academic');
              setSyncMessage('');
              setSyncError('');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'academic'
                ? 'bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950 shadow-sm'
                : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Academic Journey</span>
            <span className="font-mono opacity-80">{education.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('professional');
              setSyncMessage('');
              setSyncError('');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'professional'
                ? 'bg-violet-600 dark:bg-violet-400 text-white dark:text-slate-950 shadow-sm'
                : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-violet-500/60'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Professional Journey</span>
            <span className="font-mono opacity-80">{experience.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('achievements');
              setSyncMessage('');
              setSyncError('');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'achievements'
                ? 'bg-amber-600 dark:bg-amber-400 text-white dark:text-slate-950 shadow-sm'
                : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-500/60'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Achievements</span>
            <span className="font-mono opacity-80">{achievements.length}</span>
          </button>
        </div>

        {syncMessage && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">
            {syncMessage}
          </div>
        )}
        {activeError && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
            {activeError}
          </div>
        )}
      </div>

      {tab === 'academic' && (
        <GenericRecordManager<Education>
          key="journey-academic"
          title="Academic Journey Timeline"
          description="Edit SSC, HSC, B.Sc., M.Sc., timeline dates, results, and reorder entries anytime."
          collectionName="education"
          records={education}
          fields={EDUCATION_FIELDS}
          primaryField="degree"
          secondaryField="institution"
          defaultValues={{ state: 'Completed', period: '' }}
          onRefresh={onRefresh}
        />
      )}

      {tab === 'professional' && (
        <GenericRecordManager<Experience>
          key="journey-professional"
          title="Professional Journey Timeline"
          description="Edit courses, Google Skills, IBM Quantum Platform, conferences like MobiSec 2025, dates, and reorder milestones."
          collectionName="experience"
          records={experience}
          fields={EXPERIENCE_FIELDS}
          primaryField="title"
          secondaryField="organization"
          defaultValues={{ kind: 'milestone', dateLabel: '' }}
          onRefresh={onRefresh}
        />
      )}

      {tab === 'achievements' && (
        <GenericRecordManager<Achievement>
          key="journey-achievements"
          title="Achievements"
          description="Manage verified honors, awards, and recognitions displayed alongside your journey."
          collectionName="achievements"
          records={achievements}
          fields={ACHIEVEMENT_FIELDS}
          primaryField="title"
          secondaryField="issuer"
          defaultValues={{}}
          onRefresh={onRefresh}
        />
      )}
    </div>
  );
}
