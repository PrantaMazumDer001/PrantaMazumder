import { ExternalLink, FileUp, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState, type ChangeEvent } from 'react';
import { CREDENTIAL_CATEGORIES, DEFAULT_FILTERS, DEFAULT_PROFILE } from '../../data/verifiedBaseline';
import { deleteContentRecord, saveContentRecord } from '../../services/firestoreService';
import type {
  CertificateSubtype,
  Credential,
  CredentialKind,
  CredentialSource,
  FilterSettings,
  ResearchProject,
} from '../../types/portfolio';
import { generateSafeId, sanitizeUrl } from '../../utils/safeUrl';
import { Modal } from '../common/Modal';
import { btnDangerCls, btnPrimaryCls, btnSecondaryCls, inputCls, labelCls, statusTextColor } from './adminStyles';
import { FileUploadControl } from './FileUploadControl';

const CERTIFICATE_SUBTYPES: readonly CertificateSubtype[] = [
  'Course Certificate',
  'Professional Certification',
  'Workshop & Training',
  'Academic & Honour',
  'Other Certificate',
];

interface CredentialManagerProps {
  credentials: Credential[];
  researchProjects: ResearchProject[];
  filters?: FilterSettings;
  onRefresh: () => Promise<void>;
  manualOnly?: boolean;
}

function blankCredential(
  order: number,
  source: CredentialSource = 'credly',
  credentialKind: CredentialKind = 'badge'
): Credential {
  return {
    id: generateSafeId('cred'),
    title: '',
    issuer: '',
    category: source === 'manual' ? 'Cybersecurity Certificates' : CREDENTIAL_CATEGORIES[0],
    source,
    credentialKind,
    certificateType: credentialKind === 'certificate' ? 'Course Certificate' : undefined,
    status: 'published',
    isVisible: true,
    verified: true,
    displayOrder: order,
    skills: [],
    relatedProjectIds: [],
  };
}

export function CredentialManager({
  credentials,
  researchProjects,
  filters,
  onRefresh,
  manualOnly = false,
}: CredentialManagerProps) {
  const activeFilters = filters ?? DEFAULT_FILTERS;
  const dynamicCategories = useMemo(
    () =>
      activeFilters.credentialCategories.length > 0
        ? activeFilters.credentialCategories
        : CREDENTIAL_CATEGORIES.map((c) => ({ key: c, label: c })),
    [activeFilters.credentialCategories]
  );
  const dynamicCertTypes = useMemo(
    () =>
      activeFilters.certificateTypes.length > 0
        ? activeFilters.certificateTypes
        : CERTIFICATE_SUBTYPES.map((c) => ({ key: c, label: c })),
    [activeFilters.certificateTypes]
  );
  const [editing, setEditing] = useState<Credential | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [skillsText, setSkillsText] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Credential | null>(null);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | CredentialSource>(manualOnly ? 'manual' : 'all');
  const [kindFilter, setKindFilter] = useState<'all' | CredentialKind>('all');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return credentials.filter((c) => {
      if (sourceFilter !== 'all' && c.source !== sourceFilter) return false;
      const effectiveKind: CredentialKind = c.credentialKind === 'certificate' ? 'certificate' : 'badge';
      if (kindFilter !== 'all' && effectiveKind !== kindFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.credentialId ?? '').toLowerCase().includes(q)
      );
    });
  }, [credentials, search, sourceFilter, kindFilter]);

  const openEditor = (cred: Credential, creating: boolean) => {
    setEditing({ ...cred });
    setIsNew(creating);
    setSkillsText((cred.skills ?? []).join(', '));
    setError('');
    setFeedback('');
  };

  const handleSave = async (overrideStatus?: Credential['status']) => {
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      const nextStatus = overrideStatus ?? editing.status;
      const payload: Credential = {
        ...editing,
        title: editing.title.trim() || 'Untitled Credential',
        issuer: editing.issuer.trim() || 'Unspecified',
        category: editing.category.trim() || CREDENTIAL_CATEGORIES[0],
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        status: nextStatus,
        isVisible: nextStatus === 'published' ? true : editing.isVisible,
      };
      await saveContentRecord('credentials', payload, isNew);
      setEditing(null);
      setFeedback(nextStatus === 'published' ? 'Credential published and live on the public site.' : 'Credential saved.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save credential.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteContentRecord('credentials', deleteTarget.id, deleteTarget.title);
      setDeleteTarget(null);
      setFeedback('Credential deleted.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete credential.');
    }
  };

  const existingKeys = new Set(
    credentials.map((c) => `${c.title.toLowerCase()}::${c.issuer.toLowerCase()}::${c.credentialId ?? ''}`)
  );

  const importRecords = async (items: Array<Partial<Credential>>) => {
    let added = 0;
    let skipped = 0;
    for (const raw of items) {
      const title = (raw.title ?? '').trim() || 'Untitled Credential';
      const issuer = (raw.issuer ?? '').trim() || 'Unspecified';
      const key = `${title.toLowerCase()}::${issuer.toLowerCase()}::${raw.credentialId ?? ''}`;
      if (existingKeys.has(key)) {
        skipped += 1;
        continue;
      }
      existingKeys.add(key);
      const record: Credential = {
        id: generateSafeId('cred'),
        title,
        issuer,
        category: raw.category?.trim() || 'Other Technical Certificates',
        source: (['credly', 'google_skills', 'google_developer', 'manual', 'others'].includes(raw.source ?? '')
          ? raw.source
          : 'credly') as CredentialSource,
        credentialKind: raw.credentialKind === 'certificate' ? 'certificate' : 'badge',
        certificateType: raw.certificateType,
        issueDate: raw.issueDate,
        expirationDate: raw.expirationDate,
        credentialId: raw.credentialId,
        verificationUrl: raw.verificationUrl,
        imageUrl: raw.imageUrl,
        downloadUrl: raw.downloadUrl,
        description: raw.description,
        verified: Boolean(raw.verificationUrl),
        skills: Array.isArray(raw.skills) ? raw.skills : [],
        relatedProjectIds: Array.isArray(raw.relatedProjectIds) ? raw.relatedProjectIds : [],
        status: 'draft',
        isVisible: false,
        displayOrder: credentials.length + added + 1,
      };
      await saveContentRecord('credentials', record, true);
      added += 1;
    }
    setFeedback(`Import complete: ${added} added as drafts, ${skipped} duplicates/invalid skipped.`);
    setImportOpen(false);
    setImportJsonText('');
    await onRefresh();
  };

  const handleImportText = async () => {
    setError('');
    try {
      const parsed = JSON.parse(importJsonText);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      await importRecords(list);
    } catch {
      setError('Invalid JSON format. Provide a JSON array of credential objects.');
    }
  };

  const handleCsvFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(text);
        await importRecords(Array.isArray(parsed) ? parsed : [parsed]);
      } else {
        const lines = text.split(/\r?\n/).filter(Boolean);
        if (lines.length < 2) throw new Error('CSV requires a header row and at least one record.');
        const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
        const items = lines.slice(1).map((line) => {
          const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          const obj: Record<string, string> = {};
          headers.forEach((h, i) => {
            obj[h] = cols[i] ?? '';
          });
          return {
            title: obj.title || obj.Title || '',
            issuer: obj.issuer || obj.Issuer || '',
            category: obj.category || obj.Category || 'Other Technical Certificates',
            source: (obj.source || 'credly') as CredentialSource,
            issueDate: obj.issueDate || obj.IssueDate || undefined,
            credentialId: obj.credentialId || obj.CredentialId || undefined,
            verificationUrl: obj.verificationUrl || obj.VerificationUrl || undefined,
            imageUrl: obj.imageUrl || undefined,
          };
        });
        await importRecords(items);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse import file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">
            {manualOnly ? 'Manual Credential Vault' : 'Badges & Credentials Manager'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {manualOnly
              ? 'Add, upload artwork/PDFs, edit, or delete manual certificates, Cisco Networking Academy modules, and offline credentials shown in your Manual Credential Vault (/#/certificates).'
              : 'Upload original badge artwork, attach verification URLs, link skills and research projects, and import additional credentials.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setImportOpen(true)} className={btnSecondaryCls}>
            <FileUp className="w-4 h-4" />
            <span>Import JSON / CSV</span>
          </button>
          <button
            type="button"
            onClick={() =>
              openEditor(
                blankCredential(
                  credentials.length + 1,
                  manualOnly ? 'manual' : 'credly',
                  manualOnly ? 'certificate' : 'badge'
                ),
                true
              )
            }
            className={btnPrimaryCls}
          >
            <Plus className="w-4 h-4" />
            <span>{manualOnly ? 'Add Manual Certificate' : 'Add Credential'}</span>
          </button>
        </div>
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

      {/* Search & filter controls */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, issuer, or category..."
            className={`${inputCls} pl-9`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as 'all' | CredentialKind)}
            className={`${inputCls} sm:w-44`}
            aria-label="Filter by badge or certificate"
          >
            <option value="all">All Types (Badges &amp; Certificates)</option>
            <option value="badge">Badges Only</option>
            <option value="certificate">Certificates Only</option>
          </select>
          {!manualOnly && (
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'all' | CredentialSource)}
              className={`${inputCls} sm:w-48`}
              aria-label="Filter by credential source"
            >
              <option value="all">All Sources</option>
              <option value="credly">Credly</option>
              <option value="google_skills">Google Skills</option>
              <option value="google_developer">Google Developer</option>
              <option value="manual">Manual Credential Vault</option>
              <option value="others">Others</option>
            </select>
          )}
        </div>
      </div>

      {/* Original artwork note + public profile links */}
      <div className="surface-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <p className="text-slate-600 dark:text-slate-400">
          {manualOnly
            ? 'Manage all manual certificates, course badges, and module achievements displayed in the public Manual Credential Vault (/#/certificates).'
            : 'Upload original badge PNG/WebP files directly from Credly so authentic issuer artwork appears on the public site. Automated scraping of restricted pages is intentionally avoided.'}
        </p>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#/certificates"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-cyan-700 dark:text-cyan-400 hover:underline"
          >
            <span>Open Manual Credential Vault</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={DEFAULT_PROFILE.credlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-cyan-700 dark:text-cyan-400 hover:underline"
          >
            <span>Credly Badges</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href={DEFAULT_PROFILE.googleSkillsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-cyan-700 dark:text-cyan-400 hover:underline"
          >
            <span>Google Skills</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-500">
          {credentials.length === 0
            ? 'No credentials in Firestore yet. Click "Initialize Verified Baseline in Firestore" under Account & Security to load your supplied Credly badge records, or add entries manually.'
            : 'No credentials match your current search/filter.'}
        </div>
      ) : (
        <div className="surface-card rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-500/35 dark:border-slate-800 bg-[#949494] dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Issuer</th>
                <th className="px-4 py-3 font-medium">Issued</th>
                <th className="px-4 py-3 font-medium">Artwork</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#9b9b9b] dark:hover:bg-slate-900/35">
                  <td className="px-4 py-3 max-w-xs">
                    <p className="font-medium truncate">{c.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {c.credentialKind === 'certificate' ? 'Certificate' : 'Badge'} · {c.category}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{c.issuer}</td>
                  <td className="px-4 py-3 text-xs tabular-nums whitespace-nowrap">{c.issueDate ?? '—'}</td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    {sanitizeUrl(c.imageUrl) ? (
                      <div className="flex items-center gap-2">
                        <img
                          src={sanitizeUrl(c.imageUrl)!}
                          alt={c.title}
                          className="w-9 h-9 rounded-md object-contain bg-[#909090] dark:bg-slate-800 border border-slate-700/40 dark:border-slate-700 p-0.5 shrink-0"
                        />
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">Uploaded</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEditor(c, false)}
                        className="text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
                      >
                        Upload artwork
                      </button>
                    )}
                  </td>
                  <td className={`px-4 py-3 text-xs font-medium capitalize whitespace-nowrap ${statusTextColor(c.status)}`}>
                    {c.status}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                      {sanitizeUrl(c.verificationUrl) && (
                        <a
                          href={sanitizeUrl(c.verificationUrl)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-cyan-700 dark:text-cyan-400 hover:underline"
                        >
                          Verify
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          void (async () => {
                            try {
                              const nextStatus = c.status === 'published' ? 'draft' : 'published';
                              await saveContentRecord(
                                'credentials',
                                { ...c, status: nextStatus, isVisible: nextStatus === 'published' ? true : c.isVisible },
                                false
                              );
                              setFeedback(c.status === 'published' ? 'Credential moved to draft.' : 'Credential published.');
                              await onRefresh();
                            } catch (err) {
                              setError(err instanceof Error ? err.message : 'Unable to update credential status.');
                            }
                          })();
                        }}
                        className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                      >
                        {c.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditor(c, false)}
                        className="px-2.5 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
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
        title={isNew ? 'Add Credential / Badge' : 'Edit Credential / Badge'}
        maxWidthClass="max-w-2xl"
      >
        {editing && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelCls}>Title (optional)</label>
                <input
                  className={inputCls}
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Issuing Organization (optional)</label>
                <input
                  className={inputCls}
                  value={editing.issuer}
                  onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Source</label>
                <select
                  className={inputCls}
                  value={editing.source}
                  onChange={(e) => setEditing({ ...editing, source: e.target.value as CredentialSource })}
                >
                  <option value="credly">Credly</option>
                  <option value="google_skills">Google Skills</option>
                  <option value="google_developer">Google Developer</option>
                  <option value="manual">Manual Credential Vault</option>
                  <option value="others">Others</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Display Subsection (Badge vs Certificate)</label>
                <select
                  className={inputCls}
                  value={editing.credentialKind ?? 'badge'}
                  onChange={(e) => {
                    const nextKind = e.target.value as CredentialKind;
                    setEditing({
                      ...editing,
                      credentialKind: nextKind,
                      certificateType:
                        nextKind === 'certificate'
                          ? editing.certificateType ?? 'Course Certificate'
                          : undefined,
                    });
                  }}
                >
                  <option value="badge">Badges Subsection</option>
                  <option value="certificate">Certificates Subsection</option>
                </select>
              </div>
              {editing.credentialKind === 'certificate' && (
                <div>
                  <label className={labelCls}>Certificate Type</label>
                  <select
                    className={inputCls}
                    value={editing.certificateType ?? dynamicCertTypes[0]?.key ?? 'Course Certificate'}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        certificateType: e.target.value as CertificateSubtype,
                      })
                    }
                  >
                    {dynamicCertTypes.map((ct) => (
                      <option key={ct.key} value={ct.key}>
                        {ct.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className={editing.credentialKind === 'certificate' ? '' : 'sm:col-span-2'}>
                <label className={labelCls}>Category</label>
                <select
                  className={inputCls}
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                >
                  {!dynamicCategories.some((c) => c.key === editing.category) && editing.category && (
                    <option value={editing.category}>{editing.category}</option>
                  )}
                  {dynamicCategories.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Issue Date</label>
                <input
                  className={inputCls}
                  placeholder="e.g., May 25, 2026"
                  value={editing.issueDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Expiration Date</label>
                <input
                  className={inputCls}
                  value={editing.expirationDate ?? ''}
                  onChange={(e) => setEditing({ ...editing, expirationDate: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Credential ID</label>
                <input
                  className={inputCls}
                  value={editing.credentialId ?? ''}
                  onChange={(e) => setEditing({ ...editing, credentialId: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Verification URL</label>
                <input
                  className={inputCls}
                  type="url"
                  value={editing.verificationUrl ?? ''}
                  onChange={(e) => setEditing({ ...editing, verificationUrl: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className={labelCls}>Original Badge / Certificate Image URL or Upload</label>
                <input
                  className={inputCls}
                  placeholder="https://images.credly.com/... or ./badges/my-badge.png"
                  value={editing.imageUrl ?? ''}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                />
                <FileUploadControl
                  label={editing.imageUrl ? 'Replace Badge Artwork' : 'Upload Original Badge Artwork'}
                  category="badge"
                  isPublic={editing.status === 'published'}
                  accept="image"
                  currentUrl={editing.imageUrl}
                  onUploaded={(url, path) =>
                    setEditing((prev) => (prev ? { ...prev, imageUrl: url, storagePath: path } : prev))
                  }
                />
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className={labelCls}>Certificate PDF URL or Upload</label>
                <input
                  className={inputCls}
                  value={editing.downloadUrl ?? ''}
                  onChange={(e) => setEditing((prev) => (prev ? { ...prev, downloadUrl: e.target.value } : prev))}
                />
                <FileUploadControl
                  label="Upload Certificate PDF"
                  category="certificate"
                  isPublic={editing.status === 'published'}
                  accept="pdf"
                  currentUrl={editing.downloadUrl}
                  onUploaded={(url, path) =>
                    setEditing((prev) => (prev ? { ...prev, downloadUrl: url, storagePath: path } : prev))
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Linked Skills (comma-separated)</label>
                <input className={inputCls} value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
              </div>
              {researchProjects.length > 0 && (
                <div className="sm:col-span-2">
                  <label className={labelCls}>Linked Research Projects</label>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {researchProjects.map((rp) => {
                      const checked = (editing.relatedProjectIds ?? []).includes(rp.id);
                      return (
                        <label key={rp.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const current = editing.relatedProjectIds ?? [];
                              setEditing({
                                ...editing,
                                relatedProjectIds: e.target.checked
                                  ? [...current, rp.id]
                                  : current.filter((id) => id !== rp.id),
                              });
                            }}
                          />
                          <span>{rp.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="sm:col-span-2">
                <label className={labelCls}>Description</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editing.description ?? ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls}>Status</label>
                <select
                  className={inputCls}
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as Credential['status'] })}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="flex flex-col justify-end gap-2 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.verified)}
                    onChange={(e) => setEditing({ ...editing, verified: e.target.checked })}
                  />
                  <span>Mark as verified earned credential</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isVisible}
                    onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                  />
                  <span>Visible when published</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button type="button" disabled={saving} onClick={() => void handleSave('draft')} className={btnSecondaryCls}>
                Save Draft
              </button>
              <button type="button" disabled={saving} onClick={() => void handleSave('published')} className={btnPrimaryCls}>
                Publish
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Import Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Credentials (JSON / CSV)"
        subtitle="Duplicate records matching Title + Issuer + Credential ID are automatically skipped. Imported items start as private drafts."
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4 text-sm">
          <div>
            <label className={labelCls}>Upload CSV or JSON file</label>
            <input type="file" accept=".csv,.json,text/csv,application/json" onChange={handleCsvFile} className="text-xs" />
            <p className="text-[11px] text-slate-500 mt-1">
              CSV headers: title, issuer, category, source, issueDate, credentialId, verificationUrl, imageUrl
            </p>
          </div>
          <div>
            <label className={labelCls}>Or paste JSON array</label>
            <textarea
              rows={6}
              className={`${inputCls} font-mono text-xs`}
              placeholder='[{"title": "...", "issuer": "...", "source": "credly", "verificationUrl": "https://..."}]'
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setImportOpen(false)} className={btnSecondaryCls}>
              Cancel
            </button>
            <button type="button" onClick={() => void handleImportText()} className={btnPrimaryCls}>
              Import as Drafts
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete Credential" maxWidthClass="max-w-md">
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
