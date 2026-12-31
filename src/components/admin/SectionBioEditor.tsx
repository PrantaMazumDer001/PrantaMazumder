import { FileText, RotateCcw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DEFAULT_SECTION_BIOS } from '../../data/verifiedBaseline';
import { saveSiteSetting } from '../../services/firestoreService';
import type { SectionBiosSettings } from '../../types/portfolio';
import { btnPrimaryCls, btnSecondaryCls, inputCls, labelCls } from './adminStyles';

export interface BioFieldSpec {
  key: keyof SectionBiosSettings;
  label: string;
  helper?: string;
  rows?: number;
  type?: 'input' | 'textarea';
  placeholder?: string;
}

interface SectionBioEditorProps {
  title: string;
  subtitle?: string;
  sectionBios: SectionBiosSettings;
  fields: BioFieldSpec[];
  onSaved: () => Promise<void>;
}

export function SectionBioEditor({
  title,
  subtitle = 'Changes save directly to your live site and update the public bio immediately.',
  sectionBios,
  fields,
  onSaved,
}: SectionBioEditorProps) {
  const [draft, setDraft] = useState<SectionBiosSettings>({
    ...DEFAULT_SECTION_BIOS,
    ...sectionBios,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    setDraft({ ...DEFAULT_SECTION_BIOS, ...sectionBios });
  }, [sectionBios]);

  const handleResetToDefault = () => {
    setMsg('');
    setErr('');
    setDraft((prev) => {
      const next = { ...prev };
      for (const f of fields) {
        next[f.key] = DEFAULT_SECTION_BIOS[f.key];
      }
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const merged: SectionBiosSettings = {
        ...DEFAULT_SECTION_BIOS,
        ...sectionBios,
      };
      for (const f of fields) {
        merged[f.key] = (draft[f.key] ?? '').trim();
      }
      await saveSiteSetting('sectionBios', merged);
      setMsg('Section bio saved and published live.');
      await onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to save section bio.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="surface-card rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-cyan-500/12 dark:bg-cyan-400/15 border border-cyan-500/25 flex items-center justify-center text-cyan-700 dark:text-cyan-300 shrink-0 mt-0.5">
            <FileText className="w-4 h-4" />
          </span>
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50">
              {title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={handleResetToDefault}
            className={btnSecondaryCls}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Default Text</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className={btnPrimaryCls}
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Bio'}</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
          {err}
        </div>
      )}

      <div className="space-y-4 pt-1">
        {fields.map((f) => (
          <div key={f.key}>
            <label className={labelCls}>{f.label}</label>
            {f.type === 'input' ? (
              <input
                type="text"
                className={inputCls}
                placeholder={f.placeholder}
                value={draft[f.key] ?? ''}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
              />
            ) : (
              <textarea
                rows={f.rows ?? 3}
                className={inputCls}
                placeholder={f.placeholder}
                value={draft[f.key] ?? ''}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
              />
            )}
            {f.helper && (
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{f.helper}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
