import path from "path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            // Required. `jsconfig.json` maps `@/*` for the editor only — Vite
            // does not read it, so without this every `@/lib/utils` style
            // import fails to resolve at build time.
            "@": path.resolve(__dirname, "./src"),
        },
    },
    build: {
        // No manualChunks: the 3D scene is behind a dynamic import, so Rollup
        // already splits three.js into its own async chunk. Naming chunks by
        // hand here only pulled renderer code back into the eager bundle.
        chunkSizeWarningLimit: 900,
    },
})
