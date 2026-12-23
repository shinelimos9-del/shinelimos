const mongoose=require("mongoose");
const s=new mongoose.Schema({customer_id:{type:mongoose.Schema.Types.ObjectId,ref:"Customer",index:true},type:String,title:String,body:String,booking_id:String,readAt:Date},{timestamps:true});
module.exports=mongoose.models.CustomerNotification||mongoose.model("CustomerNotification",s);
