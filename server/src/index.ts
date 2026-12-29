import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { imagesRouter } from "./routes/images.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");

app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use("/uploads", express.static(path.resolve(__dirname, "../../uploads")));

// API routes
app.use("/api", imagesRouter);

// In production, serve the built Vite frontend
if (process.env.NODE_ENV === "production") {
  const clientDist = path.resolve(__dirname, "../../dist");
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
