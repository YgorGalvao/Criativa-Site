import express from "express";
import { db } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const reviewsRouter = express.Router();

reviewsRouter.get("/", (req, res) => {
  db.all(
    "SELECT * FROM reviews WHERE is_approved = 1 ORDER BY id DESC",
    (err, rows) => {
      if (err) return res.status(500).json({ error: "db_error" });
      res.json(rows);
    }
  );
});

reviewsRouter.post("/", (req, res) => {
  const { name, rating, text } = req.body || {};
  const r = Number(rating);

  if (!name || !text || Number.isNaN(r) || r < 1 || r > 5) {
    return res.status(400).json({ error: "invalid_fields" });
  }

  const now = new Date().toISOString();
  db.run(
    "INSERT INTO reviews (name, rating, text, is_approved, created_at) VALUES (?, ?, ?, 0, ?)",
    [String(name), r, String(text), now],
    function (err) {
      if (err) return res.status(500).json({ error: "db_error" });
      res.json({ id: this.lastID, status: "pending" });
    }
  );
});

// Admin moderation
reviewsRouter.get("/admin/all", requireAuth, (req, res) => {
  db.all("SELECT * FROM reviews ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: "db_error" });
    res.json(rows);
  });
});

reviewsRouter.put("/:id/approve", requireAuth, (req, res) => {
  db.run("UPDATE reviews SET is_approved = 1 WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: "db_error" });
    res.json({ approved: this.changes });
  });
});

reviewsRouter.delete("/:id", requireAuth, (req, res) => {
  db.run("DELETE FROM reviews WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: "db_error" });
    res.json({ deleted: this.changes });
  });
});
