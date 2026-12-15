# THE CRESTON HILL — Unified Master Release Record
## Owner Customization Edition (V4.4.1 Unified)

- **Project Owner:** PRWPRWS PRIVATE STUDIO
- **Status:** `OWNER APPROVED · CUSTOMIZATION OPEN · PRODUCTION RELEASE PENDING`
- **Active Development Branch:** `immersive-v4`
- **Verified Baseline Commit:** `712015fd636949a521ee50cd976a03783bee39d1`
- **Canonical Source Repository:** `https://github.com/praewpakyada-boop/The-creston-hill/tree/immersive-v4`
- **Synchronized Vercel Mirror:** `https://github.com/praewpakyada-boop/latest-version/tree/immersive-v4`
- **Protected Release Branches (Unmodified):** `main`, `release/r07-unified` (`d09c8dd`)

---

## 1. Official Approved Project Information
Centralized in `src/data/projectInfo.ts` (Owner confirmation: **APPROVED**):
- **Project:** The Creston Hill (`เดอะ เครสตัน ฮิลล์`)
- **Tagline:** `Where Nature Shapes a Finer Life.`
- **Hero Headline:** `Rooted in Nature. Defined by Design.`
- **Address:** `555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450, Thailand`
- **Telephone:** `+66 80 777 3636`
- **Opening Hours:** `09:00–18:00 daily`
- **Official Domain:** `https://www.thecrestonhill.com/`
- **Languages:** English (`/`) & Thai (`/th`)

---

## 2. Production 3D Asset Registry (`TCH_EGRET_01`)
Canonical runtime manifest: `public/assets/3d/manifest.json` (aligned with `public/assets/3d/README.md`):
- **Active File:** `public/assets/3d/TCH_EGRET_01_4INF.glb` (`version: 4.3.1-living-egret`)
- **Size:** `2,671,724 bytes` (`2.67 MB`, `53.4%` of 5 MB budget)
- **SHA-256:** `476f81df164e87564ce6f0eac42e447e1b47774938cec9b41fae09d6847b7d35`
- **Compression / Skinning:** `EXT_meshopt_compression` · `maxInfluences: 4`
- **Animation Clips (5):** `Idle (4.233s)`, `Takeoff (2.100s)`, `Flight (1.500s)`, `Glide (6.667s)`, `Landing (3.000s)`
- **Archived Assets (Preserved, Non-Runtime):**
  - `public/assets/3d/TCH_EGRET_01_PHOTO.glb` (8-influence candidate)
  - `public/assets/3d/archive/TCH_EGRET_01_STYLIZED.glb` (stylized archive)

---

## 3. Preserved Implementations & Technical Hardening
- **Full-Frame Video Homepage:** `src/components/HomeHero.jsx` (100vw × 100vh immediate valley video, uncluttered horizon controls, living 3D White Egret).
- **V4.4.1 3-Act Photographic Immersive Lobby:** `src/pages/ImmersiveV4.tsx` + `src/pages/ImmersiveV4.module.css`
  - Act 01: Generous rectangular landscape aperture (`inset` expansion) + three-quarter Egret orientation.
  - Act 02: Full-frame authentic Khao Yai valley photography + Pearl Ivory narration panel.
  - Act 03: Photorealistic Gatehouse Landing (`src/components/immersive/GatehouseLandingScene.tsx`) with real `THREE.ShadowMaterial` asphalt shadow + slow-reveal `DISCOVER` box straight into the Homepage.
- **Native Brand Cursor System:** `src/assets/cursor/creston-cursor.css` (`cursor-espresso.png` & `cursor-parchment.png`, verified `48×11` with summit hotspot `(24, 0)` and distinct `pointer` interactive state).
- **SEO & Server Security:**
  - `38` bilingual EN/TH URLs in `public/sitemap.xml` + `/immersive` & `/th/immersive`.
  - Preview deployments automatically enforce `noindex, nofollow` (`src/hooks/usePageMeta.js`).
  - Server-side `X-Robots-Tag: noindex, nofollow, noarchive` on `/admin`, `/private`, `/login`, `/api` (`vercel.json`).
  - Server-side Admin Media authentication in `api/_media/handlers/auth.ts` (HTTP-only cookie, brute-force delay, fail-closed `503` when unconfigured).
  - WebGL lifecycle guards prevent hidden desktop WebGL contexts on mobile/tablet (`<= 960px`) and `prefers-reduced-motion: reduce`.

---

## 4. Owner Customization Guide (Editable Locations)
- **Official Project Data & Brand Tokens:** `src/data/projectInfo.ts`, `src/index.css`
- **Homepage Full-Frame Hero:** `src/components/HomeHero.jsx`
- **3-Act Immersive Lobby & Gatehouse Landing:** `src/pages/ImmersiveV4.tsx`, `src/pages/ImmersiveV4.module.css`, `src/components/immersive/EgretGuide.tsx`, `src/components/immersive/GatehouseLandingScene.tsx`
- **Collections (Land + Creston I–IV), Masterplan, Lifestyle, Location, Journal, Enquiry:** `src/data/estate.js`, `src/pages/`
- **Live Media Administration:** `/admin` (authenticated via `/api/media/auth`)

---

## 5. Archived Superseded Previews (Rollback History Preserved)
All prior commits remain intact on `immersive-v4` without rewriting history:
- `a5e78fb` — V4.3.1 Living Egret Runtime (`latest-version-bbtmd5z3c-praewpakyada-7857.vercel.app`)
- `a35055e` — Initial 3D Gatehouse Landing (`latest-version-1slfhscnv-praewpakyada-7857.vercel.app`)
- `6340a1c` / `b30790f` — Single `DISCOVER` CTA & Act 01 Aside Cleanup (`latest-version-aaonrnczg-praewpakyada-7857.vercel.app`)
- `0aa7531` / `211182d` — V4.4 3-Act Rectangular Aperture & Full-Frame HomeHero (`latest-version-54jkizmpq-praewpakyada-7857.vercel.app`)
- `4665e0c` — Photorealistic Gatehouse Backdrop + Shadow-Casting Egret (`latest-version-nzm25jjhn-praewpakyada-7857.vercel.app`)
- `e653d46` — V4.4.1 Technical Hardening (`latest-version-344b74uy6-praewpakyada-7857.vercel.app`)
- `712015f` — Final Clean V4.4.1 Baseline (`latest-version-evn19ya3d-praewpakyada-7857.vercel.app`)

---

## 6. Release Control Notice
- **Customization Mode:** OPEN
- **Preview Indexing:** `noindex, nofollow` enforced
- **Production Release (`www.thecrestonhill.com`):** **PENDING** (do not promote, alter DNS, or modify `main`/`release/r07-unified` until post-customization QA and explicit production release authorization).
