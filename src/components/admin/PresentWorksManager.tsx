import {
  ArrowDown,
  ArrowUp,
  Eye,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PRESENT_WORK_CATEGORIES,
  PRESENT_WORK_STATUSES,
} from '../../data/verifiedBaseline';
import { deleteContentRecord, saveContentRecord } from '../../services/firestoreService';
import type {
  Credential,
  FilterSettings,
  PresentWork,
  PresentWorkCategory,
  PresentWorkStatus,
  Project,
  Publication,
} from '../../types/portfolio';
import { generateSafeId, sanitizeUrl } from '../../utils/safeUrl';
import { Modal } from '../common/Modal';
import { SafeImage } from '../common/SafeImage';
import {
  btnDangerCls,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
  labelCls,
  statusTextColor,
} from './adminStyles';
import { FileUploadControl } from './FileUploadControl';

interface PresentWorksManagerProps {
  presentWorks: PresentWork[];
  credentials: Credential[];
  projects: Project[];
  publications: Publication[];
  filters?: FilterSettings;
  onRefresh: () => Promise<void>;
}

function blankWork(order: number): PresentWork {
  return {
    id: generateSafeId('pw'),
    title: '',
    subtitle: '',
    description: '',
    category: 'Ongoing Research',
    workStatus: 'Researching',
    researchDomains: [],
    technologies: [],
    screenshotUrls: [],
    relatedCredentialIds: [],
    relatedProjectIds: [],
    relatedPublicationIds: [],
    progressPercentage: null,
    featured: false,
    status: 'draft',
    isVisible: true,
    displayOrder: order,
  };
}

export function PresentWorksManager({
  presentWorks,
  credentials,
  projects,
  publications,
  filters,
  onRefresh,
}: PresentWorksManagerProps) {
  const dynamicCategories = useMemo(
    () =>
      filters?.presentWorkCategories && filters.presentWorkCategories.length > 0
        ? filters.presentWorkCategories
        : PRESENT_WORK_CATEGORIES.map((c) => ({ key: c, label: c })),
    [filters?.presentWorkCategories]
  );
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | PresentWorkCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PresentWorkStatus>('all');
  const [editing, setEditing] = useState<PresentWork | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<PresentWork | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PresentWork | null>(null);

  const [domainsText, setDomainsText] = useState('');
  const [techText, setTechText] = useState('');
  const [screenshotsText, setScreenshotsText] = useState('');
  const [progressPctText, setProgressPctText] = useState('');

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return presentWorks.filter((w) => {
      if (categoryFilter !== 'all' && w.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && w.workStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        (w.subtitle ?? '').toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q)
      );
    });
  }, [presentWorks, search, categoryFilter, statusFilter]);

  const openEditor = (item: PresentWork, creating: boolean) => {
    setEditing({ ...item });
    setIsNew(creating);
    setDomainsText((item.researchDomains ?? []).join(', '));
    setTechText((item.technologies ?? []).join(', '));
    setScreenshotsText((item.screenshotUrls ?? []).join(', '));
    setProgressPctText(
      typeof item.progressPercentage === 'number' ? String(item.progressPercentage) : ''
    );
    setError('');
    setFeedback('');
  };

  const handleSave = async (overrideStatus?: PresentWork['status']) => {
    if (!editing) return;
    let parsedPct: number | null = null;
    if (progressPctText.trim() !== '') {
      const n = Number(progressPctText);
      if (!Number.isNaN(n) && n >= 0 && n <= 100) {
        parsedPct = Math.round(n);
      }
    }

    setSaving(true);
    setError('');
    try {
      const nextStatus = overrideStatus ?? editing.status;
      const payload: PresentWork = {
        ...editing,
        title: editing.title.trim() || 'Untitled Work',
        description: editing.description.trim() || 'Details will be updated soon.',
        researchDomains: domainsText.split(',').map((s) => s.trim()).filter(Boolean),
        technologies: techText.split(',').map((s) => s.trim()).filter(Boolean),
        screenshotUrls: screenshotsText.split(',').map((s) => s.trim()).filter(Boolean),
        progressPercentage: parsedPct,
        status: nextStatus,
        isVisible: nextStatus === 'published' ? true : editing.isVisible,
      };
      await saveContentRecord('presentWorks', payload, isNew);
      setEditing(null);
      setFeedback(
        nextStatus === 'published'
          ? 'Work published and synchronized.'
          : nextStatus === 'archived'
            ? 'Work archived.'
            : 'Work saved.'
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save work.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (
    item: PresentWork,
    patch: Partial<PresentWork>,
    msg: string
  ) => {
    setError('');
    try {
      await saveContentRecord('presentWorks', { ...item, ...patch }, false);
      setFeedback(msg);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update work.');
    }
  };

  const handleMove = async (item: PresentWork, direction: -1 | 1) => {
    const idx = presentWorks.findIndex((w) => w.id === item.id);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= presentWorks.length) return;
    const other = presentWorks[swapIdx];
    try {
      await Promise.all([
        saveContentRecord('presentWorks', { ...item, displayOrder: other.displayOrder }, false),
        saveContentRecord('presentWorks', { ...other, displayOrder: item.displayOrder }, false),
      ]);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reorder works.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteContentRecord('presentWorks', deleteTarget.id, deleteTarget.title);
      setDeleteTarget(null);
      setFeedback('Work record deleted.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete work.');
    }
  };

  const toggleRelation = (
    field: 'relatedCredentialIds' | 'relatedProjectIds' | 'relatedPublicationIds',
    id: string,
    checked: boolean
  ) => {
    if (!editing) return;
    const current = editing[field] ?? [];
    setEditing({
      ...editing,
      [field]: checked ? [...current, id] : current.filter((x) => x !== id),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">Present Works Manager</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage ongoing research, R&amp;D, technical projects, web development notes, learning progress, and upcoming publications.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(blankWork(presentWorks.length + 1), true)}
          className={btnPrimaryCls}
        >
          <Plus className="w-4 h-4" />
          <span>Add New Work</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">
          {feedback}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Search & filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search present works..."
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | PresentWorkCategory)}
          className={inputCls}
        >
          <option value="all">All Categories</option>
          {PRESENT_WORK_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | PresentWorkStatus)}
          className={inputCls}
        >
          <option value="all">All Progress Statuses</option>
          {PRESENT_WORK_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-500">
          {presentWorks.length === 0
            ? 'No present works in Firestore yet. Click "Initialize Verified Baseline in Firestore" under Account & Security to load your 6 initial Present Works records, or click Add New Work.'
            : 'No records match your current filter.'}
        </div>
      ) : (
        <div className="surface-card rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-500/35 dark:border-slate-800 bg-[#d6d6d6] dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Work</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Progress</th>
                <th className="px-4 py-3 font-medium">Visibility</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {filtered.map((w, idx) => (
                <tr key={w.id} className="hover:bg-[#dcdcdc] dark:hover:bg-slate-900/35">
                  <td className="px-4 py-3 max-w-xs">
                    <p className="font-medium truncate">{w.title}</p>
                    {w.subtitle && <p className="text-[11px] text-slate-500 truncate">{w.subtitle}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{w.category}</td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    <span className="text-cyan-700 dark:text-cyan-400 font-medium">{w.workStatus}</span>
                    {typeof w.progressPercentage === 'number' && (
                      <span className="text-slate-500 tabular-nums"> · {w.progressPercentage}%</span>
                    )}
                  </td>
                  <td className={`px-4 py-3 text-xs font-medium capitalize whitespace-nowrap ${statusTextColor(w.status)}`}>
                    {w.status}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleMove(w, -1)}
                        disabled={idx === 0 || categoryFilter !== 'all' || statusFilter !== 'all'}
                        title="Move up"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleMove(w, 1)}
                        disabled={idx === filtered.length - 1 || categoryFilter !== 'all' || statusFilter !== 'all'}
                        title="Move down"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickPatch(
                            w,
                            { featured: !w.featured },
                            w.featured ? 'Removed from featured.' : 'Marked as featured.'
                          )
                        }
                        title={w.featured ? 'Unfeature' : 'Feature'}
                        className={`p-1.5 rounded border cursor-pointer ${
                          w.featured
                            ? 'border-amber-500/50 text-amber-600 dark:text-amber-400'
                            : 'border-slate-200 dark:border-slate-700 text-slate-400'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" fill={w.featured ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTarget(w)}
                        title="Preview"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickPatch(
                            w,
                            { status: w.status === 'published' ? 'draft' : 'published' },
                            w.status === 'published' ? 'Moved to draft.' : 'Published.'
                          )
                        }
                        className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                      >
                        {w.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditor(w, false)}
                        className="px-2.5 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(w)}
                        className="p-1.5 rounded border border-rose-500/35 text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Editor Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Add Present Work' : 'Edit Present Work'}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <div className="space-y-5 text-sm max-h-[75vh] overflow-y-auto pr-1">
            {/* General Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelCls}>Title (optional)</label>
                <input
                  className={inputCls}
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Subtitle / Associated Tool</label>
                <input
                  className={inputCls}
                  placeholder="e.g., Associated tool: AgentGuard"
                  value={editing.subtitle ?? ''}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <select
                  className={inputCls}
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as PresentWorkCategory })
                  }
                >
                  {!dynamicCategories.some((c) => c.key === editing.category) && (
                    <option value={editing.category}>{editing.category}</option>
                  )}
                  {dynamicCategories.map((c) => (
                    <option key={c.key} value={c.key}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Work Status</label>
                <select
                  className={inputCls}
                  value={editing.workStatus}
                  onChange={(e) =>
                    setEditing({ ...editing, workStatus: e.target.value as PresentWorkStatus })
                  }
                >
                  {PRESENT_WORK_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Description (optional)</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Research Domains / Learning Areas (comma-separated)</label>
                <input className={inputCls} value={domainsText} onChange={(e) => setDomainsText(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Technologies (comma-separated)</label>
                <input className={inputCls} value={techText} onChange={(e) => setTechText(e.target.value)} />
              </div>
            </div>

            {/* Progress Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className={labelCls}>Start Date</label>
                <input
                  className={inputCls}
                  placeholder="e.g., January 2026"
                  value={editing.startDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Expected Completion (optional)</label>
                <input
                  className={inputCls}
                  value={editing.expectedCompletionDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, expectedCompletionDate: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Last Updated Label</label>
                <input
                  className={inputCls}
                  value={editing.lastUpdated ?? ''}
                  onChange={(e) => setEditing({ ...editing, lastUpdated: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Progress % (optional, 0–100)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="Leave blank to use status label only"
                  className={inputCls}
                  value={progressPctText}
                  onChange={(e) => setProgressPctText(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Current Milestone</label>
                <input
                  className={inputCls}
                  value={editing.currentMilestone ?? ''}
                  onChange={(e) => setEditing({ ...editing, currentMilestone: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Progress Description</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editing.progressDescription ?? ''}
                  onChange={(e) => setEditing({ ...editing, progressDescription: e.target.value })}
                />
              </div>
            </div>

            {/* Research & Technical Documentation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="sm:col-span-2">
                <label className={labelCls}>Research Objectives</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editing.objectives ?? ''}
                  onChange={(e) => setEditing({ ...editing, objectives: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Methodology &amp; System Workflow</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editing.methodology ?? ''}
                  onChange={(e) => setEditing({ ...editing, methodology: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Mathematical Formulation / Technical Notes</label>
                <textarea
                  rows={2}
                  className={`${inputCls} font-mono text-xs`}
                  value={editing.mathematicalFormulation ?? ''}
                  onChange={(e) => setEditing({ ...editing, mathematicalFormulation: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Dataset Information</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editing.datasetInfo ?? ''}
                  onChange={(e) => setEditing({ ...editing, datasetInfo: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Evaluation &amp; Results</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editing.evaluationNotes ?? ''}
                  onChange={(e) => setEditing({ ...editing, evaluationNotes: e.target.value })}
                />
              </div>
            </div>

            {/* Media & Resource Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="sm:col-span-2 space-y-2">
                <label className={labelCls}>Thumbnail / Cover Image</label>
                <input
                  className={inputCls}
                  placeholder="./media/projects/my-work.jpg or https://..."
                  value={editing.thumbnailUrl ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, thumbnailUrl: e.target.value, coverImageUrl: e.target.value })
                  }
                />
                <FileUploadControl
                  label="Select Cover Image"
                  category="project"
                  isPublic={editing.status === 'published'}
                  accept="image"
                  currentUrl={editing.thumbnailUrl}
                  onUploaded={(url) => setEditing({ ...editing, thumbnailUrl: url, coverImageUrl: url })}
                />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className={labelCls}>Architecture Diagram</label>
                <input
                  className={inputCls}
                  value={editing.diagramUrl ?? ''}
                  onChange={(e) => setEditing({ ...editing, diagramUrl: e.target.value })}
                />
                <FileUploadControl
                  label="Select Diagram"
                  category="diagram"
                  isPublic={editing.status === 'published'}
                  accept="image"
                  currentUrl={editing.diagramUrl}
                  onUploaded={(url) => setEditing({ ...editing, diagramUrl: url })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Screenshot URLs (comma-separated)</label>
                <input className={inputCls} value={screenshotsText} onChange={(e) => setScreenshotsText(e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>GitHub Repository URL</label>
                <input className={inputCls} value={editing.githubUrl ?? ''} onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Live Demo URL</label>
                <input className={inputCls} value={editing.demoUrl ?? ''} onChange={(e) => setEditing({ ...editing, demoUrl: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Documentation URL</label>
                <input className={inputCls} value={editing.documentationUrl ?? ''} onChange={(e) => setEditing({ ...editing, documentationUrl: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Research Paper / PDF URL</label>
                <input className={inputCls} value={editing.paperUrl ?? ''} onChange={(e) => setEditing({ ...editing, paperUrl: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Demo Video URL</label>
                <input className={inputCls} value={editing.videoUrl ?? ''} onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })} />
              </div>
            </div>

            {/* Related Records */}
            {(credentials.length > 0 || projects.length > 0 || publications.length > 0) && (
              <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                {credentials.length > 0 && (
                  <div>
                    <label className={labelCls}>Connected Credentials (no duplicates)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs max-h-36 overflow-y-auto p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                      {credentials.map((c) => (
                        <label key={c.id} className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={(editing.relatedCredentialIds ?? []).includes(c.id)}
                            onChange={(e) => toggleRelation('relatedCredentialIds', c.id, e.target.checked)}
                          />
                          <span className="truncate">{c.title}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                {projects.length > 0 && (
                  <div>
                    <label className={labelCls}>Related Projects</label>
                    <div className="flex flex-wrap gap-3 text-xs">
                      {projects.map((p) => (
                        <label key={p.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={(editing.relatedProjectIds ?? []).includes(p.id)}
                            onChange={(e) => toggleRelation('relatedProjectIds', p.id, e.target.checked)}
                          />
                          <span>{p.title}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                {publications.length > 0 && (
                  <div>
                    <label className={labelCls}>Related Publications</label>
                    <div className="flex flex-wrap gap-3 text-xs">
                      {publications.map((pub) => (
                        <label key={pub.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={(editing.relatedPublicationIds ?? []).includes(pub.id)}
                            onChange={(e) => toggleRelation('relatedPublicationIds', pub.id, e.target.checked)}
                          />
                          <span className="truncate max-w-xs">{pub.title}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Publishing Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className={labelCls}>Display Order</label>
                <input
                  type="number"
                  className={inputCls}
                  value={editing.displayOrder}
                  onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="flex flex-col justify-end gap-2 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.featured)}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  <span>Featured work</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isVisible}
                    onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                  />
                  <span>Publicly visible when published</span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('archived')}
                className={btnSecondaryCls}
              >
                Archive
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('draft')}
                className={btnSecondaryCls}
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('published')}
                className={btnPrimaryCls}
              >
                Publish
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        title={previewTarget?.title ?? ''}
        subtitle={
          previewTarget
            ? `${previewTarget.category} · ${previewTarget.workStatus} · ${previewTarget.status}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {previewTarget && (
          <div className="space-y-4 text-sm">
            {sanitizeUrl(previewTarget.thumbnailUrl) && (
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                <SafeImage
                  src={sanitizeUrl(previewTarget.thumbnailUrl)}
                  alt={previewTarget.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{previewTarget.description}</p>
            {previewTarget.currentMilestone && (
              <p className="text-xs text-slate-500">Milestone: {previewTarget.currentMilestone}</p>
            )}
            {previewTarget.technologies && previewTarget.technologies.length > 0 && (
              <p className="text-xs text-slate-500">{previewTarget.technologies.join(' · ')}</p>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Present Work"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
          Delete <strong>{deleteTarget?.title}</strong>?
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className={btnSecondaryCls}>Cancel</button>
          <button type="button" onClick={() => void handleDelete()} className={btnDangerCls}>Delete</button>
        </div>
      </Modal>
    </div>
  );
}
