import {io} from "../app.js"
import profileModel from "../models/profileModel.js";
import roomModel from "../models/roomModel.js"

export const socketHandler=(io)=>{
    try{
        io.on("connection",(socket)=>{
            socket.join(`user:${socket.user.id}`);

            socket.on("joinRoom",(roomData)=>{
                const roomCode=roomData.roomCode
                socket.user.roomCode=roomCode

                socket.join(roomCode)

                socket.to(roomCode).emit("userJoined",{
                    userId:socket.user.id,
                    roomCode:roomCode
                })
            })

            socket.on("join-request",async (data)=>{
                const roomCode=data.roomCode
                const roomOwner=await roomModel.findOne({code:roomCode}).select("userId")
                if(!roomOwner) return
                if(roomOwner.userId){
                    const profileData=await profileModel.findOne({userId:socket.user.id}).select("firstName lastName image")
                    io.to(`user:${roomOwner.userId}`).emit("new-joinRequest",{                       
                        userData:profileData
                    })
                }
            })
        })

    }catch(err){
        console.log(err)
    }
}