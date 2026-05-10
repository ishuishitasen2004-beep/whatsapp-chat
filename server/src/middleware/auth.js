import { verifyToken } from "../utils/jwt.js";
import { User } from "../models/User.js";

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing token" });
    }
    const token = header.slice("Bearer ".length);
    const decoded = verifyToken(token);

    const userId = decoded.sub;
    const user = await User.findById(userId).lean();
    if (!user) return res.status(401).json({ message: "Invalid token" });

    req.user = user;
    return next();
  } catch (_e) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

