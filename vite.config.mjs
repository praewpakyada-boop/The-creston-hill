import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  root: "frontend",
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./frontend/src", import.meta.url)) } },
  server: { host: "0.0.0.0", port: 3000, strictPort: false },
  preview: { host: "0.0.0.0", port: 3000, strictPort: false },
  build: { outDir: "build", emptyOutDir: true },
});
