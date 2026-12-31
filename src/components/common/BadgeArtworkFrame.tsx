import { SafeImage } from './SafeImage';

interface BadgeArtworkFrameProps {
  src: string;
  alt: string;
  fallbackLabel?: string;
  className?: string;
  imageClassName?: string;
  paddingClass?: string;
}

/**
 * Displays square, circular, or wide badge/certificate artwork edge-to-edge
 * with a softly blurred color-matched ambient backdrop so the sides never look
 * blank or letterboxed while keeping the full emblem crisp and uncropped.
 */
export function BadgeArtworkFrame({
  src,
  alt,
  fallbackLabel,
  className = 'aspect-[16/10] w-full',
  imageClassName = '',
  paddingClass = 'p-2.5',
}: BadgeArtworkFrameProps) {
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center bg-[#929292] dark:bg-[#0B1120] ${className}`}
    >
      {/* Ambient blurred edge-to-edge fill derived from the artwork itself */}
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-65 dark:opacity-55 saturate-150"
      />
      {/* Balanced subtle scrim so foreground badge pops cleanly on both light and dark themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#7e7e7e]/30 via-[#929292]/15 to-[#767676]/35 dark:from-slate-950/35 dark:via-slate-900/15 dark:to-slate-950/45"
      />
      {/* Crisp uncropped centered badge/certificate */}
      <SafeImage
        src={src}
        alt={alt}
        fallbackLabel={fallbackLabel}
        className={`relative z-10 max-w-full max-h-full w-full h-full object-contain drop-shadow-[0_10px_22px_rgba(15,23,42,0.28)] ${paddingClass} ${imageClassName}`}
      />
    </div>
  );
}
