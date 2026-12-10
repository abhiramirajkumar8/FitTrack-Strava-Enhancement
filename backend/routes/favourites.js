import {Router} from "express";
import Favourite from "../models/Favourite.js";
import Route from "../models/Route.js";
import {protect} from "../middleware/auth.js";
const r=Router();r.use(protect);
r.get("/",async(req,res)=>{const a=await Favourite.find({user:req.user._id}).populate("route").sort({createdAt:-1});res.json(a.filter(x=>x.route).map(x=>x.route));});
r.post("/:routeId",async(req,res)=>{if(!await Route.findById(req.params.routeId))return res.status(404).json({message:"Route not found."});await Favourite.findOneAndUpdate({user:req.user._id,route:req.params.routeId},{user:req.user._id,route:req.params.routeId},{upsert:true,new:true});res.status(201).json({message:"Route saved."});});
r.delete("/:routeId",async(req,res)=>{await Favourite.findOneAndDelete({user:req.user._id,route:req.params.routeId});res.json({message:"Favourite removed."});});
export default r;
