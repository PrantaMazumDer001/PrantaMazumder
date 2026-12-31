import type { MediaCategory } from '../types/portfolio';

export const CATEGORY_FOLDER_MAP: Record<MediaCategory, string> = {
  profile: 'profile',
  badge: 'badges',
  certificate: 'certificates',
  paper: 'papers',
  project: 'projects',
  diagram: 'projects',
  cv: 'cv',
  other: 'projects',
};

export function getLocalFolderPath(category: MediaCategory): string {
  return `public/media/${CATEGORY_FOLDER_MAP[category]}/`;
}

export function buildLocalMediaUrl(category: MediaCategory, rawFileName: string): string {
  const cleanName = rawFileName
    .trim()
    .replace(/^.*[\\/]/, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_');
  return `./media/${CATEGORY_FOLDER_MAP[category]}/${cleanName}`;
}

// Auto-discovers any bundled images placed under src/assets/images/
const bundledImageModules = import.meta.glob<{ default: string }>(
  '../assets/images/*.{png,jpg,jpeg,webp,gif}',
  { eager: true }
);

export interface BundledAssetItem {
  name: string;
  url: string;
}

export interface SavedLocalAsset {
  name: string;
  label: string;
  category: MediaCategory;
  orientation: 'Portrait' | 'Landscape';
  url: string;
  storagePath: string;
}

export const SAVED_PROFILE_PHOTOS: SavedLocalAsset[] = [
  {
    name: 'pranta-golden-hour-hat.jpg',
    label: 'Golden-hour close-up (hat & sunglasses)',
    category: 'profile',
    orientation: 'Portrait',
    url: './media/profile/pranta-golden-hour-hat.jpg',
    storagePath: 'public/media/profile/pranta-golden-hour-hat.jpg',
  },
  {
    name: 'pranta-golden-hour-smile.jpg',
    label: 'Golden-hour outdoor smile',
    category: 'profile',
    orientation: 'Landscape',
    url: './media/profile/pranta-golden-hour-smile.jpg',
    storagePath: 'public/media/profile/pranta-golden-hour-smile.jpg',
  },
  {
    name: 'pranta-cafe-hat-glasses.jpg',
    label: 'Indoor cafe portrait (hat & glasses)',
    category: 'profile',
    orientation: 'Portrait',
    url: './media/profile/pranta-cafe-hat-glasses.jpg',
    storagePath: 'public/media/profile/pranta-cafe-hat-glasses.jpg',
  },
  {
    name: 'pranta-restaurant-booth.jpg',
    label: 'Restaurant booth (glasses, brown polo)',
    category: 'profile',
    orientation: 'Portrait',
    url: './media/profile/pranta-restaurant-booth.jpg',
    storagePath: 'public/media/profile/pranta-restaurant-booth.jpg',
  },
  {
    name: 'pranta-pan-pizza-wall.jpg',
    label: 'Seated beside wooden wall',
    category: 'profile',
    orientation: 'Landscape',
    url: './media/profile/pranta-pan-pizza-wall.jpg',
    storagePath: 'public/media/profile/pranta-pan-pizza-wall.jpg',
  },
  {
    name: 'pranta-lakeside-bench-front.jpg',
    label: 'Lakeside bench facing camera',
    category: 'profile',
    orientation: 'Portrait',
    url: './media/profile/pranta-lakeside-bench-front.jpg',
    storagePath: 'public/media/profile/pranta-lakeside-bench-front.jpg',
  },
  {
    name: 'pranta-lakeside-bench-side.jpg',
    label: 'Lakeside bench looking over water',
    category: 'profile',
    orientation: 'Portrait',
    url: './media/profile/pranta-lakeside-bench-side.jpg',
    storagePath: 'public/media/profile/pranta-lakeside-bench-side.jpg',
  },
  {
    name: 'pranta-lakeside-railing-sky.jpg',
    label: 'Lakeside railing & open sky',
    category: 'profile',
    orientation: 'Portrait',
    url: './media/profile/pranta-lakeside-railing-sky.jpg',
    storagePath: 'public/media/profile/pranta-lakeside-railing-sky.jpg',
  },
  {
    name: 'pranta-lakeside-bench-wide.jpg',
    label: 'Wide lakeside bench',
    category: 'profile',
    orientation: 'Landscape',
    url: './media/profile/pranta-lakeside-bench-wide.jpg',
    storagePath: 'public/media/profile/pranta-lakeside-bench-wide.jpg',
  },
];

export function getSavedProfilePhotos(): SavedLocalAsset[] {
  return SAVED_PROFILE_PHOTOS;
}

export function getBundledAssets(): BundledAssetItem[] {
  return Object.entries(bundledImageModules)
    .map(([path, mod]) => ({
      name: path.split('/').pop() || path,
      url: mod.default,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Kept as a no-op helper because binary files live locally in /public/media/ instead of Firebase Storage.
export async function deleteStorageFile(_storagePath?: string): Promise<void> {
  return;
}
