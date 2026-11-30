# THE CRESTON HILL — 3D Production Asset Registry (`TCH_EGRET_01`)

`manifest.json` is the canonical source of truth for the runtime Living Egret asset.

## Active Production Asset

- **Character ID:** `TCH_EGRET_01`
- **Canonical Filename:** `TCH_EGRET_01_4INF.glb` (`public/assets/3d/TCH_EGRET_01_4INF.glb`)
- **Manifest Status:** `glbReady: true` (`version: 4.3.1-living-egret`)
- **File Size:** `2,671,724 bytes` (`2.67 MB` — `53.4%` of 5 MB budget)
- **SHA-256:** `476f81df164e87564ce6f0eac42e447e1b47774938cec9b41fae09d6847b7d35`
- **Format:** glTF 2.0 Binary (`.glb`)
- **Compression:** Meshopt (`EXT_meshopt_compression`)
- **Skinning Influences:** `4` (`JOINTS_0` / `WEIGHTS_0`, normalized for Three.js `0.187.0`)
- **Animation Clips (5):**
  - `Idle` — `4.233s`
  - `Takeoff` — `2.100s`
  - `Flight` — `1.500s`
  - `Glide` — `6.667s`
  - `Landing` — `3.000s`

## Runtime & Fallback

- **Renderers:** `src/components/immersive/EgretGuide.tsx` & `src/components/immersive/GatehouseLandingScene.tsx` (Three.js `WebGLRenderer` + `GLTFLoader` + `MeshoptDecoder`)
- **Lifecycle Guard:** WebGL initializes only on desktop viewports (`> 960px`) when motion is enabled; mobile/tablet (`<= 960px`) and `prefers-reduced-motion: reduce` use the restrained SVG / authentic photo fallback with zero hidden WebGL contexts.

## Archived Assets (Non-Runtime)

- **8-Influence Master Candidate:** `public/assets/3d/TCH_EGRET_01_PHOTO.glb`
- **Stylized Fallback Archive:** `public/assets/3d/archive/TCH_EGRET_01_STYLIZED.glb`
