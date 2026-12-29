import { cpSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({mode}) => {
  const standalone = mode === "static";
  return {
    plugins: [
      react(),
      standalone && {
        name: "static-game-assets",
        apply: "build",
        writeBundle({dir}) {
          if (!dir) throw new Error("Missing build directory");
          // The original camera JPEGs contain EXIF data. Only ship the game assets.
          for (const asset of ["art/landscape.png", "art/portrait.png", "art/postcard.png", "camera.svg", "views"]) {
            cpSync(join("public", asset), join(dir, asset), {recursive: true});
          }
        },
      },
    ],
    build: {
      copyPublicDir: !standalone,
      rollupOptions: { input: ["index.html", "ideas/index.html"] },
    },
    server: {
      port: 5173,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:3001",
          changeOrigin: true,
        },
        "/uploads": {
          target: "http://127.0.0.1:3001",
          changeOrigin: true,
        },
      },
    },
  };
});
