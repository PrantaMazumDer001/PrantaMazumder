import {
  Archive,
  Copy,
  Eye,
  Plus,
  Quote,
  Save,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { deleteContentRecord, saveContentRecord } from '../../services/firestoreService';
import type { Project, Publication, PublicationType } from '../../types/portfolio';
import { generateCitations } from '../../utils/citations';
import { generateSafeId } from '../../utils/safeUrl';
import { Modal } from '../common/Modal';
import { btnDangerCls, btnPrimaryCls, btnSecondaryCls, inputCls, labelCls, statusTextColor } from './adminStyles';
import { FileUploadControl } from './FileUploadControl';

const PUB_TYPES: Array<{ value: PublicationType; label: string }> = [
  { value: 'conference', label: 'Conference Paper' },
  { value: 'journal', label: 'Journal Paper' },
  { value: 'workshop', label: 'Workshop Paper' },
  { value: 'book_chapter', label: 'Book Chapter' },
  { value: 'preprint', label: 'Preprint' },
  { value: 'technical_report', label: 'Technical Report' },
];

function createBlankPublication(nextOrder: number): Publication {
  return {
    id: generateSafeId('pub'),
    title: '',
    publicationType: 'conference',
    status: 'draft',
    isVisible: true,
    featured: false,
    displayOrder: nextOrder,
    authors: [],
    keywords: [],
    relatedProjectIds: [],
    relatedTopics: [],
    allowPublicPdfDownload: false,
    publicationYear: null,
  };
}

interface PublicationManagerProps {
  publications: Publication[];
  projects: Project[];
  onRefresh: () => Promise<void>;
}

export function PublicationManager({
  publications,
  projects,
  onRefresh,
}: PublicationManagerProps) {
  const [editing, setEditing] = useState<Publication | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [authorsText, setAuthorsText] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [topicsText, setTopicsText] = useState('');
  const [previewPub, setPreviewPub] = useState<Publication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Publication | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'published' | 'archived'>('all');

  const openEditor = (pub: Publication, creating: boolean) => {
    setEditing({ ...pub });
    setIsNew(creating);
    setAuthorsText((pub.authors ?? []).join(', '));
    setKeywordsText((pub.keywords ?? []).join(', '));
    setTopicsText((pub.relatedTopics ?? []).join(', '));
    setError('');
    setFeedback('');
  };

  const handleDuplicate = (pub: Publication) => {
    openEditor(
      {
        ...pub,
        id: generateSafeId('pub'),
        title: `${pub.title} (Copy)`,
        status: 'draft',
        isVisible: false,
        displayOrder: publications.length + 1,
      },
      true
    );
  };

  const buildPayload = (overrideStatus?: Publication['status']): Publication | null => {
    if (!editing) return null;
    const cleanTitle = editing.title.trim() || 'Untitled Publication';
    const splitCsv = (s: string) =>
      s
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);

    const nextStatus = overrideStatus ?? editing.status;
    return {
      ...editing,
      title: cleanTitle,
      authors: splitCsv(authorsText),
      keywords: splitCsv(keywordsText),
      relatedTopics: splitCsv(topicsText),
      status: nextStatus,
      isVisible: nextStatus === 'published' ? true : editing.isVisible,
    };
  };

  const handleSave = async (overrideStatus?: Publication['status']) => {
    const payload = buildPayload(overrideStatus);
    if (!payload) return;
    setSaving(true);
    setError('');
    try {
      await saveContentRecord('publications', payload, isNew);
      setIsNew(false);
      setEditing(null);
      setFeedback(
        overrideStatus === 'published'
          ? 'Publication published and live on the public website.'
          : 'Publication saved.'
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save publication.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (pub: Publication, status: Publication['status']) => {
    try {
      await saveContentRecord(
        'publications',
        { ...pub, status, isVisible: status === 'published' },
        false
      );
      setFeedback(`Updated "${pub.title}" to ${status}.`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteContentRecord('publications', deleteTarget.id, deleteTarget.title);
      setDeleteTarget(null);
      setFeedback('Publication deleted.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete publication.');
    }
  };

  const handleAutoCitations = () => {
    const payload = buildPayload();
    if (!payload) return;
    const generated = generateCitations({
      ...payload,
      apaCitation: '',
      ieeeCitation: '',
      bibtex: '',
    });
    setEditing((prev) =>
      prev
        ? {
            ...prev,
            apaCitation: generated.apa,
            ieeeCitation: generated.ieee,
            bibtex: generated.bibtex,
          }
        : prev
    );
    setFeedback(
      generated.isIncomplete
        ? `Generated citations from entered metadata. Incomplete fields: ${generated.missingFields.join(', ')}.`
        : 'Generated APA 7, IEEE, and BibTeX citations.'
    );
  };

  const visibleList = publications.filter((p) =>
    filterStatus === 'all' ? true : p.status === filterStatus
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">Research Publications</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Save incomplete drafts privately, preview them, upload PDFs, generate citations, and publish when ready.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(createBlankPublication(publications.length + 1), true)}
          className={btnPrimaryCls}
        >
          <Plus className="w-4 h-4" />
          <span>Add Publication</span>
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

      {/* Status filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['all', 'draft', 'published', 'archived'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize cursor-pointer ${
              filterStatus === st
                ? 'bg-cyan-600 text-white dark:bg-cyan-400 dark:text-slate-950'
                : 'bg-[#969696] dark:bg-[#172033] text-slate-800 dark:text-slate-300 border border-slate-500/40 dark:border-slate-800 hover:bg-[#8b8b8b]'
            }`}
          >
            {st} ({st === 'all' ? publications.length : publications.filter((p) => p.status === st).length})
          </button>
        ))}
      </div>

      {/* Editor Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Add Research Publication' : 'Edit Publication'}
        subtitle="All fields are optional. Save as draft or publish right away — you can edit details and replace pictures anytime."
        maxWidthClass="max-w-4xl"
      >
        {editing && (
          <div className="space-y-8 text-sm">
            {/* Section A */}
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800">
                Section A — General Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className={labelCls}>Publication Title (optional)</label>
                  <input
                    className={inputCls}
                    maxLength={300}
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    placeholder="Enter exact paper title"
                  />
                </div>
                <div>
                  <label className={labelCls}>Publication Type</label>
                  <select
                    className={inputCls}
                    value={editing.publicationType}
                    onChange={(e) =>
                      setEditing({ ...editing, publicationType: e.target.value as PublicationType })
                    }
                  >
                    {PUB_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Research Domain</label>
                  <input
                    className={inputCls}
                    maxLength={160}
                    value={editing.researchDomain ?? ''}
                    onChange={(e) => setEditing({ ...editing, researchDomain: e.target.value })}
                    placeholder="e.g., Post-Quantum Cryptography"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Authors (comma-separated)</label>
                  <input
                    className={inputCls}
                    value={authorsText}
                    onChange={(e) => setAuthorsText(e.target.value)}
                    placeholder="Pranta Mazumder, Co-Author Name"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Author Affiliations</label>
                  <input
                    className={inputCls}
                    maxLength={600}
                    value={editing.affiliations ?? ''}
                    onChange={(e) => setEditing({ ...editing, affiliations: e.target.value })}
                    placeholder="Rangamati Science and Technology University"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Abstract</label>
                  <textarea
                    rows={4}
                    maxLength={8000}
                    className={inputCls}
                    value={editing.abstract ?? ''}
                    onChange={(e) => setEditing({ ...editing, abstract: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Keywords (comma-separated)</label>
                  <input
                    className={inputCls}
                    value={keywordsText}
                    onChange={(e) => setKeywordsText(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Related Research Topics (comma-separated)</label>
                  <input
                    className={inputCls}
                    value={topicsText}
                    onChange={(e) => setTopicsText(e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* Section B */}
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800">
                Section B — Bibliographic &amp; Venue Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className={labelCls}>
                    {editing.publicationType === 'journal' ? 'Journal Name' : 'Conference / Venue Name'}
                  </label>
                  <input
                    className={inputCls}
                    maxLength={300}
                    value={editing.venueName ?? ''}
                    onChange={(e) => setEditing({ ...editing, venueName: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Acronym</label>
                  <input
                    className={inputCls}
                    maxLength={60}
                    value={editing.venueAcronym ?? ''}
                    onChange={(e) => setEditing({ ...editing, venueAcronym: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Publisher</label>
                  <input
                    className={inputCls}
                    maxLength={200}
                    value={editing.publisher ?? ''}
                    onChange={(e) => setEditing({ ...editing, publisher: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Publication Year</label>
                  <input
                    type="number"
                    className={inputCls}
                    value={editing.publicationYear ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        publicationYear: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Publication Date</label>
                  <input
                    className={inputCls}
                    placeholder="e.g., December 2025"
                    value={editing.publicationDate ?? ''}
                    onChange={(e) => setEditing({ ...editing, publicationDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>DOI</label>
                  <input
                    className={inputCls}
                    maxLength={160}
                    placeholder="10.xxxx/..."
                    value={editing.doi ?? ''}
                    onChange={(e) => setEditing({ ...editing, doi: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Volume</label>
                  <input
                    className={inputCls}
                    value={editing.volume ?? ''}
                    onChange={(e) => setEditing({ ...editing, volume: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Issue / Pages</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      className={inputCls}
                      placeholder="Issue"
                      value={editing.issue ?? ''}
                      onChange={(e) => setEditing({ ...editing, issue: e.target.value })}
                    />
                    <input
                      className={inputCls}
                      placeholder="Pages"
                      value={editing.pages ?? ''}
                      onChange={(e) => setEditing({ ...editing, pages: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Conference Location</label>
                  <input
                    className={inputCls}
                    value={editing.conferenceLocation ?? ''}
                    onChange={(e) => setEditing({ ...editing, conferenceLocation: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Conference Dates</label>
                  <input
                    className={inputCls}
                    value={editing.conferenceDates ?? ''}
                    onChange={(e) => setEditing({ ...editing, conferenceDates: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Presentation Type</label>
                  <input
                    className={inputCls}
                    placeholder="Oral / Poster"
                    value={editing.presentationType ?? ''}
                    onChange={(e) => setEditing({ ...editing, presentationType: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>ISSN / ISBN</label>
                  <input
                    className={inputCls}
                    value={editing.issnIsbn ?? ''}
                    onChange={(e) => setEditing({ ...editing, issnIsbn: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Proceedings / Indexing Info (verified only)</label>
                  <input
                    className={inputCls}
                    value={editing.indexing ?? ''}
                    onChange={(e) => setEditing({ ...editing, indexing: e.target.value })}
                  />
                </div>
              </div>
            </section>

            {/* Section C */}
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800">
                Section C — Documents &amp; Publisher Links
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className={labelCls}>Official Publisher URL</label>
                  <input
                    className={inputCls}
                    type="url"
                    placeholder="https://..."
                    value={editing.publicationUrl ?? ''}
                    onChange={(e) => setEditing({ ...editing, publicationUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Paper PDF URL / Upload</label>
                  <input
                    className={inputCls}
                    placeholder="https://..."
                    value={editing.pdfUrl ?? ''}
                    onChange={(e) => setEditing({ ...editing, pdfUrl: e.target.value })}
                  />
                  <FileUploadControl
                    label={editing.pdfUrl ? 'Replace PDF' : 'Upload PDF'}
                    category="paper"
                    isPublic={Boolean(editing.status === 'published' && editing.allowPublicPdfDownload)}
                    accept="pdf"
                    currentUrl={editing.pdfUrl}
                    onUploaded={(url, path) =>
                      setEditing({ ...editing, pdfUrl: url, pdfStoragePath: path })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelCls}>Cover Image URL / Upload</label>
                  <input
                    className={inputCls}
                    placeholder="https://..."
                    value={editing.coverImageUrl ?? ''}
                    onChange={(e) => setEditing({ ...editing, coverImageUrl: e.target.value })}
                  />
                  <FileUploadControl
                    label="Upload Cover Image"
                    category="paper"
                    isPublic={true}
                    accept="image"
                    currentUrl={editing.coverImageUrl}
                    onUploaded={(url) => setEditing({ ...editing, coverImageUrl: url })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.allowPublicPdfDownload)}
                      onChange={(e) =>
                        setEditing({ ...editing, allowPublicPdfDownload: e.target.checked })
                      }
                    />
                    <span>
                      Publisher permits public PDF viewing and download (leave unchecked to link visitors to official publisher site instead)
                    </span>
                  </label>
                </div>
              </div>
            </section>

            {/* Section D */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Section D — Citations (APA 7, IEEE, BibTeX)
                </h3>
                <button type="button" onClick={handleAutoCitations} className={btnSecondaryCls}>
                  <Quote className="w-3.5 h-3.5" />
                  <span>Generate from Metadata</span>
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className={labelCls}>APA 7</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={editing.apaCitation ?? ''}
                    onChange={(e) => setEditing({ ...editing, apaCitation: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>IEEE</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={editing.ieeeCitation ?? ''}
                    onChange={(e) => setEditing({ ...editing, ieeeCitation: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>BibTeX</label>
                  <textarea
                    rows={4}
                    className={`${inputCls} font-mono text-xs`}
                    value={editing.bibtex ?? ''}
                    onChange={(e) => setEditing({ ...editing, bibtex: e.target.value })}
                  />
                </div>
              </div>
            </section>

            {/* Section E */}
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800">
                Section E — Publishing Controls
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Workflow Status</label>
                  <select
                    className={inputCls}
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as Publication['status'] })
                    }
                  >
                    <option value="draft">Draft (private)</option>
                    <option value="published">Published (public)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Display Order</label>
                  <input
                    type="number"
                    className={inputCls}
                    value={editing.displayOrder}
                    onChange={(e) =>
                      setEditing({ ...editing, displayOrder: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="flex flex-col justify-end gap-2 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.isVisible}
                      onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                    />
                    <span>Publicly visible when published</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.featured)}
                      onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    />
                    <span>Featured publication</span>
                  </label>
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Related Projects</label>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {projects.map((proj) => {
                      const checked = (editing.relatedProjectIds ?? []).includes(proj.id);
                      return (
                        <label key={proj.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const current = editing.relatedProjectIds ?? [];
                              setEditing({
                                ...editing,
                                relatedProjectIds: e.target.checked
                                  ? [...current, proj.id]
                                  : current.filter((id) => id !== proj.id),
                              });
                            }}
                          />
                          <span>{proj.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>SEO Description</label>
                  <input
                    className={inputCls}
                    maxLength={320}
                    value={editing.seoDescription ?? ''}
                    onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                  />
                </div>
              </div>
            </section>

            {/* Footer actions */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button type="button" onClick={() => setPreviewPub(buildPayload())} className={btnSecondaryCls}>
                <Eye className="w-4 h-4" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('draft')}
                className={btnSecondaryCls}
              >
                <Save className="w-4 h-4" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('published')}
                className={btnPrimaryCls}
              >
                <Send className="w-4 h-4" />
                <span>Publish</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewPub)}
        onClose={() => setPreviewPub(null)}
        title={previewPub?.title || 'Publication Preview'}
        subtitle="Public presentation preview (not published yet unless you click Publish)"
        maxWidthClass="max-w-2xl"
      >
        {previewPub && (
          <div className="space-y-4 text-sm">
            <p className="text-xs text-cyan-700 dark:text-cyan-400 font-medium capitalize">
              {previewPub.publicationType.replace('_', ' ')}
              {previewPub.publicationYear ? ` · ${previewPub.publicationYear}` : ''}
              {previewPub.researchDomain ? ` · ${previewPub.researchDomain}` : ''}
            </p>
            {previewPub.authors?.length ? <p className="font-medium">{previewPub.authors.join(', ')}</p> : null}
            {previewPub.venueName && <p className="text-xs text-slate-500">{previewPub.venueName}</p>}
            {previewPub.abstract && (
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {previewPub.abstract}
              </p>
            )}
            <pre className="text-xs font-mono bg-[#979797] dark:bg-[#0B1120] p-3 rounded-lg border border-slate-500/35 dark:border-slate-800 whitespace-pre-wrap">
              {generateCitations(previewPub).apa || 'Incomplete metadata — add authors, year, and venue to complete APA citation.'}
            </pre>
          </div>
        )}
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Publication"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
          Permanently delete <strong>{deleteTarget?.title}</strong>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className={btnSecondaryCls}>
            Cancel
          </button>
          <button type="button" onClick={() => void handleConfirmDelete()} className={btnDangerCls}>
            Delete
          </button>
        </div>
      </Modal>

      {/* Table / List */}
      {visibleList.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No publications in this view yet. Click &ldquo;Add Publication&rdquo; to create a conference paper, journal paper, or draft.
        </div>
      ) : (
        <div className="surface-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-500/35 dark:border-slate-800 bg-[#949494] dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Year</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {visibleList.map((pub) => (
                  <tr key={pub.id} className="hover:bg-[#9b9b9b] dark:hover:bg-slate-900/35">
                    <td className="px-4 py-3 max-w-sm">
                      <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{pub.title}</p>
                      {pub.venueName && (
                        <p className="text-xs text-slate-500 truncate">{pub.venueName}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize whitespace-nowrap">
                      {pub.publicationType.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono tabular-nums whitespace-nowrap">
                      {pub.publicationYear ?? '—'}
                    </td>
                    <td className={`px-4 py-3 text-xs font-medium capitalize whitespace-nowrap ${statusTextColor(pub.status)}`}>
                      {pub.status}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditor(pub, false)}
                          className="px-2.5 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 hover:border-cyan-500/60 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewPub(pub)}
                          title="Preview"
                          className="p-1.5 rounded border border-slate-300 dark:border-slate-700 hover:border-cyan-500/60 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(pub)}
                          title="Duplicate metadata"
                          className="p-1.5 rounded border border-slate-300 dark:border-slate-700 hover:border-cyan-500/60 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {pub.status !== 'published' ? (
                          <button
                            type="button"
                            onClick={() => void handleQuickStatus(pub, 'published')}
                            title="Publish"
                            className="p-1.5 rounded border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleQuickStatus(pub, 'draft')}
                            title="Unpublish"
                            className="p-1.5 rounded border border-amber-500/40 text-amber-600 dark:text-amber-400 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleQuickStatus(pub, 'archived')}
                          title="Archive"
                          className="p-1.5 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pub)}
                          title="Delete"
                          className="p-1.5 rounded border border-rose-500/35 text-rose-600 dark:text-rose-400 cursor-pointer"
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
        </div>
      )}
    </div>
  );
}
