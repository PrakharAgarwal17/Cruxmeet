import mongoose from "mongoose";

const connectdb=()=>{
    try{
        const mongoUrl=`${process.env.MONGO_URL}/cruxmeet`
        console.log(mongoUrl)
        mongoose.connect(mongoUrl)
        console.log("MongoDB connected successfully")
    }catch(err){
        console.log("MongoDB failed to connect")
        console.log(err)
    }
}

export default connectdb