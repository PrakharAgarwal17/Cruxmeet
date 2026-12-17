import mongoose from "mongoose";

const connectdb=async ()=>{
    try{
        const mongoUrl=`${process.env.MONGO_URL}`
        await mongoose.connect(mongoUrl,{
            dbName:"cruxmeet"
        })
        console.log("MongoDB connected successfully")
    }catch(err){
        console.log("MongoDB failed to connect")
        console.log(err)
    }
}

export default connectdb