import type { Publication } from '../types/portfolio';
import { formatDoiUrl } from './safeUrl';

export interface GeneratedCitations {
  apa: string;
  ieee: string;
  bibtex: string;
  missingFields: string[];
  isIncomplete: boolean;
}

function cleanList(items?: string[]): string[] {
  return (items ?? []).map((i) => i.trim()).filter(Boolean);
}

function formatApaAuthor(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName.trim();
  const last = parts[parts.length - 1];
  const initials = parts
    .slice(0, -1)
    .map((p) => (p[0] ? `${p[0].toUpperCase()}.` : ''))
    .filter(Boolean)
    .join(' ');
  return `${last}, ${initials}`;
}

function formatIeeeAuthor(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName.trim();
  const last = parts[parts.length - 1];
  const initials = parts
    .slice(0, -1)
    .map((p) => (p[0] ? `${p[0].toUpperCase()}.` : ''))
    .filter(Boolean)
    .join(' ');
  return `${initials} ${last}`;
}

function makeCiteKey(pub: Partial<Publication>): string {
  const firstAuthor = cleanList(pub.authors)[0] ?? 'author';
  const surname = firstAuthor.split(/\s+/).pop()?.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'paper';
  const year = pub.publicationYear ? String(pub.publicationYear) : 'nd';
  const keyword = (pub.title ?? 'untitled')
    .split(/\s+/)
    .find((w) => w.replace(/[^a-zA-Z0-9]/g, '').length > 3)
    ?.replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase() || 'work';
  return `${surname}${year}${keyword}`;
}

/**
 * Generates APA 7, IEEE, and BibTeX strictly from actually entered metadata.
 * Never fabricates missing authors, years, venues, volumes, or DOIs.
 */
export function generateCitations(pub: Partial<Publication>): GeneratedCitations {
  const authors = cleanList(pub.authors);
  const title = pub.title?.trim() ?? '';
  const year = pub.publicationYear ? String(pub.publicationYear) : '';
  const venue = pub.venueName?.trim() ?? '';
  const volume = pub.volume?.trim() ?? '';
  const issue = pub.issue?.trim() ?? '';
  const pages = pub.pages?.trim() ?? '';
  const publisher = pub.publisher?.trim() ?? '';
  const doiRaw = pub.doi?.trim().replace(/^doi:\s*/i, '') ?? '';
  const doiUrl = formatDoiUrl(doiRaw);

  const missingFields: string[] = [];
  if (authors.length === 0) missingFields.push('Authors');
  if (!title) missingFields.push('Title');
  if (!year) missingFields.push('Publication year');
  if (!venue && pub.publicationType !== 'preprint' && pub.publicationType !== 'technical_report') {
    missingFields.push('Conference or journal name');
  }

  // APA 7
  const apaAuthors =
    authors.length === 0
      ? ''
      : authors.length === 1
        ? formatApaAuthor(authors[0])
        : `${authors.slice(0, -1).map(formatApaAuthor).join(', ')}, & ${formatApaAuthor(authors[authors.length - 1])}`;

  const apaParts: string[] = [];
  if (apaAuthors) apaParts.push(apaAuthors);
  if (year) apaParts.push(`(${year}).`);
  if (title) apaParts.push(`${title.replace(/\.$/, '')}.`);
  if (venue) {
    let venueStr = venue;
    if (volume) venueStr += `, ${volume}${issue ? `(${issue})` : ''}`;
    if (pages) venueStr += `, ${pages}`;
    apaParts.push(`${venueStr}.`);
  }
  if (publisher && !venue) apaParts.push(`${publisher}.`);
  if (doiUrl) apaParts.push(doiUrl);
  const apa = pub.apaCitation?.trim() || apaParts.join(' ');

  // IEEE
  const ieeeAuthors =
    authors.length === 0
      ? ''
      : authors.length === 1
        ? formatIeeeAuthor(authors[0])
        : authors.length === 2
          ? `${formatIeeeAuthor(authors[0])} and ${formatIeeeAuthor(authors[1])}`
          : `${authors.slice(0, -1).map(formatIeeeAuthor).join(', ')}, and ${formatIeeeAuthor(authors[authors.length - 1])}`;

  const ieeeParts: string[] = [];
  if (ieeeAuthors) ieeeParts.push(`${ieeeAuthors},`);
  if (title) ieeeParts.push(`"${title.replace(/\.$/, '')},"`);
  if (venue) {
    const prefix = pub.publicationType === 'conference' || pub.publicationType === 'workshop' ? 'in ' : '';
    ieeeParts.push(`${prefix}${venue},`);
  }
  if (volume) ieeeParts.push(`vol. ${volume},`);
  if (issue) ieeeParts.push(`no. ${issue},`);
  if (pages) ieeeParts.push(`pp. ${pages},`);
  if (year) ieeeParts.push(`${year}.`);
  if (doiRaw) ieeeParts.push(`doi: ${doiRaw}.`);
  const ieee = pub.ieeeCitation?.trim() || ieeeParts.join(' ').replace(/,\s*$/, '.');

  // BibTeX
  const entryType =
    pub.publicationType === 'journal'
      ? 'article'
      : pub.publicationType === 'conference' || pub.publicationType === 'workshop'
        ? 'inproceedings'
        : pub.publicationType === 'book_chapter'
          ? 'incollection'
          : pub.publicationType === 'technical_report'
            ? 'techreport'
            : 'misc';

  const bibFields: string[] = [];
  if (authors.length > 0) bibFields.push(`  author = {${authors.join(' and ')}}`);
  if (title) bibFields.push(`  title = {${title}}`);
  if (venue) {
    const fieldName = entryType === 'article' ? 'journal' : entryType === 'inproceedings' || entryType === 'incollection' ? 'booktitle' : 'howpublished';
    bibFields.push(`  ${fieldName} = {${venue}}`);
  }
  if (publisher) bibFields.push(`  publisher = {${publisher}}`);
  if (volume) bibFields.push(`  volume = {${volume}}`);
  if (issue) bibFields.push(`  number = {${issue}}`);
  if (pages) bibFields.push(`  pages = {${pages}}`);
  if (year) bibFields.push(`  year = {${year}}`);
  if (doiRaw) bibFields.push(`  doi = {${doiRaw}}`);
  if (pub.issnIsbn?.trim()) bibFields.push(`  ${pub.publicationType === 'journal' ? 'issn' : 'isbn'} = {${pub.issnIsbn.trim()}}`);
  if (pub.publicationUrl?.trim()) bibFields.push(`  url = {${pub.publicationUrl.trim()}}`);

  const autoBibtex = `@${entryType}{${makeCiteKey(pub)},\n${bibFields.join(',\n')}\n}`;
  const bibtex = pub.bibtex?.trim() || autoBibtex;

  return {
    apa,
    ieee,
    bibtex,
    missingFields,
    isIncomplete: missingFields.length > 0,
  };
}

export function downloadBibtexFile(pub: Partial<Publication>, content: string): void {
  const safeName = (pub.title ?? 'publication')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60) || 'citation';
  const blob = new Blob([content], { type: 'application/x-bibtex;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.bib`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
