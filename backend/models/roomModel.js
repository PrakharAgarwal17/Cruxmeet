import mongoose from "mongoose";

const roomModel=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    roomName:{
        type:String,
        required:true
    },
    code:{
        type:String,
        unique:true,
        required:true
    },
    members:{
        type:[mongoose.Schema.Types.ObjectId],
        ref:"User",
        required:true
    },
    requestJoin:{
        type:[mongoose.Schema.Types.ObjectId],
        ref:"User"
    },
    startedAt:{
        type:Date,
        default:Date.now
    },
    endAt:{
        type:Date,
        default:null
    },
    status:{
        type:String,
        enum:['Ongoing','ended'],
        default:"Ongoing"
    },
    transcript:[{
        userId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User"
        },
        userName:String,
        text:String,
        at:{
            type:Date,
            default:Date.now
        }
    }]
})

export default mongoose.model("Room",roomModel)