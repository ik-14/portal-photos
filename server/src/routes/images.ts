import { Router, Request, Response } from "express";
import path from "path";
import { bundledPhotos } from "../../../src/photos.js";
import { upload } from "../middleware/upload.js";

export const imagesRouter = Router();

type UploadedPhoto = { name: string; url: string; title: string };
const sessionUploads = new Map<string, UploadedPhoto[]>();
const defaults = bundledPhotos.map(({ id }) => ({
  name: `${id}.jpg`,
  url: `/textures/${id}.jpg`,
}));

imagesRouter.get("/images", (req: Request, res: Response) => {
  const { sessionId } = req.query;
  const uploads = typeof sessionId === "string" ? sessionUploads.get(sessionId) : undefined;
  res.json({ images: [...defaults, ...(uploads ?? [])] });
});

imagesRouter.post("/upload", upload.single("image"), (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: "Choose a JPEG, PNG or WebP image." });
    return;
  }
  const { sessionId } = req.body;
  const name = req.file.filename;
  const title = path.parse(req.file.originalname).name.trim() || "My photo";
  const photo = { name, url: `/uploads/${name}`, title };

  if (typeof sessionId === "string" && sessionId) {
    const list = sessionUploads.get(sessionId) ?? [];
    list.push(photo);
    sessionUploads.set(sessionId, list);
  }
  res.json(photo);
});
