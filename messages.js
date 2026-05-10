import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/auth.js";
import { Message } from "../models/Message.js";

const router = Router();

router.get("/:roomId", requireAuth, async (req, res) => {
  const { roomId } = req.params;
  const limit = Math.min(parseInt(req.query.limit || "50", 10) || 50, 200);

  if (!mongoose.Types.ObjectId.isValid(roomId)) {
    return res.status(400).json({ message: "Invalid roomId" });
  }

  const messages = await Message.find({ room: roomId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("user", "_id username")
    .lean();

  // Return in chronological order for the UI
  messages.reverse();

  return res.json({
    messages: messages.map((m) => ({
      _id: m._id,
      roomId,
      text: m.text,
      createdAt: m.createdAt,
      user: m.user,
    })),
  });
});

export default router;

