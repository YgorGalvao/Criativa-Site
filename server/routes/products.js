import express from "express";
import { db } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

export const productsRouter = express.Router();

function rowToProduct(row) {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    category: row.category,
    price_cents: row.price_cents,
    variations: row.variations_json ? JSON.parse(row.variations_json) : [],
    image_url: row.image_url,
    gallery: row.gallery_json ? JSON.parse(row.gallery_json) : [],
    description: row.description,
    is_active: !!row.is_active,
    created_at: row.created_at,
  };
}

/**
 * ===== ROTAS ADMIN =====
 * IMPORTANTE: precisam vir ANTES de GET "/:id" para evitar conflito.
 */

productsRouter.get("/admin/all", requireAuth, (req, res) => {
  db.all("SELECT * FROM products ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: "db_error" });
    res.json(rows.map(rowToProduct));
  });
});

productsRouter.post("/", requireAuth, (req, res) => {
  const {
    title,
    subtitle = "",
    category,
    price_cents,
    variations = [],
    image_url = "",
    gallery = [],
    description = "",
    is_active = true,
  } = req.body || {};

  if (!title || !category || Number.isNaN(Number(price_cents))) {
    return res.status(400).json({ error: "missing_fields" });
  }

  const now = new Date().toISOString();
  db.run(
    `INSERT INTO products (title, subtitle, category, price_cents, variations_json, image_url, gallery_json, description, is_active, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      subtitle,
      category,
      Number(price_cents),
      JSON.stringify(Array.isArray(variations) ? variations : []),
      image_url,
      JSON.stringify(Array.isArray(gallery) ? gallery : []),
      description,
      is_active ? 1 : 0,
      now,
    ],
    function (err) {
      if (err) return res.status(500).json({ error: "db_error" });
      res.json({ id: this.lastID });
    }
  );
});

productsRouter.put("/:id", requireAuth, (req, res) => {
  const {
    title,
    subtitle = "",
    category,
    price_cents,
    variations = [],
    image_url = "",
    gallery = [],
    description = "",
    is_active = true,
  } = req.body || {};

  if (!title || !category || Number.isNaN(Number(price_cents))) {
    return res.status(400).json({ error: "missing_fields" });
  }

  db.run(
    `UPDATE products
     SET title=?, subtitle=?, category=?, price_cents=?, variations_json=?, image_url=?, gallery_json=?, description=?, is_active=?
     WHERE id=?`,
    [
      title,
      subtitle,
      category,
      Number(price_cents),
      JSON.stringify(Array.isArray(variations) ? variations : []),
      image_url,
      JSON.stringify(Array.isArray(gallery) ? gallery : []),
      description,
      is_active ? 1 : 0,
      req.params.id,
    ],
    function (err) {
      if (err) return res.status(500).json({ error: "db_error" });
      res.json({ updated: this.changes });
    }
  );
});

productsRouter.delete("/:id", requireAuth, (req, res) => {
  db.run("DELETE FROM products WHERE id=?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: "db_error" });
    res.json({ deleted: this.changes });
  });
});

/**
 * ===== ROTAS PÚBLICAS =====
 */

productsRouter.get("/", (req, res) => {
  const { q, category } = req.query;

  const params = [];
  let where = "WHERE is_active = 1";

  if (category && category !== "Todos") {
    where += " AND category = ?";
    params.push(String(category));
  }

  if (q) {
    where += " AND (title LIKE ? OR subtitle LIKE ? OR description LIKE ?)";
    const like = `%${String(q)}%`;
    params.push(like, like, like);
  }

  db.all(`SELECT * FROM products ${where} ORDER BY id DESC`, params, (err, rows) => {
    if (err) return res.status(500).json({ error: "db_error" });
    res.json(rows.map(rowToProduct));
  });
});

productsRouter.get("/:id", (req, res) => {
  db.get(
    "SELECT * FROM products WHERE id = ? AND is_active = 1",
    [req.params.id],
    (err, row) => {
      if (err) return res.status(500).json({ error: "db_error" });
      if (!row) return res.status(404).json({ error: "not_found" });
      res.json(rowToProduct(row));
    }
  );
});
