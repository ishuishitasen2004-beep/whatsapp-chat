import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server as SocketIOServer } from "socket.io";
import { connectDB } from "./src/config/db.js";
import authRoutes from "./src/routes/auth.js";
import roomRoutes from "./src/routes/rooms.js";
import messageRoutes from "./src/routes/messages.js";
import { socketAuthMiddleware } from "./src/socket/auth.js";
import { Message } from "./src/models/Message.js";
import { Room } from "./src/models/Room.js";

dotenv.config();

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

await connectDB(process.env.MONGO_URI);

// Ensure at least one room exists for a smooth first run
const defaultRoomName = "general";
const existingDefaultRoom = await Room.findOne({ name: defaultRoomName }).lean();
if (!existingDefaultRoom) {
  await Room.create({ name: defaultRoomName });
}

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
);

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/messages", messageRoutes);

const httpServer = http.createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    credentials: true,
  },
});

io.use(socketAuthMiddleware);

io.on("connection", async (socket) => {
  // socket.user is set by socketAuthMiddleware
  socket.emit("auth:ok", { user: socket.user });

  socket.on("room:join", async ({ roomId }) => {
    if (!roomId) return;
    const room = await Room.findById(roomId).lean();
    if (!room) return;

    socket.join(roomId);
    socket.emit("room:joined", { roomId });
  });

  socket.on("room:leave", async ({ roomId }) => {
    if (!roomId) return;
    socket.leave(roomId);
    socket.emit("room:left", { roomId });
  });

  socket.on("message:send", async ({ roomId, text }) => {
    if (!roomId) return;
    if (typeof text !== "string" || text.trim().length === 0) return;
    const trimmed = text.trim().slice(0, 2000);

    const room = await Room.findById(roomId).lean();
    if (!room) return;

    const msg = await Message.create({
      room: roomId,
      user: socket.user._id,
      text: trimmed,
    });

    const populated = await msg.populate("user", "_id username");

    io.to(roomId).emit("message:new", {
      _id: populated._id,
      roomId,
      text: populated.text,
      createdAt: populated.createdAt,
      user: populated.user,
    });
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

