// Compresses an uploaded image file client-side into a compact raster data URI
// (WebP/JPEG) so it can be displayed immediately on both preview and GitHub Pages
// without requiring Firebase Storage.
const MAX_DIMENSION = 900;
const TARGET_MAX_BYTES = 200 * 1024; // ~200 KB encoded string safety cap (well under Firestore 1 MB limit)

export async function compressImageToDataUrl(file: File): Promise<{
  dataUrl: string;
  mimeType: string;
  approxBytes: number;
}> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (PNG, JPEG, WebP, or GIF).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    let width = Math.max(1, Math.round((img.naturalWidth || 400) * scale));
    let height = Math.max(1, Math.round((img.naturalHeight || 400) * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is unavailable in this browser.');

    const tryEncode = (mime: 'image/webp' | 'image/jpeg', startW: number, startH: number) => {
      let w = startW;
      let h = startH;
      let url = '';
      for (let attempt = 0; attempt < 6; attempt += 1) {
        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#e5e9f0';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);

        const quality = Math.max(0.42, 0.84 - attempt * 0.09);
        url = canvas.toDataURL(mime, quality);
        if (url.length <= TARGET_MAX_BYTES && url.startsWith(`data:${mime};`)) {
          return { url, mime };
        }
        // If browser silently fell back to PNG instead of WebP, stop early and use JPEG.
        if (mime === 'image/webp' && !url.startsWith('data:image/webp;')) {
          return { url, mime: 'image/png' as const };
        }

        w = Math.max(220, Math.round(w * 0.78));
        h = Math.max(220, Math.round(h * 0.78));
      }
      return { url, mime };
    };

    const preserveAlpha = file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/gif';
    const initialMime = preserveAlpha ? 'image/webp' : 'image/jpeg';
    let encoded = tryEncode(initialMime, width, height);

    if (
      initialMime === 'image/webp' &&
      (encoded.mime !== 'image/webp' || encoded.url.length > TARGET_MAX_BYTES)
    ) {
      encoded = tryEncode('image/jpeg', width, height);
    }

    if (!encoded.url || encoded.url.length > 320 * 1024) {
      throw new Error('Image is still too large after compression. Please use a smaller image.');
    }

    return {
      dataUrl: encoded.url,
      mimeType: encoded.mime,
      approxBytes: encoded.url.length,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
