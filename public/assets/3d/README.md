# THE CRESTON HILL — 3D Production Asset Slot (`TCH_EGRET_01`)

Place the approved rigged 3D White Egret model here:

- **Filename:** `TCH_EGRET_01.glb` (path: `public/assets/3d/TCH_EGRET_01.glb`)
- **Format:** glTF 2.0 Binary (`.glb`)
- **Compression:** Meshopt (`EXT_meshopt_compression`) / KTX2 supported
- **Asset Budget:** ≤ 5 MB
- **Material:** Natural Ivory White matte PBR feathers (2K textures)
- **Animation Clips:** `Idle`, `Takeoff`, `Flight`, `Glide`, `Landing`
- **Renderer:** `src/components/immersive/EgretGuide.tsx` (Three.js `WebGLRenderer` + `GLTFLoader` + `MeshoptDecoder`)
- **Fallback:** Automatically renders the sculptural Pearl Ivory SVG Egret whenever `TCH_EGRET_01.glb` is absent, WebGL is unavailable, or `prefers-reduced-motion: reduce` is active.
