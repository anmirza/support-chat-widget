import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import dts from "vite-plugin-dts";
import pkg from "./package.json" with { type: "json" };

// https://vite.dev/config/
// `npm run dev` serves the demo page, `npm run build` builds the package from src/index.ts.
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [["babel-plugin-react-compiler"]],
      },
    }),
    tailwindcss(),
    dts({
      tsconfigPath: "./tsconfig.app.json",
      entryRoot: "src",
      exclude: ["src/main.tsx", "src/App.tsx"],
    }),
  ],
  build: {
    lib: {
      entry: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
      formats: ["es"],
      fileName: "index",
      cssFileName: "style",
    },
    rollupOptions: {
      // React comes from the host app, the other libraries are installed with the package.
      external: [/^react(-dom)?(\/.*)?$/, ...Object.keys(pkg.dependencies)],
    },
  },
});
