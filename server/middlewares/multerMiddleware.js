import fs from "fs";
import path from "path";

import multer from "multer";

const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: `${uploadDir}/`,
  limits: { fileSize: 50 * 1024 * 1024 },
  storage: multer.diskStorage({
    destination: `${uploadDir}/`,
    filename: (_req, file, cb) => {
      const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
      cb(null, `${Date.now()}-${safeName}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = [".jpg", ".jpeg", ".webp", ".png", ".mp4", ".mov", ".webm"];

    if (!allowed.includes(ext)) {
      cb(new Error(`Unsupported file type! ${ext}`), false);
      return;
    }

    cb(null, true);
  },
});

export default upload;
