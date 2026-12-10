import mongoose from "mongoose";
const schema=new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:90},
 activity:{type:String,enum:["Running","Cycling","Walking"],required:true},
 startPoint:{type:String,required:true,trim:true},destination:{type:String,required:true,trim:true},
 distance:{type:Number,required:true,min:.2,max:300},duration:{type:Number,required:true,min:1,max:1440},
 difficulty:{type:String,enum:["Easy","Moderate","Challenging"],required:true},
 safetyRating:{type:Number,min:1,max:5,default:4},comfortRating:{type:Number,min:1,max:5,default:4},
 description:{type:String,default:"",maxlength:500},highlights:{type:[String],default:[]},feedbackCount:{type:Number,default:0}
},{timestamps:true});
export default mongoose.model("Route",schema);
