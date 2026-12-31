import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { saveSiteSetting } from '../../services/firestoreService';
import type { AppearanceSettings, ProfileSettings, SeoSettings } from '../../types/portfolio';
import { btnPrimaryCls, inputCls, labelCls } from './adminStyles';
import { FileUploadControl } from './FileUploadControl';

export function ProfileSettingsManager({
  mode,
  profile,
  appearance,
  seo,
  onSaved,
}: {
  mode: 'personal' | 'about' | 'contact' | 'appearance' | 'seo';
  profile: ProfileSettings;
  appearance: AppearanceSettings;
  seo: SeoSettings;
  onSaved: () => Promise<void>;
}) {
  const [p, setP] = useState<ProfileSettings>(profile);
  const [a, setA] = useState<AppearanceSettings>(appearance);
  const [s, setS] = useState<SeoSettings>(seo);
  const [resText, setResText] = useState(profile.aboutResearchInterests.join(', '));
  const [techText, setTechText] = useState(profile.aboutTechnicalInterests.join('\n'));
  const [kwText, setKwText] = useState(seo.keywords.join(', '));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    setP(profile);
    setResText(profile.aboutResearchInterests.join(', '));
    setTechText(profile.aboutTechnicalInterests.join('\n'));
  }, [profile]);

  useEffect(() => setA(appearance), [appearance]);
  useEffect(() => {
    setS(seo);
    setKwText(seo.keywords.join(', '));
  }, [seo]);

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      if (mode === 'personal' || mode === 'about' || mode === 'contact') {
        await saveSiteSetting('profile', {
          ...p,
          aboutResearchInterests: resText.split(',').map((x) => x.trim()).filter(Boolean),
          aboutTechnicalInterests: techText.split('\n').map((x) => x.trim()).filter(Boolean),
        });
      } else if (mode === 'appearance') {
        await saveSiteSetting('appearance', a);
      } else {
        await saveSiteSetting('seo', {
          ...s,
          keywords: kwText.split(',').map((x) => x.trim()).filter(Boolean),
        });
      }
      setMsg('Settings saved and synchronized.');
      await onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl font-semibold">
          {mode === 'personal'
            ? 'Personal Information & CV'
            : mode === 'about'
              ? 'About Me'
              : mode === 'contact'
                ? 'Contact Section & Profiles'
                : mode === 'appearance'
                  ? 'Website Appearance'
                  : 'SEO Settings'}
        </h2>
        <button type="button" disabled={saving} onClick={() => void handleSave()} className={btnPrimaryCls}>
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">{err}</div>}

      <div className="surface-card rounded-2xl p-6 space-y-4">
        {mode === 'personal' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className={labelCls}>Full Name</label><input className={inputCls} value={p.fullName} onChange={(e) => setP({ ...p, fullName: e.target.value })} /></div>
            <div><label className={labelCls}>Professional Title</label><input className={inputCls} value={p.professionalTitle} onChange={(e) => setP({ ...p, professionalTitle: e.target.value })} /></div>
            <div><label className={labelCls}>Hero Heading Line 1</label><input className={inputCls} value={p.heroHeadingLine1} onChange={(e) => setP({ ...p, heroHeadingLine1: e.target.value })} /></div>
            <div><label className={labelCls}>Hero Heading Line 2</label><input className={inputCls} value={p.heroHeadingLine2} onChange={(e) => setP({ ...p, heroHeadingLine2: e.target.value })} /></div>
            <div className="md:col-span-2"><label className={labelCls}>Hero Introduction</label><input className={inputCls} value={p.heroIntro} onChange={(e) => setP({ ...p, heroIntro: e.target.value })} /></div>
            <div className="md:col-span-2"><label className={labelCls}>Hero Description</label><textarea rows={3} className={inputCls} value={p.heroDescription} onChange={(e) => setP({ ...p, heroDescription: e.target.value })} /></div>
            <div><label className={labelCls}>Email</label><input className={inputCls} value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} /></div>
            <div><label className={labelCls}>Location</label><input className={inputCls} value={p.location} onChange={(e) => setP({ ...p, location: e.target.value })} /></div>
            <div><label className={labelCls}>WhatsApp</label><input className={inputCls} value={p.whatsapp} onChange={(e) => setP({ ...p, whatsapp: e.target.value })} /></div>
            <div><label className={labelCls}>Telegram</label><input className={inputCls} value={p.telegram} onChange={(e) => setP({ ...p, telegram: e.target.value })} /></div>
            <div><label className={labelCls}>ResearchGate Profile URL</label><input className={inputCls} placeholder="https://www.researchgate.net/profile/..." value={p.researchGateUrl ?? ''} onChange={(e) => setP({ ...p, researchGateUrl: e.target.value })} /></div>
            <div><label className={labelCls}>ORCID Profile URL</label><input className={inputCls} placeholder="https://orcid.org/0000-0000-0000-0000" value={p.orcidUrl ?? ''} onChange={(e) => setP({ ...p, orcidUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Google Scholar Profile URL</label><input className={inputCls} placeholder="https://scholar.google.com/citations?..." value={p.googleScholarUrl ?? ''} onChange={(e) => setP({ ...p, googleScholarUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Credly Skills Inventory URL</label><input className={inputCls} value={p.credlySkillsUrl} onChange={(e) => setP({ ...p, credlySkillsUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Google Developer Profile URL</label><input className={inputCls} value={p.googleDeveloperUrl} onChange={(e) => setP({ ...p, googleDeveloperUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Google Skills Profile URL</label><input className={inputCls} value={p.googleSkillsUrl} onChange={(e) => setP({ ...p, googleSkillsUrl: e.target.value })} /></div>
            <div className="md:col-span-2 space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <label className={labelCls}>Website Brand Logo / Top-Left Round Avatar</label>
              <input className={inputCls} placeholder="Leave blank to use profile photo" value={p.logoImageUrl ?? ''} onChange={(e) => setP({ ...p, logoImageUrl: e.target.value })} />
              <FileUploadControl label="Upload / Change Logo Picture" category="profile" isPublic={true} accept="image" currentUrl={p.logoImageUrl || p.profileImageUrl} onUploaded={(url) => setP({ ...p, logoImageUrl: url })} />
            </div>
            <div className="md:col-span-2 space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <label className={labelCls}>Profile Portrait (About Section)</label>
              <input className={inputCls} value={p.profileImageUrl} onChange={(e) => setP({ ...p, profileImageUrl: e.target.value })} />
              <FileUploadControl label="Upload / Change Profile Photo" category="profile" isPublic={true} accept="image" currentUrl={p.profileImageUrl} onUploaded={(url) => setP({ ...p, profileImageUrl: url })} />
            </div>
            <div className="md:col-span-2 space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <label className={labelCls}>Hero Feature Visual (Right Card on Homepage)</label>
              <input className={inputCls} placeholder="Default visual shown if blank" value={p.heroImageUrl ?? ''} onChange={(e) => setP({ ...p, heroImageUrl: e.target.value })} />
              <FileUploadControl label="Upload / Change Hero Visual" category="project" isPublic={true} accept="image" currentUrl={p.heroImageUrl} onUploaded={(url) => setP({ ...p, heroImageUrl: url })} />
            </div>
            <div className="md:col-span-2 space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <label className={labelCls}>CV PDF URL / Upload</label>
              <input className={inputCls} placeholder="Upload or paste CV URL" value={p.cvUrl} onChange={(e) => setP({ ...p, cvUrl: e.target.value })} />
              <FileUploadControl label="Upload CV PDF" category="cv" isPublic={true} accept="pdf" currentUrl={p.cvUrl} onUploaded={(url) => setP({ ...p, cvUrl: url })} />
            </div>
          </div>
        )}

        {mode === 'about' && (
          <div className="space-y-4">
            <div><label className={labelCls}>Professional Introduction</label><textarea rows={3} className={inputCls} value={p.aboutIntro} onChange={(e) => setP({ ...p, aboutIntro: e.target.value })} /></div>
            <div><label className={labelCls}>Academic Background</label><textarea rows={3} className={inputCls} value={p.aboutAcademic} onChange={(e) => setP({ ...p, aboutAcademic: e.target.value })} /></div>
            <div><label className={labelCls}>Research Interests (comma-separated)</label><textarea rows={2} className={inputCls} value={resText} onChange={(e) => setResText(e.target.value)} /></div>
            <div><label className={labelCls}>Technical Focus (one per line)</label><textarea rows={4} className={inputCls} value={techText} onChange={(e) => setTechText(e.target.value)} /></div>
            <div><label className={labelCls}>Professional Goals</label><textarea rows={3} className={inputCls} value={p.aboutGoals} onChange={(e) => setP({ ...p, aboutGoals: e.target.value })} /></div>
          </div>
        )}

        {mode === 'contact' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className={labelCls}>Email Address</label><input className={inputCls} value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} /></div>
            <div><label className={labelCls}>Location</label><input className={inputCls} value={p.location} onChange={(e) => setP({ ...p, location: e.target.value })} /></div>
            <div><label className={labelCls}>WhatsApp</label><input className={inputCls} value={p.whatsapp} onChange={(e) => setP({ ...p, whatsapp: e.target.value })} /></div>
            <div><label className={labelCls}>Telegram</label><input className={inputCls} value={p.telegram} onChange={(e) => setP({ ...p, telegram: e.target.value })} /></div>
            <div><label className={labelCls}>GitHub URL</label><input className={inputCls} value={p.githubUrl} onChange={(e) => setP({ ...p, githubUrl: e.target.value })} /></div>
            <div><label className={labelCls}>LinkedIn URL</label><input className={inputCls} value={p.linkedinUrl} onChange={(e) => setP({ ...p, linkedinUrl: e.target.value })} /></div>
            <div><label className={labelCls}>ResearchGate Public Profile URL</label><input className={inputCls} value={p.researchGateUrl ?? ''} onChange={(e) => setP({ ...p, researchGateUrl: e.target.value })} /></div>
            <div><label className={labelCls}>ORCID Public Profile URL</label><input className={inputCls} placeholder="https://orcid.org/0000-0000-0000-0000" value={p.orcidUrl ?? ''} onChange={(e) => setP({ ...p, orcidUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Google Scholar Public Profile URL</label><input className={inputCls} placeholder="https://scholar.google.com/citations?..." value={p.googleScholarUrl ?? ''} onChange={(e) => setP({ ...p, googleScholarUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Credly Profile URL</label><input className={inputCls} value={p.credlyUrl} onChange={(e) => setP({ ...p, credlyUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Credly Skills Inventory URL</label><input className={inputCls} value={p.credlySkillsUrl} onChange={(e) => setP({ ...p, credlySkillsUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Google Developer Profile URL</label><input className={inputCls} value={p.googleDeveloperUrl} onChange={(e) => setP({ ...p, googleDeveloperUrl: e.target.value })} /></div>
            <div><label className={labelCls}>Google Skills Profile URL</label><input className={inputCls} value={p.googleSkillsUrl} onChange={(e) => setP({ ...p, googleSkillsUrl: e.target.value })} /></div>
          </div>
        )}

        {mode === 'appearance' && (
          <div className="space-y-4 text-sm">
            <div>
              <label className={labelCls}>Default Theme Preference</label>
              <select className={inputCls} value={a.defaultTheme} onChange={(e) => setA({ ...a, defaultTheme: e.target.value as 'dark' | 'light' })}>
                <option value="dark">Dark Mode (Default)</option>
                <option value="light">Light Mode</option>
              </select>
            </div>
            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={a.showCredentialsSection} onChange={(e) => setA({ ...a, showCredentialsSection: e.target.checked })} /><span>Show Credentials &amp; Certifications section</span></label>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={a.showPresentWorksSection} onChange={(e) => setA({ ...a, showPresentWorksSection: e.target.checked })} /><span>Show Currently Exploring &amp; Building section</span></label>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={a.showResearchProjectsSection} onChange={(e) => setA({ ...a, showResearchProjectsSection: e.target.checked })} /><span>Show Research Projects subsection (under Projects)</span></label>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={a.showAchievementsSection} onChange={(e) => setA({ ...a, showAchievementsSection: e.target.checked })} /><span>Show Achievements alongside Journey</span></label>
            </div>
          </div>
        )}

        {mode === 'seo' && (
          <div className="space-y-4">
            <div><label className={labelCls}>Site Title</label><input className={inputCls} value={s.siteTitle} onChange={(e) => setS({ ...s, siteTitle: e.target.value })} /></div>
            <div><label className={labelCls}>Meta Description</label><textarea rows={3} className={inputCls} value={s.metaDescription} onChange={(e) => setS({ ...s, metaDescription: e.target.value })} /></div>
            <div><label className={labelCls}>Keywords (comma-separated)</label><input className={inputCls} value={kwText} onChange={(e) => setKwText(e.target.value)} /></div>
            <div><label className={labelCls}>Canonical URL</label><input className={inputCls} value={s.canonicalUrl} onChange={(e) => setS({ ...s, canonicalUrl: e.target.value })} /></div>
            <div className="space-y-2">
              <label className={labelCls}>Open Graph Image URL / Upload</label>
              <input className={inputCls} value={s.ogImageUrl} onChange={(e) => setS({ ...s, ogImageUrl: e.target.value })} />
              <FileUploadControl label="Upload / Change OG Image" category="profile" isPublic={true} accept="image" currentUrl={s.ogImageUrl} onUploaded={(url) => setS({ ...s, ogImageUrl: url })} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
