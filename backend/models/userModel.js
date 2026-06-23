import mongoose from "mongoose";

const userModel=new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
    },
    provider:{
        type:String
    },
    providerId:{
        type:String
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    existingProfile:{
        type:Boolean,
        default:false
    }
})

export default mongoose.model("User",userModel)