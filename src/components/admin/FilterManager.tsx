import {
  ArrowDown,
  ArrowUp,
  Award,
  BookMarked,
  FolderKanban,
  Layers,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DEFAULT_FILTERS } from '../../data/verifiedBaseline';
import { saveSiteSetting } from '../../services/firestoreService';
import type { FilterOptionItem, FilterSettings } from '../../types/portfolio';
import { btnPrimaryCls, btnSecondaryCls, inputCls } from './adminStyles';

type FilterTabId = 'credentials' | 'exploring' | 'publications' | 'projects';

interface FilterManagerProps {
  filters: FilterSettings;
  onSaved: () => Promise<void>;
}

const TAB_ITEMS: Array<{ id: FilterTabId; label: string; icon: typeof Award; description: string }> = [
  {
    id: 'credentials',
    label: 'Credentials',
    icon: Award,
    description: 'Manage Badge & Certificate sources, issuer chips, categories, and certificate types.',
  },
  {
    id: 'exploring',
    label: 'Exploring',
    icon: Layers,
    description: 'Edit, reorder, or remove category tabs in Currently Exploring & Building.',
  },
  {
    id: 'publications',
    label: 'Research & Publications',
    icon: BookMarked,
    description: 'Customize publication type filter tabs and secondary dropdown filters.',
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: FolderKanban,
    description: 'Configure filter options for Research Projects, Web Development Projects, and Other Projects.',
  },
];

function toSafeKey(label: string, existingKeys: Set<string>): string {
  const base =
    label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'filter';
  if (!existingKeys.has(base)) return base;
  let suffix = 2;
  while (existingKeys.has(`${base}_${suffix}`)) {
    suffix += 1;
  }
  return `${base}_${suffix}`;
}

function FilterListEditor({
  title,
  description,
  items,
  onChange,
  placeholder,
  showKeywords = false,
  preserveExactKeyOnCreate = false,
}: {
  title: string;
  description: string;
  items: FilterOptionItem[];
  onChange: (next: FilterOptionItem[]) => void;
  placeholder: string;
  showKeywords?: boolean;
  preserveExactKeyOnCreate?: boolean;
}) {
  const [newLabel, setNewLabel] = useState('');
  const [newKeywords, setNewKeywords] = useState('');

  const handleAdd = () => {
    const cleanLabel = newLabel.trim();
    if (!cleanLabel) return;
    const existingKeys = new Set(items.map((i) => i.key));
    const key = preserveExactKeyOnCreate
      ? cleanLabel
      : toSafeKey(cleanLabel, existingKeys);
    if (existingKeys.has(key)) return;

    const kwList = newKeywords
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const created: FilterOptionItem = {
      key,
      label: cleanLabel,
      ...(showKeywords
        ? { keywords: kwList.length > 0 ? kwList : [cleanLabel.toLowerCase()] }
        : {}),
    };

    onChange([...items, created]);
    setNewLabel('');
    setNewKeywords('');
  };

  const handleUpdateLabel = (idx: number, label: string) => {
    const next = items.map((item, i) => {
      if (i !== idx) return item;
      return { ...item, label };
    });
    onChange(next);
  };

  const handleUpdateKeywords = (idx: number, raw: string) => {
    const keywords = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const next = items.map((item, i) => {
      if (i !== idx) return item;
      return { ...item, keywords };
    });
    onChange(next);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  const handleRemove = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="surface-card rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
            {description}
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          {items.length} active
        </span>
      </div>

      {/* Add Filter Row */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          aria-label={`Add filter to ${title}`}
          className={`${inputCls} flex-1`}
        />
        {showKeywords && (
          <input
            type="text"
            value={newKeywords}
            onChange={(e) => setNewKeywords(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAdd();
              }
            }}
            placeholder="Match keywords (comma-separated, optional)"
            aria-label={`Match keywords for ${title}`}
            className={`${inputCls} sm:w-64`}
          />
        )}
        <button
          type="button"
          onClick={handleAdd}
          disabled={!newLabel.trim()}
          className={`${btnSecondaryCls} shrink-0 disabled:opacity-50`}
        >
          <Plus className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <span>Add Filter</span>
        </button>
      </div>

      {/* Active Filters List */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
          No active filters in this group. Add a filter above to display it on the public website.
        </div>
      ) : (
        <div className="divide-y divide-slate-500/30 dark:divide-slate-800/80 rounded-xl border border-slate-500/35 dark:border-slate-800 bg-[#979797] dark:bg-[#0E1525]/60">
          {items.map((item, idx) => (
            <div
              key={`${item.key}-${idx}`}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 w-5 shrink-0 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => handleUpdateLabel(idx, e.target.value)}
                  aria-label={`Filter label ${item.label}`}
                  className={`${inputCls} flex-1 py-1.5 text-xs sm:text-sm`}
                />
              </div>

              {showKeywords && (
                <input
                  type="text"
                  value={(item.keywords ?? []).join(', ')}
                  onChange={(e) => handleUpdateKeywords(idx, e.target.value)}
                  placeholder="Match keywords..."
                  aria-label={`Keywords for ${item.label}`}
                  className={`${inputCls} sm:w-52 py-1.5 text-xs font-mono`}
                />
              )}

              <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0">
                <span
                  title={`Internal match key: ${item.key}`}
                  className="text-[11px] font-mono text-slate-400 dark:text-slate-500 max-w-[110px] truncate mr-1"
                >
                  {item.key}
                </span>
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move ${item.label} up`}
                  title="Move up"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-500/60 disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label={`Move ${item.label} down`}
                  title="Move down"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-500/60 disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove ${item.label}`}
                  title="Remove filter"
                  className="p-1.5 rounded-lg border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function FilterManager({ filters, onSaved }: FilterManagerProps) {
  const [draft, setDraft] = useState<FilterSettings>({ ...DEFAULT_FILTERS, ...filters });
  const [activeTab, setActiveTab] = useState<FilterTabId>('credentials');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    setDraft({ ...DEFAULT_FILTERS, ...filters });
  }, [filters]);

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      await saveSiteSetting('filters', draft);
      setMsg('Filter settings saved and synchronized with the public portfolio.');
      await onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to save filter settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetTab = () => {
    setMsg('');
    setErr('');
    if (activeTab === 'credentials') {
      setDraft((prev) => ({
        ...prev,
        badgeSources: DEFAULT_FILTERS.badgeSources,
        certificateSources: DEFAULT_FILTERS.certificateSources,
        credentialIssuers: DEFAULT_FILTERS.credentialIssuers,
        credentialCategories: DEFAULT_FILTERS.credentialCategories,
        certificateTypes: DEFAULT_FILTERS.certificateTypes,
      }));
    } else if (activeTab === 'exploring') {
      setDraft((prev) => ({
        ...prev,
        presentWorkCategories: DEFAULT_FILTERS.presentWorkCategories,
      }));
    } else if (activeTab === 'publications') {
      setDraft((prev) => ({
        ...prev,
        publicationTypes: DEFAULT_FILTERS.publicationTypes,
        publicationShowYearFilter: DEFAULT_FILTERS.publicationShowYearFilter,
        publicationShowDomainFilter: DEFAULT_FILTERS.publicationShowDomainFilter,
        publicationShowPublisherFilter: DEFAULT_FILTERS.publicationShowPublisherFilter,
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        researchProjectCategories: DEFAULT_FILTERS.researchProjectCategories,
        webDevCategories: DEFAULT_FILTERS.webDevCategories,
        otherProjectCategories: DEFAULT_FILTERS.otherProjectCategories,
      }));
    }
    setMsg('Restored defaults for this section. Click Save Filter Changes to apply live.');
  };

  const currentTabInfo = TAB_ITEMS.find((t) => t.id === activeTab)!;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h2 className="font-display text-xl font-semibold">Filter Management</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Add, rename, reorder, or remove visitor filter options across Credentials, Exploring, Research &amp; Publications, and Projects.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={handleResetTab} className={btnSecondaryCls}>
            <RotateCcw className="w-4 h-4" />
            <span>Reset Tab Defaults</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className={btnPrimaryCls}
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Filter Changes'}</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
          {err}
        </div>
      )}

      {/* Clean Section Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {TAB_ITEMS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const count =
            tab.id === 'credentials'
              ? draft.badgeSources.length +
                draft.certificateSources.length +
                draft.credentialIssuers.length +
                draft.credentialCategories.length +
                draft.certificateTypes.length
              : tab.id === 'exploring'
                ? draft.presentWorkCategories.length
                : tab.id === 'publications'
                  ? draft.publicationTypes.length
                  : draft.researchProjectCategories.length +
                    draft.webDevCategories.length +
                    draft.otherProjectCategories.length;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                active
                  ? 'border-cyan-500 bg-cyan-500/8 dark:bg-cyan-400/10 shadow-sm'
                  : 'border-slate-500/35 dark:border-slate-800 bg-[#9d9d9d] dark:bg-[#11192c] hover:border-cyan-600/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Icon
                  className={`w-4 h-4 ${
                    active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {count} items
                </span>
              </div>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {tab.label}
              </p>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {currentTabInfo.description}
      </p>

      {/* ================================================================ */}
      {/* TAB 1: CREDENTIALS                                               */}
      {/* ================================================================ */}
      {activeTab === 'credentials' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <FilterListEditor
              title="Badges Source Filters"
              description='Buttons shown above the Badges grid (after "All Sources").'
              items={draft.badgeSources}
              onChange={(badgeSources) => setDraft({ ...draft, badgeSources })}
              placeholder="Add badge source (e.g., Coursera, AWS)..."
              showKeywords
            />
            <FilterListEditor
              title="Certificates Source Filters"
              description='Buttons shown above the Certificates grid (after "All Sources").'
              items={draft.certificateSources}
              onChange={(certificateSources) => setDraft({ ...draft, certificateSources })}
              placeholder="Add certificate source (e.g., Coursera, edX)..."
              showKeywords
            />
          </div>

          <FilterListEditor
            title="Issuer Sub-Filters (Badges & Certificates)"
            description="Organization buttons under Issuer:. Use comma-separated match keywords to match issuer names automatically; keep key 'others' as catch-all."
            items={draft.credentialIssuers}
            onChange={(credentialIssuers) => setDraft({ ...draft, credentialIssuers })}
            placeholder="Add issuer (e.g., AWS, CompTIA, Red Hat)..."
            showKeywords
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <FilterListEditor
              title="Credential Category Dropdown"
              description="Category options inside Badges and Certificates filter dropdowns and Admin credential editor."
              items={draft.credentialCategories}
              onChange={(credentialCategories) => setDraft({ ...draft, credentialCategories })}
              placeholder="Add credential category..."
              preserveExactKeyOnCreate
            />
            <FilterListEditor
              title="Certificate Type Sub-Filters"
              description="Buttons shown under Type: inside the Certificates subsection."
              items={draft.certificateTypes}
              onChange={(certificateTypes) => setDraft({ ...draft, certificateTypes })}
              placeholder="Add certificate type..."
              preserveExactKeyOnCreate
            />
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: EXPLORING                                                 */}
      {/* ================================================================ */}
      {activeTab === 'exploring' && (
        <div className="space-y-5">
          <FilterListEditor
            title="Exploring Category Tabs"
            description='Filter tabs rendered in Currently Exploring & Building (after "All"). You can add custom domain filters using comma-separated match keywords, rename labels, reorder, or remove unused tabs.'
            items={draft.presentWorkCategories}
            onChange={(presentWorkCategories) => setDraft({ ...draft, presentWorkCategories })}
            placeholder="Add exploring filter tab..."
            showKeywords
            preserveExactKeyOnCreate
          />
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 3: RESEARCH & PUBLICATIONS                                   */}
      {/* ================================================================ */}
      {activeTab === 'publications' && (
        <div className="space-y-5">
          <FilterListEditor
            title="Publication Type Tabs"
            description='Top category filter tabs shown under Research & Publications (after "All Publications"). Remove unneeded types, reorder tabs, or add custom domain/keyword tabs.'
            items={draft.publicationTypes}
            onChange={(publicationTypes) => setDraft({ ...draft, publicationTypes })}
            placeholder="Add publication tab (e.g., Patents, Whitepapers)..."
            showKeywords
          />

          <div className="surface-card rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Secondary Dropdown Filters
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control which dropdown filter selectors appear alongside the search box when publications are published.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs sm:text-sm">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.publicationShowYearFilter}
                  onChange={(e) =>
                    setDraft({ ...draft, publicationShowYearFilter: e.target.checked })
                  }
                />
                <span>Show Year Filter</span>
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.publicationShowDomainFilter}
                  onChange={(e) =>
                    setDraft({ ...draft, publicationShowDomainFilter: e.target.checked })
                  }
                />
                <span>Show Research Domain Filter</span>
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.publicationShowPublisherFilter}
                  onChange={(e) =>
                    setDraft({ ...draft, publicationShowPublisherFilter: e.target.checked })
                  }
                />
                <span>Show Publisher Filter</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 4: PROJECTS                                                  */}
      {/* ================================================================ */}
      {activeTab === 'projects' && (
        <div className="space-y-5">
          <FilterListEditor
            title="1. Research Projects Category Filters"
            description="Filter buttons displayed under Research Projects inside the Projects section."
            items={draft.researchProjectCategories}
            onChange={(researchProjectCategories) =>
              setDraft({ ...draft, researchProjectCategories })
            }
            placeholder="Add research project category (e.g., Zero-Trust Systems)..."
            showKeywords
            preserveExactKeyOnCreate
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <FilterListEditor
              title="2. Web Development Category Filters"
              description="Categories available in the Web Development Projects filter dropdown and Admin editor."
              items={draft.webDevCategories}
              onChange={(webDevCategories) => setDraft({ ...draft, webDevCategories })}
              placeholder="Add web project category (e.g., SaaS Dashboards)..."
              preserveExactKeyOnCreate
            />
            <FilterListEditor
              title="3. Other Projects Category Filters"
              description="Optional filter buttons displayed under Other Projects when projects exist in this track."
              items={draft.otherProjectCategories}
              onChange={(otherProjectCategories) =>
                setDraft({ ...draft, otherProjectCategories })
              }
              placeholder="Add other project category (e.g., CLI Tools, Automation)..."
              showKeywords
              preserveExactKeyOnCreate
            />
          </div>
        </div>
      )}
    </div>
  );
}
