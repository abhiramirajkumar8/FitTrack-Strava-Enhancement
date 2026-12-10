import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
dotenv.config();
const {MONGO_URI,ADMIN_NAME="FitTrack Admin",ADMIN_EMAIL,ADMIN_PASSWORD}=process.env;
if(!ADMIN_EMAIL||!ADMIN_PASSWORD){console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running this script.");process.exit(1);}
if(ADMIN_PASSWORD.length<10){console.error("ADMIN_PASSWORD must be at least 10 characters.");process.exit(1);}
try{await mongoose.connect(MONGO_URI||"mongodb://127.0.0.1:27017/fittrack");const email=ADMIN_EMAIL.toLowerCase().trim();let user=await User.findOne({email});if(user){user.role="admin";user.name=ADMIN_NAME;user.password=await bcrypt.hash(ADMIN_PASSWORD,12);await user.save();}else{user=await User.create({name:ADMIN_NAME,email,password:await bcrypt.hash(ADMIN_PASSWORD,12),role:"admin"});}console.log(`Admin account ready: ${user.email}`);}catch(e){console.error(e.message);process.exitCode=1;}finally{await mongoose.disconnect();}
