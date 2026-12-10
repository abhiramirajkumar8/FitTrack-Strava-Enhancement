import {Router} from "express";
import Route from "../models/Route.js";
const r=Router();
r.get("/summary",async(_req,res)=>{const[count,stats]=await Promise.all([Route.countDocuments(),Route.aggregate([{$group:{_id:null,safety:{$avg:"$safetyRating"},distance:{$avg:"$distance"}}}])]);res.json({totalRoutes:count,averageSafety:+(stats[0]?.safety||0).toFixed(1),averageDistance:+(stats[0]?.distance||0).toFixed(1)});});
export default r;
