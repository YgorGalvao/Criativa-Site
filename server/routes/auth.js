import express from "express";
import jwt from "jsonwebtoken";

export const authRouter = express.Router();

authRouter.post("/login", (req, res) => {
  const { user, pass } = req.body || {};
  if (!user || !pass) return res.status(400).json({ error: "missing_credentials" });

  const ok = user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASS;
  if (!ok) return res.status(401).json({ error: "invalid_credentials" });

  const token = jwt.sign({ role: "admin", user }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
});
