import { Check, Copy, Database, Download, ExternalLink, LogOut, Mail, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import { firebaseConfig } from '../../firebase';
import {
  deleteContentRecord,
  exportAllFirestoreData,
  restoreCollectionFromJson,
  seedVerifiedBaselineToFirestore,
  updateContactMessageStatus,
  type ContentCollectionName,
} from '../../services/firestoreService';
import { deleteStorageFile, getSavedProfilePhotos } from '../../services/storageService';
import type { BaseRecord, ContactMessage, MediaAsset, MediaCategory } from '../../types/portfolio';
import { formatBytes, formatTimestamp, sanitizeUrl } from '../../utils/safeUrl';
import { btnDangerCls, btnPrimaryCls, btnSecondaryCls, inputCls, labelCls, statusTextColor } from './adminStyles';
import { FileUploadControl } from './FileUploadControl';

export function ContactMessagesPanel({
  messages,
  onRefresh,
}: {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
}) {
  const [err, setErr] = useState('');

  const setStatus = async (id: string, status: ContactMessage['status']) => {
    try {
      await updateContactMessageStatus(id, status);
      await onRefresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to update message.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteContentRecord('contactMessages', id, id);
      await onRefresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to delete message.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold">Contact Messages</h2>
        <p className="text-xs text-slate-500 mt-0.5">Private visitor inquiries readable exclusively by the authorized owner.</p>
      </div>
      {err && <p className="text-xs text-rose-600">{err}</p>}
      {messages.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-500">
          No messages in your inbox yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="surface-card rounded-xl p-5 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-sm">{m.subject}</h3>
                  <p className="text-xs text-slate-500">
                    {m.name} · <a href={`mailto:${m.email}`} className="text-cyan-700 dark:text-cyan-400 hover:underline">{m.email}</a> · {formatTimestamp(m.createdAt)}
                  </p>
                </div>
                <span className={`text-xs font-medium capitalize ${statusTextColor(m.status === 'new' ? 'in_progress' : m.status === 'read' ? 'completed' : 'archived')}`}>
                  {m.status}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{m.message}</p>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                  className={btnSecondaryCls}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Reply via Email</span>
                </a>
                {m.status === 'new' && (
                  <button type="button" onClick={() => void setStatus(m.id, 'read')} className={btnSecondaryCls}>
                    Mark Read
                  </button>
                )}
                {m.status !== 'archived' && (
                  <button type="button" onClick={() => void setStatus(m.id, 'archived')} className={btnSecondaryCls}>
                    Archive
                  </button>
                )}
                <button type="button" onClick={() => void handleDelete(m.id)} className={btnDangerCls}>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MediaLibraryPanel({
  media,
  onRefresh,
}: {
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
}) {
  const [uploadCat, setUploadCat] = useState<MediaCategory>('other');
  const [uploadPublic, setUploadPublic] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
    }
  };

  const handleDelete = async (m: MediaAsset) => {
    await deleteStorageFile(m.storagePath);
    await deleteContentRecord('media', m.id, m.name);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold">Media Library</h2>
        <p className="text-xs text-slate-500 mt-0.5">Index and copy paths for local assets stored in <span className="font-mono">public/media/</span> (served free on GitHub Pages) or external HTTPS links. Firebase stores metadata only.</p>
      </div>

      <div className="surface-card rounded-xl p-5 flex flex-wrap items-end gap-4">
        <div>
          <label className={labelCls}>Category</label>
          <select className={inputCls} value={uploadCat} onChange={(e) => setUploadCat(e.target.value as MediaCategory)}>
            {(['profile', 'certificate', 'badge', 'paper', 'project', 'diagram', 'cv', 'other'] as const).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <label className="inline-flex items-center gap-2 text-xs pb-2.5 cursor-pointer">
          <input type="checkbox" checked={uploadPublic} onChange={(e) => setUploadPublic(e.target.checked)} />
          <span>Publicly accessible</span>
        </label>
        <div className="ml-auto">
          <FileUploadControl
            label="Upload File"
            category={uploadCat}
            isPublic={uploadPublic}
            accept="both"
            onUploaded={() => void onRefresh()}
          />
        </div>
      </div>

      <div className="p-3 rounded-xl border border-cyan-500/30 bg-cyan-500/5 text-xs text-slate-700 dark:text-slate-300">
        <strong>Tip for Badge Pictures:</strong> Uploading here indexes files in the Media Library only. To show a badge picture on the public website, open the badge under <strong>Credential Section &rarr; Badges &amp; Credentials</strong>, upload or paste its image there, and click <strong>Publish</strong>.
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="font-display text-base font-semibold">Saved Profile Photos</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Stored locally in <span className="font-mono">public/media/profile/</span>. Click <strong>Copy Path</strong> or select them via <strong>Choose saved image</strong> in Personal Information, Projects, or other editors.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {getSavedProfilePhotos().map((photo) => (
            <div key={photo.name} className="surface-card rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-slate-900 overflow-hidden">
                <img
                  src={photo.url}
                  alt={photo.label}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] text-slate-500">{photo.orientation} · Profile</p>
                  <p className="text-sm font-medium mt-0.5">{photo.label}</p>
                  <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5" title={photo.url}>
                    {photo.url}
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-1 text-xs">
                  <a
                    href={photo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-700 dark:text-cyan-400 hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopy(photo.url, `saved-${photo.name}`)}
                    className="inline-flex items-center gap-1 hover:text-cyan-600 cursor-pointer"
                  >
                    {copiedId === `saved-${photo.name}` ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === `saved-${photo.name}` ? 'Copied' : 'Copy Path'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <h3 className="font-display text-base font-semibold">Indexed Firestore Media Records</h3>
        {media.length === 0 ? (
          <div className="surface-card rounded-xl p-8 text-center text-sm text-slate-500">
            No additional uploaded file records indexed yet.
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {media.map((m) => (
            <div key={m.id} className="surface-card rounded-xl p-4 space-y-2.5">
              <p className="text-xs text-slate-500 capitalize">
                {m.category} · {m.isPublic ? 'Public' : 'Private'} · {formatBytes(m.sizeBytes)}
              </p>
              <p className="text-sm font-medium truncate" title={m.name}>{m.name}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {sanitizeUrl(m.url) && (
                  <a href={sanitizeUrl(m.url)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-700 dark:text-cyan-400 hover:underline">
                    <ExternalLink className="w-3 h-3" />
                    <span>Open</span>
                  </a>
                )}
                <button type="button" onClick={() => void handleCopy(m.url, m.id)} className="inline-flex items-center gap-1 hover:text-cyan-600 cursor-pointer">
                  {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === m.id ? 'Copied' : 'Copy URL'}</span>
                </button>
                <button type="button" onClick={() => void handleDelete(m)} className="inline-flex items-center gap-1 text-rose-600 ml-auto cursor-pointer">
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}

export function BackupAndExportPanel({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [err, setErr] = useState('');

  const handleExport = async () => {
    setBusy(true);
    setErr('');
    setStatusMsg('');
    try {
      const payload = await exportAllFirestoreData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pranta-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMsg('Full JSON backup downloaded.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr('');
    setStatusMsg('');
    try {
      const parsed = JSON.parse(await file.text()) as { collections?: Record<string, BaseRecord[]> };
      if (!parsed.collections || typeof parsed.collections !== 'object') {
        throw new Error('Invalid backup format.');
      }
      const allowed: ContentCollectionName[] = [
        'publications',
        'credentials',
        'skills',
        'learningPaths',
        'presentWorks',
        'researchProjects',
        'projects',
        'education',
        'experience',
        'achievements',
        'socialLinks',
      ];
      let total = 0;
      for (const col of allowed) {
        const list = parsed.collections[col];
        if (Array.isArray(list) && list.length > 0) {
          total += await restoreCollectionFromJson(col, list);
        }
      }
      setStatusMsg(`Restored ${total} records from backup.`);
      await onRefresh();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Restore failed.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold">Backup &amp; Export</h2>
        <p className="text-xs text-slate-500 mt-0.5">Download a complete snapshot of your Firestore collections or restore records from a backup JSON.</p>
      </div>
      {statusMsg && <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">{statusMsg}</div>}
      {err && <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">{err}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface-card rounded-xl p-6 space-y-3">
          <h3 className="font-semibold text-sm">Export JSON Snapshot</h3>
          <p className="text-xs text-slate-500">Exports site settings, publications, credentials, skills, projects, education, experience, achievements, social links, and media metadata.</p>
          <button type="button" disabled={busy} onClick={() => void handleExport()} className={btnPrimaryCls}>
            <Download className="w-4 h-4" />
            <span>Download Full Backup</span>
          </button>
        </div>
        <div className="surface-card rounded-xl p-6 space-y-3">
          <h3 className="font-semibold text-sm">Restore from Backup JSON</h3>
          <p className="text-xs text-slate-500">Merges records by document ID back into Firestore. Contact messages and audit logs are never overwritten.</p>
          <label className={btnSecondaryCls}>
            <Upload className="w-4 h-4" />
            <span>Choose Backup JSON</span>
            <input type="file" accept=".json,application/json" onChange={handleRestore} className="hidden" disabled={busy} />
          </label>
        </div>
      </div>
    </div>
  );
}

export function AccountSecurityPanel({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const { user, logout } = useAuth();
  const [seeding, setSeeding] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSeed = async () => {
    setSeeding(true);
    setMsg('');
    setErr('');
    try {
      const count = await seedVerifiedBaselineToFirestore();
      setMsg(`Initialized ${count} verified baseline records into Firestore (zero fabricated publications or certificates).`);
      await onRefresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to seed baseline records.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold">Account &amp; Security</h2>
        <p className="text-xs text-slate-500 mt-0.5">Owner authentication session, Firestore initialization, and security configuration overview.</p>
      </div>
      {msg && <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">{err}</div>}

      <div className="surface-card rounded-xl p-6 space-y-3 text-sm">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="w-5 h-5" />
          <h3 className="font-semibold">Authenticated Owner</h3>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
          <div><dt className="text-slate-500">Email</dt><dd className="font-mono mt-0.5">{user?.email}</dd></div>
          <div><dt className="text-slate-500">Email Verified</dt><dd className="mt-0.5">{user?.emailVerified ? 'Yes' : 'No'}</dd></div>
          <div><dt className="text-slate-500">Firebase Project ID</dt><dd className="font-mono mt-0.5">{firebaseConfig.projectId}</dd></div>
          <div><dt className="text-slate-500">Firestore Database ID</dt><dd className="font-mono mt-0.5 break-all">{firebaseConfig.firestoreDatabaseId}</dd></div>
        </dl>
        <div className="pt-3">
          <button type="button" onClick={() => void logout()} className={btnSecondaryCls}>
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="surface-card rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <h3 className="font-semibold text-sm">One-Time Verified Baseline Initialization</h3>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Copies your verified profile, 15 Credly skills (plus programming/domain skills with HTML clarified as markup), 9 supplied Credly badge records, 6 Present Works records, Google Skills learning paths, QR-StateLock research project, 3 featured projects, RMSTU education, MobiSec 2025 Sapporo conference milestone, and social links into Firestore so you can edit every item directly. Publications remain empty so no placeholder papers are ever created.
        </p>
        <button type="button" disabled={seeding} onClick={() => void handleSeed()} className={btnPrimaryCls}>
          <Database className="w-4 h-4" />
          <span>{seeding ? 'Initializing...' : 'Initialize Verified Baseline in Firestore'}</span>
        </button>
      </div>
    </div>
  );
}
