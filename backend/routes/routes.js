import { Router } from "express";
import mongoose from "mongoose";
import Route from "../models/Route.js";
import Rating from "../models/Rating.js";
import Favourite from "../models/Favourite.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();
const editableFields = ["name", "activity", "startPoint", "destination", "distance", "duration", "difficulty", "description", "highlights"];
const pickRouteFields = (body) => Object.fromEntries(editableFields.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
  const { search = "", activity = "", difficulty = "", maxDistance = "", sort = "recommended" } = req.query;
  const queryFilter = {};
  if (activity && activity !== "All") queryFilter.activity = activity;
  if (difficulty && difficulty !== "All") queryFilter.difficulty = difficulty;
  if (maxDistance !== "" && Number.isFinite(Number(maxDistance))) queryFilter.distance = { $lte: Math.min(Math.max(Number(maxDistance), 0), 300) };
  if (search.trim()) {
    const safeSearch = new RegExp(escapeRegex(search.trim().slice(0, 70)), "i");
    queryFilter.$or = ["name", "startPoint", "destination"].map((field) => ({ [field]: safeSearch }));
  }
  let query = Route.find(queryFilter);
  if (sort === "distance") query = query.sort({ distance: 1 });
  else if (sort === "duration") query = query.sort({ duration: 1 });
  else if (sort === "safety") query = query.sort({ safetyRating: -1 });
  else query = query.sort({ safetyRating: -1, comfortRating: -1 });
  res.json(await query.limit(100));
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid route ID." });
  const route = await Route.findById(req.params.id);
  if (!route) return res.status(404).json({ message: "Route not found." });
  res.json(route);
});

router.post("/", protect, adminOnly, async (req, res) => {
  const payload = pickRouteFields(req.body);
  const route = await Route.create(payload);
  res.status(201).json(route);
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid route ID." });
  const route = await Route.findByIdAndUpdate(req.params.id, { $set: pickRouteFields(req.body) }, { new: true, runValidators: true });
  if (!route) return res.status(404).json({ message: "Route not found." });
  res.json(route);
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid route ID." });
  const route = await Route.findByIdAndDelete(req.params.id);
  if (!route) return res.status(404).json({ message: "Route not found." });
  await Promise.all([Rating.deleteMany({ route: route._id }), Favourite.deleteMany({ route: route._id })]);
  res.json({ message: "Route deleted." });
});

router.post("/:id/ratings", protect, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid route ID." });
  const safety = Number(req.body.safety);
  const comfort = Number(req.body.comfort);
  const comment = String(req.body.comment || "").trim().slice(0, 300);
  if (!Number.isFinite(safety) || !Number.isFinite(comfort) || safety < 1 || safety > 5 || comfort < 1 || comfort > 5) {
    return res.status(400).json({ message: "Safety and comfort ratings must be between 1 and 5." });
  }
  const route = await Route.findById(req.params.id);
  if (!route) return res.status(404).json({ message: "Route not found." });
  await Rating.findOneAndUpdate(
    { user: req.user._id, route: route._id },
    { user: req.user._id, route: route._id, safety, comfort, comment },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  const ratings = await Rating.find({ route: route._id });
  route.safetyRating = ratings.reduce((sum, item) => sum + item.safety, 0) / ratings.length;
  route.comfortRating = ratings.reduce((sum, item) => sum + item.comfort, 0) / ratings.length;
  route.feedbackCount = ratings.length;
  await route.save();
  res.json({ message: "Feedback saved. Thank you for sharing your experience.", route });
});

export default router;
