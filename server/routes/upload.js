import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { requireAuth } from "../middleware/auth.js";

export const uploadRouter = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "..", "uploads");

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 4 * 1024 * 1024; // 4MB

function extFromMime(mime) {
  if (mime === "image/jpeg") return ".jpg";
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  return "";
}

function safeFileName(ext) {
  const id = crypto.randomBytes(16).toString("hex");
  return `p_${id}${ext}`;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = extFromMime(file.mimetype) || path.extname(file.originalname) || "";
    cb(null, safeFileName(ext));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) return cb(new Error("invalid_file_type"));
    cb(null, true);
  },
});

// POST /upload/file  (multipart field: image)
uploadRouter.post("/file", requireAuth, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "missing_file" });
  const base = `${req.protocol}://${req.get("host")}`;
  return res.json({ url: `${base}/uploads/${req.file.filename}` });
});

// POST /upload/from-url  { url: "https://..." }
uploadRouter.post("/from-url", requireAuth, async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== "string") return res.status(400).json({ error: "missing_url" });

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return res.status(400).json({ error: "invalid_url" });
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return res.status(400).json({ error: "invalid_protocol" });
  }

  try {
    const r = await fetch(parsed.toString(), {
      redirect: "follow",
      headers: {
        "User-Agent": "CriativaBot/1.0",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
    });

    if (!r.ok) return res.status(400).json({ error: "fetch_failed", status: r.status });

    const ct = (r.headers.get("content-type") || "").split(";")[0].trim();
    if (!ALLOWED_MIME.has(ct)) {
      return res.status(415).json({ error: "not_an_image", content_type: ct || "unknown" });
    }

    const len = Number(r.headers.get("content-length") || "0");
    if (len && len > MAX_BYTES) return res.status(413).json({ error: "file_too_large" });

    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.byteLength > MAX_BYTES) return res.status(413).json({ error: "file_too_large" });

    const ext = extFromMime(ct);
    const filename = safeFileName(ext);
    const filepath = path.join(uploadsDir, filename);

    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(filepath, buf);

    const base = `${req.protocol}://${req.get("host")}`;
    return res.json({ url: `${base}/uploads/${filename}` });
  } catch {
    return res.status(500).json({ error: "download_error" });
  }
});
