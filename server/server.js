import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import { initDb } from "./db.js";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { reviewsRouter } from "./routes/reviews.js";
import { contactRouter } from "./routes/contact.js";
import { uploadRouter } from "./routes/upload.js";

initDb();

const app = express();
app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json({ limit: "2mb" }));

// ensure uploads folder exists
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// static hosting for uploaded images
app.use("/uploads", express.static(uploadsDir));

app.get("/", (req, res) => {
  res.type("text").send("API Criativa rodando. Use /health, /products, /reviews");
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/auth", authRouter);
app.use("/products", productsRouter);
app.use("/reviews", reviewsRouter);
app.use("/contact", contactRouter);
app.use("/upload", uploadRouter);

const port = Number(process.env.PORT || 3333);
app.listen(port, () => console.log(`API on http://localhost:${port}`));
