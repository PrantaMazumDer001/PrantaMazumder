import { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#9a9a9a] via-[#929292] to-[#8a8a8a] dark:from-[#172033] dark:via-[#111827] dark:to-[#0f1f33] text-[var(--text-muted)] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shield className="w-8 h-8 opacity-45 mb-2" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="text-xs font-medium px-4 text-center line-clamp-2 opacity-75">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  const isDataUri = src.startsWith('data:');

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy={isDataUri ? undefined : 'no-referrer'}
      loading={isDataUri ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
