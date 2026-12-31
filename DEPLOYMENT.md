# Deployment & Firebase Setup Guide

## Architecture
- **Firebase (Free Spark Plan):** Used **only** for Authentication (Google Sign-In for `/#/admin`) and Cloud Firestore (structured text data, links, metadata, contact messages).
- **Static Assets (Free on GitHub Pages):** All images, badge artwork, certificates, research paper PDFs, project visuals, and CV files live inside `public/media/` (or `src/assets/images/`). **Firebase Storage is not required.**

## 1. Adding Local Images & PDFs
Place files in the matching folder under `public/media/`:
- `public/media/profile/` → `./media/profile/photo.jpg`
- `public/media/badges/` → `./media/badges/ibm-badge.png`
- `public/media/certificates/` → `./media/certificates/cert.pdf`
- `public/media/papers/` → `./media/papers/paper.pdf`
- `public/media/projects/` → `./media/projects/diagram.png`
- `public/media/cv/` → `./media/cv/Pranta_Mazumder_CV.pdf`

Then save the relative path (e.g. `./media/badges/ibm-badge.png`) in the private Admin Dashboard (`/#/admin`). You can also paste any direct HTTPS URL.

## 2. GitHub Pages Deployment
Repository: `https://github.com/prantamazumder001/PrantaMazumDer`  
Live URL: `https://prantamazumder001.github.io/PrantaMazumDer/`

1. Push this codebase to `main`.
2. In **Settings → Pages**, choose **Source: GitHub Actions**.
3. `.github/workflows/deploy.yml` runs `GITHUB_PAGES=true npm run build` (`base: '/PrantaMazumDer/'`) and deploys `./dist`.
4. Add `prantamazumder001.github.io` under **Firebase Console → Authentication → Settings → Authorized domains**.
5. Sign in at `/#/admin` with `prantamazumder.gn@gmail.com` and click **Initialize Verified Baseline in Firestore** once under **Account & Security**.
