import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();
const secret = () => process.env.JWT_SECRET || "local_fittrack_dev_secret_change_before_deploy_2026";
const createToken = (user) => jwt.sign({ id: user._id }, secret(), { expiresIn: "7d" });
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: "Name, email and password are required." });
  if (name.trim().length < 2 || name.trim().length > 60) return res.status(400).json({ message: "Name must be between 2 and 60 characters." });
  if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
  const normalizedEmail = email.toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ message: "Enter a valid email address." });
  if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "This email is already registered. Please sign in." });
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), role: "user" });
  return res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const email = req.body.email?.toLowerCase().trim();
  const user = email ? await User.findOne({ email }) : null;
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) return res.status(401).json({ message: "Email or password is incorrect." });
  return res.json({ token: createToken(user), user: publicUser(user) });
});

router.get("/me", protect, (req, res) => res.json({ user: publicUser(req.user) }));
export default router;
