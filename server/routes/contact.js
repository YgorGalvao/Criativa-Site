import express from "express";
import { db } from "../db.js";

export const contactRouter = express.Router();

contactRouter.post("/", (req, res) => {
  const { name, phone = "", email = "", message } = req.body || {};
  if (!name || !message) return res.status(400).json({ error: "missing_fields" });

  const now = new Date().toISOString();
  db.run(
    "INSERT INTO contacts (name, phone, email, message, created_at) VALUES (?, ?, ?, ?, ?)",
    [String(name), String(phone), String(email), String(message), now],
    function (err) {
      if (err) return res.status(500).json({ error: "db_error" });
      res.json({ id: this.lastID });
    }
  );
});
