# Pranta Mazumder — Research, DevSecOps & Cybersecurity Portfolio

> **Building Secure Systems. Engineering the Future.**  
> Personal research portfolio, verified credential vault, publication archive, and Firebase-backed content management system for **Pranta Mazumder** — DevSecOps Engineer, Cybersecurity Researcher, and Post-Quantum Cryptography M.Sc. candidate at Rangamati Science and Technology University (RMSTU).

---

## Overview

This repository powers a full-featured academic and engineering portfolio designed around clarity, verifiable credentials, and active R&D. It combines a responsive dual-theme public showcase with a private Google-authenticated Admin Dashboard for real-time content management—deployable for free on **GitHub Pages** backed by **Firebase Spark**.

---

## Key Capabilities

### Public Portfolio Showcase
- **Hero & Narrative Profile:** Introduction, academic standing (B.Sc. Second in First Class & M.Sc. Running in CSE at RMSTU), research interests, and downloadable CV support.
- **Technical Skills Inventory:** Filterable domain expertise spanning Quantum Technologies, Post-Quantum Cryptography, DevSecOps, Google Cloud Security & Infrastructure, and Cisco Networking Academy.
- **Credentials & Digital Badges:** Integrated Credly, Google Cloud Skills, and manual credential showcase with adaptive ambient artwork framing and a dedicated full-archive vault (`/#/certificates`).
- **Active Research & Exploring (`Present Works`):** Live showcase of ongoing initiatives including *QR-StateLock* (quantum-resistant identity binding), *SecAgentOps* (AI agent security), and ML-assisted container hardening.
- **Publications & Citation Export:** Peer-reviewed papers and conference works (including *MobiSec 2025*, Sapporo, Japan) with one-click **APA**, **IEEE**, and **BibTeX** citation export.
- **Projects Portfolio:** Categorized engineering and research projects across Research, Web Development, and Other Technical Builds.
- **Split Academic & Professional Journey:** Chronological Academic progression (`SSC → HSC → B.Sc. → M.Sc.`) alongside DevSecOps learning paths, IBM Quantum courses, and international research milestones.
- **Direct Verification Profiles:** Linked verification badges for **ORCID** (`0009-0008-9706-2457`), **ResearchGate**, **Google Scholar**, **Credly**, **Google Cloud Skills**, and **Google Developer**.
- **Adaptive Light & Dark Modes:** Refined dark theme and neutral-surface platinum light theme across desktop and mobile viewports.

### Private Admin CMS (`/#/admin`)
- **Google-Authenticated Access:** Secured via Firebase Authentication and strict Firestore security rules.
- **Full Section & Subsection Editors:** Manage credentials, publications, projects, journey entries, skills, filters, profile details, and editable bios for every public section.
- **Media & Backup Tools:** Client-side image optimization, media attachment workflow, JSON snapshot export/import, and a built-in contact inbox.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Router, Lucide Icons |
| **Backend & Auth** | Firebase Authentication (Google Sign-In), Cloud Firestore |
| **Deployment** | GitHub Actions → GitHub Pages (`./dist` static build with dynamic repo `base`) |

---

## Local Development

```bash
npm install
npm run dev
```

Create a production bundle:

```bash
npm run build
```

Run TypeScript validation:

```bash
npm run lint
```

---

## GitHub Pages Deployment

1. Synchronize or push all repository files to the `main` branch.
2. Open **Settings → Pages** in your GitHub repository and set **Source** to **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` workflow builds automatically with `GITHUB_PAGES=true` (deriving the Vite `base` path from your repository name) and deploys `./dist`.
4. Add your live domain (for example, `<username>.github.io`) to **Firebase Console → Authentication → Settings → Authorized domains** so `/#/admin` sign-in works in production.

For folder conventions (`public/media/`) and initial Firestore baseline setup, see [`DEPLOYMENT.md`](./DEPLOYMENT.md).

---

## License

Source code is licensed under the [MIT License](./LICENSE).  
Personal research papers, certificates, digital badges, photographs, and CV documents remain the intellectual property of **Pranta Mazumder**.
