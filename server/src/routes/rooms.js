import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Room } from "../models/Room.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  const rooms = await Room.find({}).sort({ createdAt: -1 }).lean();
  return res.json({ rooms });
});

router.post("/", requireAuth, async (req, res) => {
  const { name } = req.body || {};
  if (!name || typeof name !== "string") {
    return res.status(400).json({ message: "name is required" });
  }
  const trimmed = name.trim().slice(0, 50);
  if (!trimmed) return res.status(400).json({ message: "name is required" });

  const existing = await Room.findOne({ name: trimmed }).lean();
  if (existing) return res.status(409).json({ message: "room already exists" });

  const room = await Room.create({ name: trimmed, createdBy: req.user._id });
  return res.status(201).json({ room });
});

export default router;

