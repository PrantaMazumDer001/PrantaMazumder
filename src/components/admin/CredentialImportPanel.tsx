import { ExternalLink, FileUp, Plus } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { CREDENTIAL_CATEGORIES, DEFAULT_PROFILE } from '../../data/verifiedBaseline';
import { saveContentRecord } from '../../services/firestoreService';
import type { Credential, CredentialSource } from '../../types/portfolio';
import { generateSafeId } from '../../utils/safeUrl';
import { btnPrimaryCls, inputCls, labelCls } from './adminStyles';

interface CredentialImportPanelProps {
  credentials: Credential[];
  onRefresh: () => Promise<void>;
}

export function CredentialImportPanel({ credentials, onRefresh }: CredentialImportPanelProps) {
  const [jsonText, setJsonText] = useState('');
  const [manual, setManual] = useState({
    title: '',
    issuer: 'IBM',
    category: CREDENTIAL_CATEGORIES[0] as string,
    source: 'credly' as CredentialSource,
    issueDate: '',
    credentialId: '',
    verificationUrl: '',
    imageUrl: '',
  });
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const buildKey = (title: string, issuer: string, credentialId?: string) =>
    `${title.trim().toLowerCase()}::${issuer.trim().toLowerCase()}::${(credentialId ?? '').trim().toLowerCase()}`;

  const importRecords = async (items: Array<Partial<Credential>>) => {
    const existingKeys = new Set(
      credentials.map((c) => buildKey(c.title, c.issuer, c.credentialId))
    );
    let added = 0;
    let skipped = 0;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      for (const raw of items) {
        const title = (raw.title ?? '').trim();
        const issuer = (raw.issuer ?? '').trim();
        if (!title || !issuer) {
          skipped += 1;
          continue;
        }
        const key = buildKey(title, issuer, raw.credentialId);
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
          issueDate: raw.issueDate?.trim() || undefined,
          expirationDate: raw.expirationDate?.trim() || undefined,
          credentialId: raw.credentialId?.trim() || undefined,
          verificationUrl: raw.verificationUrl?.trim() || undefined,
          imageUrl: raw.imageUrl?.trim() || undefined,
          downloadUrl: raw.downloadUrl?.trim() || undefined,
          description: raw.description?.trim() || undefined,
          verified: Boolean(raw.verificationUrl?.trim()),
          skills: Array.isArray(raw.skills) ? raw.skills : [],
          relatedProjectIds: Array.isArray(raw.relatedProjectIds) ? raw.relatedProjectIds : [],
          status: 'draft',
          isVisible: false,
          displayOrder: credentials.length + added + 1,
        };
        await saveContentRecord('credentials', record, true);
        added += 1;
      }
      setFeedback(
        `Import finished: ${added} new credential${added === 1 ? '' : 's'} saved as private draft${added === 1 ? '' : 's'}, ${skipped} duplicate/invalid record${skipped === 1 ? '' : 's'} skipped.`
      );
      setJsonText('');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to import credentials.');
    } finally {
      setBusy(false);
    }
  };

  const handleManualAdd = async () => {
    await importRecords([
      {
        ...manual,
        title: manual.title.trim() || 'Untitled Credential',
        issuer: manual.issuer.trim() || 'Unspecified',
      },
    ]);
    setManual({ ...manual, title: '', issueDate: '', credentialId: '', verificationUrl: '', imageUrl: '' });
  };

  const handleJsonImport = async () => {
    setError('');
    try {
      const parsed = JSON.parse(jsonText);
      await importRecords(Array.isArray(parsed) ? parsed : [parsed]);
    } catch {
      setError('Invalid JSON. Provide a JSON array of credential objects.');
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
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
        if (lines.length < 2) throw new Error('CSV requires a header row and at least one data row.');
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
      <div>
        <h2 className="font-display text-xl font-semibold">Credential Import Manager</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Add additional Credly or Google Skills badges via manual entry, CSV upload, or JSON import with automatic duplicate detection.
        </p>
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

      {/* Credly Profile Reference */}
      <div className="surface-card rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="space-y-1 max-w-2xl">
          <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">
            Credly Public Profile Reference
          </p>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Automated scraping of Credly pages is blocked by CORS/API restrictions on static hosting. Open your public profile to verify new badges, then import them here as private drafts with duplicate detection (matching Title + Issuer + Credential ID).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={DEFAULT_PROFILE.credlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 dark:bg-cyan-400 text-white dark:text-slate-950 font-medium"
          >
            <span>Open Credly Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={DEFAULT_PROFILE.credlySkillsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-cyan-700 dark:text-cyan-400 hover:underline"
          >
            <span>Credly Skills</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual Entry */}
        <div className="surface-card rounded-xl p-6 space-y-4">
          <h3 className="font-semibold text-sm">Manual Quick-Entry</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="sm:col-span-2">
              <label className={labelCls}>Credential Title (optional)</label>
              <input className={inputCls} value={manual.title} onChange={(e) => setManual({ ...manual, title: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Issuer (optional)</label>
              <input className={inputCls} value={manual.issuer} onChange={(e) => setManual({ ...manual, issuer: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Source</label>
              <select className={inputCls} value={manual.source} onChange={(e) => setManual({ ...manual, source: e.target.value as CredentialSource })}>
                <option value="credly">Credly</option>
                <option value="google_skills">Google Skills</option>
                <option value="google_developer">Google Developer</option>
                <option value="manual">Manual Credential Vault</option>
                <option value="others">Others</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Category</label>
              <select className={inputCls} value={manual.category} onChange={(e) => setManual({ ...manual, category: e.target.value })}>
                {CREDENTIAL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Issue Date</label>
              <input className={inputCls} placeholder="e.g., June 12, 2026" value={manual.issueDate} onChange={(e) => setManual({ ...manual, issueDate: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Credential ID</label>
              <input className={inputCls} value={manual.credentialId} onChange={(e) => setManual({ ...manual, credentialId: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Verification URL (optional)</label>
              <input className={inputCls} type="url" value={manual.verificationUrl} onChange={(e) => setManual({ ...manual, verificationUrl: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Badge Image Path / URL (optional)</label>
              <input className={inputCls} placeholder="./media/badges/badge-name.png" value={manual.imageUrl} onChange={(e) => setManual({ ...manual, imageUrl: e.target.value })} />
            </div>
          </div>
          <button type="button" disabled={busy} onClick={() => void handleManualAdd()} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" />
            <span>Add as Draft</span>
          </button>
        </div>

        {/* CSV / JSON Import */}
        <div className="surface-card rounded-xl p-6 space-y-4">
          <h3 className="font-semibold text-sm">Bulk Import (CSV / JSON)</h3>
          <div>
            <label className={labelCls}>Upload CSV or JSON File</label>
            <input type="file" accept=".csv,.json,text/csv,application/json" onChange={handleFileUpload} disabled={busy} className="text-xs" />
            <p className="text-[11px] text-slate-500 mt-1.5">
              Expected CSV headers: <span className="font-mono">title, issuer, category, source, issueDate, credentialId, verificationUrl, imageUrl</span>
            </p>
          </div>
          <div>
            <label className={labelCls}>Or Paste JSON Array</label>
            <textarea
              rows={7}
              className={`${inputCls} font-mono text-xs`}
              placeholder='[{"title": "...", "issuer": "IBM", "source": "credly", "issueDate": "May 5, 2026"}]'
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
            />
          </div>
          <button type="button" disabled={busy || !jsonText.trim()} onClick={() => void handleJsonImport()} className={btnPrimaryCls}>
            <FileUp className="w-4 h-4" />
            <span>Import JSON as Drafts</span>
          </button>
        </div>
      </div>
    </div>
  );
}
