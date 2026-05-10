import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export function signToken(user) {
  const payload = { sub: user._id.toString(), username: user.username };
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required");

  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export function verifyToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required");
  return jwt.verify(token, secret);
}

