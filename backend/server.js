import "express-async-errors";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import auth from "./routes/auth.js";
import routes from "./routes/routes.js";
import favourites from "./routes/favourites.js";
import analytics from "./routes/analytics.js";

dotenv.config();
const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",").map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || (process.env.NODE_ENV !== "production" && /^http:\/\/localhost:\d+$/.test(origin))) return callback(null, true);
    return callback(new Error("This website is not allowed to access the API."));
  },
}));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "FitTrack API" }));
app.use("/api/auth", auth);
app.use("/api/routes", routes);
app.use("/api/favourites", favourites);
app.use("/api/analytics", analytics);
app.use((_req, res) => res.status(404).json({ message: "API endpoint not found." }));
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || (err.name === "ValidationError" ? 400 : 500);
  res.status(status).json({ message: status === 500 ? "Something went wrong on the server." : err.message });
});

const port = process.env.PORT || 5001;
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/fittrack";
if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  console.error("JWT_SECRET must be set to a random value of at least 32 characters in production.");
  process.exit(1);
}
try {
  await mongoose.connect(mongoUri);
  app.listen(port, () => console.log(`FitTrack API ready on port ${port}`));
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}
