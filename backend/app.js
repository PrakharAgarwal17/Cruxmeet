import express from "express"
import dotenv from "dotenv";
import connectdb from "./config/ConnectDB.js";
import auth from "./routes/authRoutes.js"
import cookieParser from "cookie-parser";

dotenv.config();
const app=express()
connectdb();


app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

app.get('/',(req,res)=>{
    console.log("Working app")
})

app.use('/api/auth',auth)

app.listen(3000,()=>{
    console.log("Server is working");
})