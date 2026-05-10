import { verifyToken } from "../utils/jwt.js";
import { User } from "../models/User.js";

export async function socketAuthMiddleware(socket, next) {
  try {
    const token = socket.handshake?.auth?.token;
    if (!token) return next(new Error("Missing token"));

    const decoded = verifyToken(token);
    const userId = decoded.sub;

    const user = await User.findById(userId).lean();
    if (!user) return next(new Error("Invalid token"));

    socket.user = user;
    next();
  } catch (e) {
    next(new Error("Unauthorized"));
  }
}

