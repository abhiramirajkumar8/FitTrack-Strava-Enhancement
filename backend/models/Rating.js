import mongoose from "mongoose";
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},route:{type:mongoose.Schema.Types.ObjectId,ref:"Route",required:true},safety:{type:Number,required:true,min:1,max:5},comfort:{type:Number,required:true,min:1,max:5},comment:{type:String,default:"",maxlength:300}},{timestamps:true});
schema.index({user:1,route:1},{unique:true});
export default mongoose.model("Rating",schema);
