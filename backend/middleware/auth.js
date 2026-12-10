import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Please sign in." });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "local_fittrack_dev_secret_change_before_deploy_2026");
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) return res.status(401).json({ message: "Account not found." });
    return next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please sign in again." });
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Administrator access only." });
  return next();
}
