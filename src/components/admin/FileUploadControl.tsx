import { Check, Copy, ExternalLink, ImagePlus, Trash2, FolderOpen } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { saveMediaRecord } from '../../services/firestoreService';
import { compressImageToDataUrl } from '../../services/imageCompression';
import {
  buildLocalMediaUrl,
  getBundledAssets,
  getLocalFolderPath,
  getSavedProfilePhotos,
} from '../../services/storageService';
import type { MediaCategory } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/safeUrl';
import { SafeImage } from '../common/SafeImage';

interface FileUploadControlProps {
  label: string;
  category: MediaCategory;
  isPublic: boolean;
  accept: 'image' | 'pdf' | 'both';
  currentUrl?: string;
  onUploaded: (url: string, storagePath: string) => void;
}

export function FileUploadControl({
  label,
  category,
  isPublic,
  accept,
  currentUrl,
  onUploaded,
}: FileUploadControlProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [suggestedPath, setSuggestedPath] = useState('');
  const [selectedName, setSelectedName] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showBundled, setShowBundled] = useState(false);

  const folder = getLocalFolderPath(category);
  const savedPhotos = accept === 'pdf' ? [] : getSavedProfilePhotos();
  const bundled = accept === 'pdf' ? [] : getBundledAssets();
  const hasPickerItems = savedPhotos.length > 0 || bundled.length > 0;

  const acceptAttr =
    accept === 'image'
      ? 'image/jpeg,image/png,image/webp,image/gif'
      : accept === 'pdf'
        ? 'application/pdf'
        : 'image/jpeg,image/png,image/webp,image/gif,application/pdf';

  const handlePickLocalFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setNotice('');
    setSuggestedPath('');
    setBusy(true);

    try {
      if (file.type.startsWith('image/')) {
        // Compress client-side so the picture displays immediately on the public site & GitHub Pages
        const { dataUrl, mimeType, approxBytes } = await compressImageToDataUrl(file);
        onUploaded(dataUrl, `inline:${category}:${file.name}`);
        setSelectedName(file.name);
        setNotice(
          `Picture "${file.name}" attached and optimized (${Math.round(approxBytes / 1024)} KB). Click Save / Publish to show it publicly.`
        );
        try {
          await saveMediaRecord({
            name: file.name,
            category,
            url: dataUrl,
            storagePath: `inline:${category}:${file.name}`,
            mimeType,
            sizeBytes: approxBytes,
            isPublic,
            altText: file.name,
          });
        } catch {
          // Optional media index log — do not block image attachment
        }
      } else {
        const localUrl = buildLocalMediaUrl(category, file.name);
        setSelectedName(file.name);
        setSuggestedPath(localUrl);
        onUploaded(localUrl, `${folder}${file.name}`);
        try {
          await saveMediaRecord({
            name: file.name,
            category,
            url: localUrl,
            storagePath: `${folder}${file.name}`,
            mimeType: file.type,
            sizeBytes: file.size,
            isPublic,
            altText: file.name,
          });
        } catch {
          // Non-blocking
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to attach file.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleCopyPath = async () => {
    if (!suggestedPath) return;
    try {
      await navigator.clipboard.writeText(suggestedPath);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const safeUrl = sanitizeUrl(currentUrl);
  const isImagePreviewable = Boolean(safeUrl && accept !== 'pdf' && !safeUrl.toLowerCase().endsWith('.pdf'));

  return (
    <div className="space-y-2.5">
      {isImagePreviewable && (
        <div className="flex items-center gap-3 p-2 rounded-lg border border-slate-500/40 dark:border-zinc-800 bg-[#dbdbdb] dark:bg-[#14171b]">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-zinc-200 dark:bg-zinc-900 shrink-0 border border-zinc-300/60 dark:border-zinc-700/60">
            <SafeImage
              src={safeUrl}
              alt="Current selected preview"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-medium text-zinc-700 dark:text-zinc-200">
              Current picture attached
            </p>
            <p className="text-[10px] font-mono text-zinc-500 truncate mt-0.5">
              {safeUrl?.startsWith('data:') ? 'Uploaded image (stored directly)' : safeUrl}
            </p>
            <div className="flex items-center gap-2.5 mt-1.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-[11px] font-medium text-zinc-800 dark:text-zinc-200 underline underline-offset-2 cursor-pointer"
              >
                Change Picture
              </button>
              <button
                type="button"
                onClick={() => {
                  onUploaded('', '');
                  setNotice('');
                  setSuggestedPath('');
                }}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input ref={inputRef} type="file" accept={acceptAttr} onChange={handlePickLocalFile} className="hidden" />
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-500/45 dark:border-zinc-700 bg-[#d8d8d8] hover:bg-[#cbcbcb] dark:bg-[#1a1e24] text-slate-900 dark:text-zinc-100 hover:border-slate-700 transition-colors cursor-pointer disabled:opacity-60"
        >
          {accept === 'pdf' ? <FolderOpen className="w-3.5 h-3.5" /> : <ImagePlus className="w-3.5 h-3.5" />}
          <span>{busy ? 'Processing...' : label}</span>
        </button>

        {hasPickerItems && (
          <button
            type="button"
            onClick={() => setShowBundled((v) => !v)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-500 cursor-pointer"
          >
            {showBundled ? 'Hide saved images' : 'Choose saved image'}
          </button>
        )}

        {safeUrl && !safeUrl.startsWith('data:') && (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-zinc-700 dark:text-zinc-300 hover:underline"
          >
            <span>Open link</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      <p className="text-[11px] text-zinc-500 leading-relaxed">
        {accept === 'pdf'
          ? `PDFs are referenced from ${folder} (push to GitHub Pages) or any external HTTPS link.`
          : 'Upload an image directly to display it right away publicly, pick from your saved photos, or paste an image URL above.'}
      </p>

      {notice && (
        <div className="p-2.5 rounded-lg border border-slate-500/40 dark:border-zinc-700 bg-[#d6d6d6] dark:bg-zinc-800/70 text-[11px] text-slate-900 dark:text-zinc-200">
          {notice}
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-lg border border-zinc-400 dark:border-zinc-600 bg-zinc-200/70 dark:bg-zinc-900 text-[11px] text-zinc-900 dark:text-zinc-100">
          {error}
        </div>
      )}

      {suggestedPath && (
        <div className="p-2.5 rounded-lg border border-slate-500/40 dark:border-zinc-700 bg-[#d6d6d6] dark:bg-zinc-800/60 text-xs space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-zinc-800 dark:text-zinc-200 truncate">
              {suggestedPath}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyPath()}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-700 dark:text-zinc-300 shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
            Path saved to the field. Place <strong>{selectedName}</strong> inside <span className="font-mono">{folder}</span> in your repository and push to GitHub Pages so it loads live.
          </p>
        </div>
      )}

      {showBundled && hasPickerItems && (
        <div className="space-y-3 pt-2 rounded-xl border border-slate-500/40 dark:border-zinc-800 p-3 bg-[#dbdbdb] dark:bg-[#101318]">
          {savedPhotos.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                Your Saved Profile Photos (<span className="font-mono">public/media/profile/</span>)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {savedPhotos.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      onUploaded(item.url, item.storagePath);
                      setShowBundled(false);
                      setNotice(`Selected "${item.label}". Click Save / Publish to apply.`);
                    }}
                    className={`rounded-lg border p-1.5 hover:border-zinc-500 transition-colors text-left cursor-pointer ${
                      currentUrl === item.url
                        ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-200/70 dark:bg-zinc-800'
                        : 'border-slate-500/35 dark:border-zinc-800 bg-[#e3e3e3] dark:bg-[#16191e]'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.label}
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover object-top rounded mb-1 bg-zinc-900"
                    />
                    <span className="block text-[10px] font-medium truncate text-zinc-700 dark:text-zinc-200" title={item.label}>
                      {item.label}
                    </span>
                    <span className="block text-[9px] truncate font-mono text-zinc-500">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {bundled.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                Built-in Project Assets (<span className="font-mono">src/assets/images/</span>)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {bundled.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      onUploaded(item.url, `src/assets/images/${item.name}`);
                      setShowBundled(false);
                      setNotice(`Selected "${item.name}". Click Save / Publish to apply.`);
                    }}
                    className="rounded-lg border border-slate-500/35 dark:border-zinc-800 bg-[#e3e3e3] dark:bg-[#16191e] p-1.5 hover:border-slate-700 transition-colors text-left cursor-pointer"
                  >
                    <img
                      src={item.url}
                      alt={item.name}
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover rounded mb-1 bg-zinc-900"
                    />
                    <span className="block text-[10px] truncate text-zinc-600 dark:text-zinc-400">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
