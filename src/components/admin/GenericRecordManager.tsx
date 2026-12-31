import { ArrowDown, ArrowUp, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  deleteContentRecord,
  saveContentRecord,
  type ContentCollectionName,
} from '../../services/firestoreService';
import type { BaseRecord, MediaCategory } from '../../types/portfolio';
import { generateSafeId } from '../../utils/safeUrl';
import { Modal } from '../common/Modal';
import { btnDangerCls, btnPrimaryCls, btnSecondaryCls, inputCls, labelCls, statusTextColor } from './adminStyles';
import { FileUploadControl } from './FileUploadControl';

export interface FieldSpec {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'list' | 'checkbox' | 'uploadImage';
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
  required?: boolean;
  fullWidth?: boolean;
  mediaCategory?: MediaCategory;
}

interface GenericRecordManagerProps<T extends BaseRecord> {
  title: string;
  description: string;
  collectionName: ContentCollectionName;
  records: T[];
  fields: FieldSpec[];
  primaryField: keyof T;
  secondaryField?: keyof T;
  defaultValues: Partial<T>;
  onRefresh: () => Promise<void>;
}

export function GenericRecordManager<T extends BaseRecord>({
  title,
  description,
  collectionName,
  records,
  fields,
  primaryField,
  secondaryField,
  defaultValues,
  onRefresh,
}: GenericRecordManagerProps<T>) {
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter((rec) => {
      const p = String(rec[primaryField] ?? '').toLowerCase();
      const s = secondaryField ? String(rec[secondaryField] ?? '').toLowerCase() : '';
      return p.includes(q) || s.includes(q);
    });
  }, [records, search, primaryField, secondaryField]);

  const handleTogglePublish = async (rec: T) => {
    setError('');
    try {
      const nextStatus = rec.status === 'published' ? 'draft' : 'published';
      await saveContentRecord(
        collectionName,
        { ...rec, status: nextStatus, isVisible: nextStatus === 'published' ? true : rec.isVisible },
        false
      );
      setFeedback(nextStatus === 'published' ? 'Published.' : 'Moved to draft.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleMove = async (rec: T, direction: -1 | 1) => {
    const idx = records.findIndex((r) => r.id === rec.id);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= records.length) return;
    const reordered = [...records];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);
    try {
      const updates = reordered
        .map((item, orderIdx) => ({ item, nextOrder: orderIdx + 1 }))
        .filter(({ item, nextOrder }) => item.displayOrder !== nextOrder);
      await Promise.all(
        updates.map(({ item, nextOrder }) =>
          saveContentRecord(collectionName, { ...item, displayOrder: nextOrder }, false)
        )
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reorder entries.');
    }
  };

  const openNew = () => {
    setError('');
    setFeedback('');
    setIsNew(true);
    setEditing({
      id: generateSafeId(collectionName.slice(0, 6)),
      status: 'draft',
      isVisible: true,
      displayOrder: records.length + 1,
      ...defaultValues,
    });
  };

  const openEdit = (rec: T) => {
    setError('');
    setFeedback('');
    setIsNew(false);
    const copy: Record<string, unknown> = { ...(rec as unknown as Record<string, unknown>) };
    for (const f of fields) {
      if (f.type === 'list' && Array.isArray(copy[f.key])) {
        copy[f.key] = (copy[f.key] as string[]).join(', ');
      }
    }
    setEditing(copy);
  };

  const handleSave = async (overrideStatus?: 'draft' | 'published' | 'archived') => {
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      const payload: Record<string, unknown> = { ...editing };
      for (const f of fields) {
        if (f.type === 'list') {
          const val = payload[f.key];
          payload[f.key] =
            typeof val === 'string'
              ? val
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
              : Array.isArray(val)
                ? val
                : [];
        } else if (f.key === String(primaryField) && !String(payload[f.key] ?? '').trim()) {
          payload[f.key] = 'Untitled';
        }
      }
      if (overrideStatus) {
        payload.status = overrideStatus;
        if (overrideStatus === 'published') payload.isVisible = true;
      }
      await saveContentRecord(collectionName, payload as T, isNew);
      setEditing(null);
      setFeedback(overrideStatus === 'published' ? 'Published successfully.' : 'Saved successfully.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteContentRecord(
        collectionName,
        deleteTarget.id,
        String(deleteTarget[primaryField] ?? deleteTarget.id)
      );
      setDeleteTarget(null);
      setFeedback('Record deleted.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete record.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
        </div>
        <button type="button" onClick={openNew} className={btnPrimaryCls}>
          <Plus className="w-4 h-4" />
          <span>Add Entry</span>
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

      {records.length > 0 && (
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
            className={`${inputCls} pl-9`}
          />
        </div>
      )}

      {filteredRecords.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-500">
          {records.length === 0
            ? 'No entries found in Firestore yet. Add a new entry above or initialize verified baseline data under Account & Security.'
            : 'No entries match your search.'}
        </div>
      ) : (
        <div className="surface-card rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-500/35 dark:border-slate-800 bg-[#949494] dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Title / Name</th>
                {secondaryField && <th className="px-4 py-3 font-medium">Details</th>}
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {filteredRecords.map((rec, idx) => (
                <tr key={rec.id} className="hover:bg-[#9b9b9b] dark:hover:bg-slate-900/35">
                  <td className="px-4 py-3 font-medium max-w-sm truncate">
                    {String(rec[primaryField] ?? '')}
                  </td>
                  {secondaryField && (
                    <td className="px-4 py-3 text-xs text-slate-500 max-w-xs truncate">
                      {String(rec[secondaryField] ?? '—')}
                    </td>
                  )}
                  <td className="px-4 py-3 text-xs font-mono tabular-nums">{rec.displayOrder}</td>
                  <td className={`px-4 py-3 text-xs font-medium capitalize ${statusTextColor(rec.status)}`}>
                    {rec.status}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleMove(rec, -1)}
                        disabled={idx === 0 || Boolean(search)}
                        title="Move up"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleMove(rec, 1)}
                        disabled={idx === filteredRecords.length - 1 || Boolean(search)}
                        title="Move down"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleTogglePublish(rec)}
                        className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                      >
                        {rec.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(rec)}
                        className="px-2.5 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 hover:border-cyan-500/60 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(rec)}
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

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`${isNew ? 'Add' : 'Edit'} ${title}`}
        maxWidthClass="max-w-2xl"
      >
        {editing && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map((f) => (
                <div key={f.key} className={f.fullWidth ? 'sm:col-span-2' : ''}>
                  {f.type === 'checkbox' ? (
                    <label className="inline-flex items-center gap-2 text-xs cursor-pointer pt-5">
                      <input
                        type="checkbox"
                        checked={Boolean(editing[f.key])}
                        onChange={(e) => setEditing({ ...editing, [f.key]: e.target.checked })}
                      />
                      <span>{f.label}</span>
                    </label>
                  ) : (
                    <>
                      <label className={labelCls}>{f.label}</label>
                      {f.type === 'textarea' ? (
                        <textarea
                          rows={3}
                          className={inputCls}
                          placeholder={f.placeholder}
                          value={String(editing[f.key] ?? '')}
                          onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                        />
                      ) : f.type === 'select' ? (
                        <select
                          className={inputCls}
                          value={String(editing[f.key] ?? '')}
                          onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                        >
                          {(f.options ?? []).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : f.type === 'uploadImage' ? (
                        <div className="space-y-2">
                          <input
                            className={inputCls}
                            placeholder="https://..."
                            value={String(editing[f.key] ?? '')}
                            onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                          />
                          <FileUploadControl
                            label="Upload Image"
                            category={f.mediaCategory ?? 'project'}
                            isPublic={true}
                            accept="image"
                            currentUrl={String(editing[f.key] ?? '')}
                            onUploaded={(url) => setEditing({ ...editing, [f.key]: url })}
                          />
                        </div>
                      ) : (
                        <input
                          className={inputCls}
                          placeholder={f.placeholder}
                          value={String(editing[f.key] ?? '')}
                          onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                        />
                      )}
                    </>
                  )}
                </div>
              ))}

              <div>
                <label className={labelCls}>Workflow Status</label>
                <select
                  className={inputCls}
                  value={String(editing.status ?? 'draft')}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Display Order</label>
                <input
                  type="number"
                  className={inputCls}
                  value={Number(editing.displayOrder ?? 0)}
                  onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.isVisible)}
                    onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                  />
                  <span>Visible on public website when published</span>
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

      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Confirm Delete" maxWidthClass="max-w-md">
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
          Delete <strong>{String(deleteTarget?.[primaryField] ?? '')}</strong>?
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className={btnSecondaryCls}>Cancel</button>
          <button type="button" onClick={() => void handleDelete()} className={btnDangerCls}>Delete</button>
        </div>
      </Modal>
    </div>
  );
}
