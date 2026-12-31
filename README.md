# Pranta Mazumder — Portfolio & Research Hub

Personal research portfolio, credential showcase, and Firebase-backed content manager focused on cybersecurity, DevSecOps, post-quantum cryptography, and quantum information science.

## Key Features

- **Public Portfolio Showcase:** Hero & About sections, technical skills inventory, Credly & Cloud digital badges, uploaded certificates vault (`/#/certificates`), peer-reviewed research & publications with APA/IEEE/BibTeX citation export, projects (Research, Web Development, Other), and a split Academic & Professional Journey timeline.
- **Verification Links:** Direct verification shortcuts for ResearchGate, ORCID (`0009-0008-9706-2457`), Google Scholar, Credly, Google Cloud Skills, and Google Developer profiles.
- **Private Admin Dashboard (`/#/admin`):** Google-authenticated CMS powered by Firebase Authentication and Cloud Firestore to manage credentials, publications, projects, journey milestones, section bios, dynamic filters, media uploads, and contact inbox messages.
- **Light & Dark Modes:** Full theme switcher with responsive desktop/mobile navigation.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router
- **Backend & Persistence:** Firebase Authentication & Cloud Firestore (Spark free tier compatible; local/inline media handling with `DEPLOYMENT.md` instructions)

## Getting Started Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## GitHub Pages Deployment

1. Push all files to the `main` branch.
2. In your GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` workflow builds automatically with `GITHUB_PAGES=true` using your repository name as the Vite base path and deploys `./dist`.
4. Add your `<username>.github.io` domain to **Firebase Console → Authentication → Settings → Authorized domains** so `/#/admin` authentication works on your live site.

See `DEPLOYMENT.md` for additional media folder and Firebase initialization details.

## License

Code is licensed under the [MIT License](./LICENSE). Personal research publications, certificates, badges, CV, and photographs remain copyright of Pranta Mazumder.
