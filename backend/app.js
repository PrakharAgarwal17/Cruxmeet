import express from "express"
import dotenv from "dotenv";
import connectdb from "./config/ConnectDB.js";
import auth from "./routes/authRoutes.js"
import cookieParser from "cookie-parser";
import "./config/passport.js";
import session from "express-session";
import passport from "passport";
import profile from "./routes/profileRoutes.js"
import room from "./routes/roomRoutes.js"
import cors from "cors"
import chat from "./routes/chatRoute.js"
import summary from "./routes/summaryRoutes.js"
import http from "http"
import { Server } from "socket.io";
import { socketHandler } from "./controller/socket.js";
import jwt from "jsonwebtoken"
import { symlink } from "fs";

dotenv.config();
const app=express()
connectdb();

app.use(cors({
   origin:process.env.FRONTEND_URL,
   methods:['GET','POST'],
   credentials:true
}))

export const server=http.createServer(app)

export const io=new Server(server,{
  cors:{
    origin:process.env.FRONTEND_URL,
    credentials:true,
  }
})

io.use(async (socket,next)=>{
  try{
    const cookies=socket.handshake.headers.cookie
    if (!cookies) {
      return next(new Error("No cookies found"));
    }
  const tokenExtracted=cookies.split(";").find(cookie=>cookie.trim().startsWith("token="))?.split("=")[1]
  if (!tokenExtracted) {
      return next(new Error("No token found"));
    }
    const verifytoken=jwt.verify(tokenExtracted,process.env.JWT_PASS_KEY)
    socket.user=verifytoken
    next()
  }catch (err) {
    next(new Error("Authentication failed"))
}
})
socketHandler(io)

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize())
app.use(passport.session())

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

app.get('/',(req,res)=>{
    res.send("Working website")
})

app.use('/api/auth',auth)
app.use('/api/profile',profile)
app.use('/api/room',room)
app.use('/api/chat',chat)
app.use('/api/summary',summary)

server.listen(3000,()=>{
    console.log("Server is working");
})