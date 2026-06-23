import mongoose from "mongoose"

const profileModel=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    email:{
       type:String,
       required:true
    },
    firstName:{
        type:String,
        required:true
    },
    lastName:{
        type:String,
        required:true
    },
    bio:{
        type:String,
        required:true
    },
    image:{
       type: String,
       required:true
    },
    contact:{
        type:String,
        required:true
    }
})

export default mongoose.model("Profile",profileModel)