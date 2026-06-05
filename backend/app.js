import express from "express"
import dotenv from "dotenv";
import connectdb from "./config/ConnectDB.js";

dotenv.config();
const app=express()
connectdb();

app.use(express.json())
app.use(express.urlencoded({extended:true}))

app.listen(3000,()=>{
    console.log("Server is working");
})