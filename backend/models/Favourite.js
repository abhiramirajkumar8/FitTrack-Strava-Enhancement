import mongoose from "mongoose";
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},route:{type:mongoose.Schema.Types.ObjectId,ref:"Route",required:true}},{timestamps:true});
schema.index({user:1,route:1},{unique:true});
export default mongoose.model("Favourite",schema);
