import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, "../../../uploads");
const extensions = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const storage = multer.diskStorage({
  // A string destination lets Multer create this directory on a fresh clone.
  destination: uploadsDir,
  filename: (_req, file, cb) => {
    // Do not use the client-supplied extension for a file served over HTTP.
    const extension = extensions.get(file.mimetype);
    if (!extension) return cb(new Error("Unsupported image format"), "");
    cb(null, `${uuidv4()}${extension}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, extensions.has(file.mimetype)),
});
