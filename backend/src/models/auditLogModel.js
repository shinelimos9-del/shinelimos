const mongoose=require("mongoose");
const s=new mongoose.Schema({actorType:String,actorId:String,action:String,targetType:String,targetId:String,metadata:Object},{timestamps:true});
module.exports=mongoose.models.AuditLog||mongoose.model("AuditLog",s);
