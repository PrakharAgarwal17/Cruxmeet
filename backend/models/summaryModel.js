import mongoose from "mongoose";

const summaryModel=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    roomId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Room",
        required:true
    },
    Savedtitle:{
        type:String,
        required:true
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
        }],
    createdAt:{
        type:Date,
        default:Date.now
    },
    content:{
        type:String,
        required:true
    }
})

export default mongoose.model("Summary",summaryModel)