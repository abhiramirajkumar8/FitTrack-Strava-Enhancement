import mongoose from "mongoose";
import dotenv from "dotenv";
import Route from "./models/Route.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/fittrack");
const demoRoutes = [
  { name: "Cubbon Park Loop", activity: "Running", startPoint: "Cubbon Park Gate", destination: "Cubbon Park Gate", distance: 4.8, duration: 32, difficulty: "Easy", safetyRating: 4.8, comfortRating: 4.9, description: "A leafy loop with wide paths and a relaxed park atmosphere.", highlights: ["Shaded paths", "Popular route", "Water nearby"] },
  { name: "Lakeside Morning Ride", activity: "Cycling", startPoint: "Ulsoor Lake", destination: "Ulsoor Lake", distance: 8.5, duration: 35, difficulty: "Moderate", safetyRating: 4.3, comfortRating: 4.6, description: "A scenic ride around the lake area. Check local conditions before setting out.", highlights: ["Lake views", "Morning favourite", "Mixed surfaces"] },
  { name: "Lalbagh Garden Walk", activity: "Walking", startPoint: "Lalbagh West Gate", destination: "Lalbagh West Gate", distance: 3.2, duration: 45, difficulty: "Easy", safetyRating: 4.7, comfortRating: 4.8, description: "A gentle garden route suited to relaxed walks.", highlights: ["Garden scenery", "Gentle gradient", "Family friendly"] },
  { name: "Nandi Foothills Challenge", activity: "Running", startPoint: "Nandi Hills Base", destination: "Viewpoint Approach", distance: 11.2, duration: 88, difficulty: "Challenging", safetyRating: 4.1, comfortRating: 3.9, description: "A demanding route with climbs. Check weather and access before starting.", highlights: ["Elevation", "Long distance", "Bring water"] },
  { name: "Sankey Tank Circuit", activity: "Cycling", startPoint: "Sankey Tank Entrance", destination: "Sankey Tank Entrance", distance: 5.6, duration: 24, difficulty: "Easy", safetyRating: 4.5, comfortRating: 4.5, description: "A short city circuit suitable for a relaxed ride.", highlights: ["Short loop", "Scenic", "Beginner friendly"] },
  { name: "Turahalli Trail", activity: "Running", startPoint: "Turahalli Forest Edge", destination: "Turahalli Forest Edge", distance: 6.7, duration: 54, difficulty: "Moderate", safetyRating: 4.0, comfortRating: 4.1, description: "A nature trail with uneven sections. Check access and consider going with a companion.", highlights: ["Nature trail", "Uneven terrain", "Daylight recommended"] },
];
let created = 0;
for (const item of demoRoutes) {
  const result = await Route.updateOne({ name: item.name }, { $setOnInsert: item }, { upsert: true });
  if (result.upsertedCount) created += 1;
}
console.log(`Demo route seed complete. ${created} new routes added; existing routes were preserved.`);
await mongoose.disconnect();
