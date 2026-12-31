import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ADMIN_OWNER_EMAIL, auth, db, handleFirestoreError, OperationType } from '../firebase';
import type {
  Achievement,
  ActivityLog,
  AppearanceSettings,
  BaseRecord,
  ContactMessage,
  Credential,
  Education,
  Experience,
  FilterSettings,
  LearningPath,
  MediaAsset,
  PortfolioSnapshot,
  PresentWork,
  ProfileSettings,
  Project,
  Publication,
  ResearchProject,
  SectionBiosSettings,
  SeoSettings,
  Skill,
  SocialLink,
} from '../types/portfolio';
import {
  DEFAULT_APPEARANCE,
  DEFAULT_FILTERS,
  DEFAULT_PROFILE,
  DEFAULT_SECTION_BIOS,
  DEFAULT_SEO,
  VERIFIED_ACHIEVEMENTS,
  VERIFIED_CREDENTIALS,
  VERIFIED_EDUCATION,
  VERIFIED_EXPERIENCE,
  VERIFIED_LEARNING_PATHS,
  VERIFIED_PRESENT_WORKS,
  VERIFIED_PROJECTS,
  VERIFIED_RESEARCH_PROJECTS,
  VERIFIED_SKILLS,
  VERIFIED_SOCIAL_LINKS,
} from '../data/verifiedBaseline';
import { generateSafeId } from '../utils/safeUrl';

export type ContentCollectionName =
  | 'publications'
  | 'credentials'
  | 'skills'
  | 'learningPaths'
  | 'presentWorks'
  | 'researchProjects'
  | 'projects'
  | 'education'
  | 'experience'
  | 'achievements'
  | 'socialLinks';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

function sortByOrder<T extends { displayOrder?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export async function logActivity(action: string, entity: string, summary: string): Promise<void> {
  const email = auth.currentUser?.email;
  if (!email) return;
  try {
    const id = generateSafeId('log');
    await setDoc(doc(db, 'activityLogs', id), {
      action: action.slice(0, 80),
      entity: entity.slice(0, 80),
      summary: summary.slice(0, 400),
      actorEmail: email,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Activity log write skipped:', err);
  }
}

export async function fetchSiteSetting<T>(
  id: 'profile' | 'appearance' | 'seo' | 'filters' | 'sectionBios'
): Promise<T | null> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', id));
    if (!snap.exists()) return null;
    const payload = snap.data();
    return (payload?.data as T) ?? null;
  } catch (err) {
    console.warn(`Unable to load siteSettings/${id}, using verified default:`, err);
    return null;
  }
}

export async function saveSiteSetting<T extends object>(
  id: 'profile' | 'appearance' | 'seo' | 'filters' | 'sectionBios',
  data: T
): Promise<void> {
  try {
    await setDoc(doc(db, 'siteSettings', id), {
      id,
      data: stripUndefined(data as Record<string, unknown>),
      updatedAt: serverTimestamp(),
    });
    await logActivity('update', 'siteSettings', `Updated ${id} settings`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `siteSettings/${id}`);
  }
}

export async function fetchPublicCollection<T extends BaseRecord>(
  colName: ContentCollectionName,
  maxItems = 100
): Promise<T[] | null> {
  try {
    const q = query(
      collection(db, colName),
      where('status', '==', 'published'),
      where('isVisible', '==', true),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ ...d.data(), id: d.id } as T)));
  } catch (err) {
    console.warn(`Public read skipped for ${colName}:`, err);
    return null;
  }
}

export const LEGACY_EXPERIENCE_IDS = new Set([
  'exp-msc-ongoing',
  'exp-bsc-completed',
  'exp-ibm-quantum',
  'exp-google-skills',
]);

export function isLegacyEducationSeed(education: Education[] | null | undefined): boolean {
  if (!education || education.length === 0) return true;
  return education.every((e) => e.id === 'edu-msc-rmstu' || e.id === 'edu-bsc-rmstu');
}

export function isLegacyExperienceSeed(experience: Experience[] | null | undefined): boolean {
  if (!experience || experience.length === 0) return true;
  return experience.some((e) => LEGACY_EXPERIENCE_IDS.has(e.id));
}

export async function fetchPublicPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  const [
    profileDoc,
    appearanceDoc,
    seoDoc,
    filtersDoc,
    sectionBiosDoc,
    skills,
    credentials,
    learningPaths,
    presentWorks,
    publications,
    researchProjects,
    projects,
    education,
    experience,
    achievements,
    socialLinks,
  ] = await Promise.all([
    fetchSiteSetting<ProfileSettings>('profile'),
    fetchSiteSetting<AppearanceSettings>('appearance'),
    fetchSiteSetting<SeoSettings>('seo'),
    fetchSiteSetting<FilterSettings>('filters'),
    fetchSiteSetting<SectionBiosSettings>('sectionBios'),
    fetchPublicCollection<Skill>('skills', 150),
    fetchPublicCollection<Credential>('credentials', 150),
    fetchPublicCollection<LearningPath>('learningPaths', 80),
    fetchPublicCollection<PresentWork>('presentWorks', 100),
    fetchPublicCollection<Publication>('publications', 100),
    fetchPublicCollection<ResearchProject>('researchProjects', 60),
    fetchPublicCollection<Project>('projects', 80),
    fetchPublicCollection<Education>('education', 30),
    fetchPublicCollection<Experience>('experience', 60),
    fetchPublicCollection<Achievement>('achievements', 60),
    fetchPublicCollection<SocialLink>('socialLinks', 40),
  ]);

  // If Firestore collection already has documents OR was explicitly seeded via profile,
  // use live Firestore results. Otherwise gracefully display verified baseline info
  // (never fabricating publications or certificates).
  const isLiveMode = Boolean(profileDoc);

  // Detect legacy initial-seed records in Firestore (before Journey is synced in Admin)
  const hasLegacyEducationOnly =
    Boolean(education) &&
    education!.length > 0 &&
    education!.every((e) => e.id === 'edu-msc-rmstu' || e.id === 'edu-bsc-rmstu');

  const hasLegacyExperienceSeed =
    Boolean(experience) && experience!.some((e) => LEGACY_EXPERIENCE_IDS.has(e.id));

  const resolvedEducation =
    education && (education.length > 0 || isLiveMode) && !hasLegacyEducationOnly
      ? education
      : VERIFIED_EDUCATION;

  const resolvedExperience =
    experience && (experience.length > 0 || isLiveMode) && !hasLegacyExperienceSeed
      ? experience
      : VERIFIED_EXPERIENCE;

  return {
    profile: profileDoc ? { ...DEFAULT_PROFILE, ...profileDoc } : DEFAULT_PROFILE,
    appearance: appearanceDoc ? { ...DEFAULT_APPEARANCE, ...appearanceDoc } : DEFAULT_APPEARANCE,
    seo: seoDoc ? { ...DEFAULT_SEO, ...seoDoc } : DEFAULT_SEO,
    filters: filtersDoc ? { ...DEFAULT_FILTERS, ...filtersDoc } : DEFAULT_FILTERS,
    sectionBios: sectionBiosDoc
      ? { ...DEFAULT_SECTION_BIOS, ...sectionBiosDoc }
      : DEFAULT_SECTION_BIOS,
    skills: skills && (skills.length > 0 || isLiveMode) ? skills : VERIFIED_SKILLS,
    credentials:
      credentials && (credentials.length > 0 || isLiveMode) ? credentials : VERIFIED_CREDENTIALS,
    learningPaths:
      learningPaths && (learningPaths.length > 0 || isLiveMode) ? learningPaths : VERIFIED_LEARNING_PATHS,
    presentWorks:
      presentWorks && (presentWorks.length > 0 || isLiveMode) ? presentWorks : VERIFIED_PRESENT_WORKS,
    publications: publications ?? [],
    researchProjects:
      researchProjects && (researchProjects.length > 0 || isLiveMode)
        ? researchProjects
        : VERIFIED_RESEARCH_PROJECTS,
    projects: projects && (projects.length > 0 || isLiveMode) ? projects : VERIFIED_PROJECTS,
    education: resolvedEducation,
    experience: resolvedExperience,
    achievements:
      achievements && (achievements.length > 0 || isLiveMode) ? achievements : VERIFIED_ACHIEVEMENTS,
    socialLinks: socialLinks && (socialLinks.length > 0 || isLiveMode) ? socialLinks : VERIFIED_SOCIAL_LINKS,
  };
}

export async function fetchAdminCollection<T extends { id: string }>(
  colName: ContentCollectionName | 'contactMessages' | 'media' | 'activityLogs',
  maxItems = 200
): Promise<T[]> {
  try {
    const q =
      colName === 'activityLogs' || colName === 'contactMessages' || colName === 'media'
        ? query(collection(db, colName), orderBy('createdAt', 'desc'), limit(maxItems))
        : query(collection(db, colName), limit(maxItems));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ ...d.data(), id: d.id } as T));
    if (colName === 'activityLogs' || colName === 'contactMessages' || colName === 'media') {
      return rows;
    }
    return sortByOrder(rows as Array<T & { displayOrder?: number }>);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colName);
  }
}

export async function saveContentRecord<T extends BaseRecord>(
  colName: ContentCollectionName,
  record: T,
  isNew: boolean
): Promise<T> {
  const needsTimestamps =
    colName === 'publications' || colName === 'credentials' || colName === 'presentWorks';
  const id = record.id?.trim() || generateSafeId(colName.slice(0, 8));
  const payload = stripUndefined({
    ...(record as unknown as Record<string, unknown>),
    id,
  });
  delete payload.id;

  // Never allow client-sent timestamp strings to override server timestamps
  if (needsTimestamps) {
    if (isNew) {
      payload.createdAt = serverTimestamp();
    } else {
      delete payload.createdAt;
    }
    payload.updatedAt = serverTimestamp();
  } else {
    delete payload.createdAt;
    delete payload.updatedAt;
  }

  try {
    const ref = doc(db, colName, id);
    if (isNew) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
    const label =
      ('title' in record && typeof record.title === 'string' && record.title) ||
      ('name' in record && typeof record.name === 'string' && record.name) ||
      ('degree' in record && typeof record.degree === 'string' && record.degree) ||
      ('label' in record && typeof record.label === 'string' && record.label) ||
      id;
    await logActivity(isNew ? 'create' : 'update', colName, `${isNew ? 'Created' : 'Updated'} "${label}"`);
    return { ...record, id };
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `${colName}/${id}`);
  }
}

export async function deleteContentRecord(
  colName: ContentCollectionName | 'contactMessages' | 'media' | 'activityLogs',
  id: string,
  label?: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, colName, id));
    if (colName !== 'activityLogs') {
      await logActivity('delete', colName, `Deleted ${label ? `"${label}"` : id}`);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
  }
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const id = generateSafeId('msg');
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 180),
      subject: input.subject.trim().slice(0, 200),
      message: input.message.trim().slice(0, 4000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `contactMessages/${id}`);
  }
}

export async function updateContactMessageStatus(
  id: string,
  status: ContactMessage['status']
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
    await logActivity('update', 'contactMessages', `Marked message ${id} as ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${id}`);
  }
}

export async function saveMediaRecord(
  asset: Omit<MediaAsset, 'id' | 'createdAt'>,
  id = generateSafeId('media')
): Promise<MediaAsset> {
  try {
    const payload = stripUndefined({
      ...asset,
      createdAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'media', id), payload);
    await logActivity('upload', 'media', `Saved media "${asset.name}"`);
    return { ...asset, id };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `media/${id}`);
  }
}

export async function seedVerifiedBaselineToFirestore(): Promise<number> {
  if (!auth.currentUser || auth.currentUser.email !== ADMIN_OWNER_EMAIL) {
    throw new Error('Only the verified portfolio owner can initialize baseline records.');
  }
  const batch = writeBatch(db);
  let count = 0;

  batch.set(doc(db, 'siteSettings', 'profile'), {
    id: 'profile',
    data: DEFAULT_PROFILE,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'siteSettings', 'appearance'), {
    id: 'appearance',
    data: DEFAULT_APPEARANCE,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'siteSettings', 'seo'), {
    id: 'seo',
    data: DEFAULT_SEO,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'siteSettings', 'filters'), {
    id: 'filters',
    data: DEFAULT_FILTERS,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'siteSettings', 'sectionBios'), {
    id: 'sectionBios',
    data: DEFAULT_SECTION_BIOS,
    updatedAt: serverTimestamp(),
  });
  count += 5;

  const collectionsToSeed: Array<[ContentCollectionName, BaseRecord[]]> = [
    ['skills', VERIFIED_SKILLS],
    ['learningPaths', VERIFIED_LEARNING_PATHS],
    ['researchProjects', VERIFIED_RESEARCH_PROJECTS],
    ['projects', VERIFIED_PROJECTS],
    ['education', VERIFIED_EDUCATION],
    ['experience', VERIFIED_EXPERIENCE],
    ['achievements', VERIFIED_ACHIEVEMENTS],
    ['socialLinks', VERIFIED_SOCIAL_LINKS],
  ];

  for (const [colName, items] of collectionsToSeed) {
    for (const item of items) {
      const { id, ...rest } = item;
      batch.set(doc(db, colName, id), stripUndefined(rest as Record<string, unknown>));
      count += 1;
    }
  }

  for (const cred of VERIFIED_CREDENTIALS) {
    const { id, ...rest } = cred;
    batch.set(doc(db, 'credentials', id), {
      ...stripUndefined(rest as Record<string, unknown>),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  for (const pw of VERIFIED_PRESENT_WORKS) {
    const { id, ...rest } = pw;
    batch.set(doc(db, 'presentWorks', id), {
      ...stripUndefined(rest as Record<string, unknown>),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }

  await batch.commit();
  await logActivity('seed', 'portfolio', `Initialized ${count} verified baseline records (incl. Present Works, Credly skills & supplied badges)`);
  return count;
}

export async function syncJourneyRecordsToFirestore(
  existingEducation: Education[],
  existingExperience: Experience[],
  options: { syncAcademic?: boolean; syncProfessional?: boolean } = {
    syncAcademic: true,
    syncProfessional: true,
  }
): Promise<{ education: Education[]; experience: Experience[] }> {
  const batch = writeBatch(db);
  let writeCount = 0;

  let nextEducation = existingEducation;
  let nextExperience = existingExperience;

  if (options.syncAcademic) {
    for (const item of VERIFIED_EDUCATION) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'education', id), stripUndefined(rest as Record<string, unknown>));
      writeCount += 1;
    }
    const seededEduIds = new Set(VERIFIED_EDUCATION.map((e) => e.id));
    nextEducation = sortByOrder([
      ...VERIFIED_EDUCATION,
      ...existingEducation.filter((e) => !seededEduIds.has(e.id)),
    ]);
  }

  if (options.syncProfessional) {
    for (const item of existingExperience) {
      if (LEGACY_EXPERIENCE_IDS.has(item.id)) {
        batch.delete(doc(db, 'experience', item.id));
      }
    }
    for (const item of VERIFIED_EXPERIENCE) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'experience', id), stripUndefined(rest as Record<string, unknown>));
      writeCount += 1;
    }
    const seededExpIds = new Set(VERIFIED_EXPERIENCE.map((e) => e.id));
    nextExperience = sortByOrder([
      ...VERIFIED_EXPERIENCE,
      ...existingExperience.filter(
        (e) => !LEGACY_EXPERIENCE_IDS.has(e.id) && !seededExpIds.has(e.id)
      ),
    ]);
  }

  try {
    await batch.commit();
    await logActivity(
      'sync',
      'journey',
      `Synced ${writeCount} Academic/Professional Journey entries to Firestore`
    );
    return { education: nextEducation, experience: nextExperience };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'education/experience');
  }
}

export async function exportAllFirestoreData(): Promise<Record<string, unknown>> {
  const [
    profile,
    appearance,
    seo,
    filters,
    sectionBios,
    publications,
    credentials,
    skills,
    learningPaths,
    presentWorks,
    researchProjects,
    projects,
    education,
    experience,
    achievements,
    socialLinks,
    media,
  ] = await Promise.all([
    fetchSiteSetting<ProfileSettings>('profile'),
    fetchSiteSetting<AppearanceSettings>('appearance'),
    fetchSiteSetting<SeoSettings>('seo'),
    fetchSiteSetting<FilterSettings>('filters'),
    fetchSiteSetting<SectionBiosSettings>('sectionBios'),
    fetchAdminCollection<Publication>('publications', 500),
    fetchAdminCollection<Credential>('credentials', 500),
    fetchAdminCollection<Skill>('skills', 500),
    fetchAdminCollection<LearningPath>('learningPaths', 500),
    fetchAdminCollection<PresentWork>('presentWorks', 500),
    fetchAdminCollection<ResearchProject>('researchProjects', 500),
    fetchAdminCollection<Project>('projects', 500),
    fetchAdminCollection<Education>('education', 200),
    fetchAdminCollection<Experience>('experience', 200),
    fetchAdminCollection<Achievement>('achievements', 200),
    fetchAdminCollection<SocialLink>('socialLinks', 200),
    fetchAdminCollection<MediaAsset>('media', 500),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    owner: auth.currentUser?.email ?? ADMIN_OWNER_EMAIL,
    siteSettings: { profile, appearance, seo, filters, sectionBios },
    collections: {
      publications,
      credentials,
      skills,
      learningPaths,
      presentWorks,
      researchProjects,
      projects,
      education,
      experience,
      achievements,
      socialLinks,
      media,
    },
  };
}

export async function restoreCollectionFromJson(
  colName: ContentCollectionName,
  items: BaseRecord[]
): Promise<number> {
  const needsTimestamps =
    colName === 'publications' || colName === 'credentials' || colName === 'presentWorks';
  let written = 0;
  for (const item of items) {
    const id = item.id?.replace(/[^a-zA-Z0-9_-]/g, '') || generateSafeId(colName.slice(0, 8));
    const payload = stripUndefined({ ...item });
    delete payload.id;
    if (needsTimestamps) {
      payload.createdAt = serverTimestamp();
      payload.updatedAt = serverTimestamp();
    } else {
      delete payload.createdAt;
      delete payload.updatedAt;
    }
    await setDoc(doc(db, colName, id), payload);
    written += 1;
  }
  await logActivity('restore', colName, `Imported ${written} records from backup JSON`);
  return written;
}

export type { ActivityLog };
