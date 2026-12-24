import {io} from "../app.js"
import profileModel from "../models/profileModel.js";
import roomModel from "../models/roomModel.js"

export const socketHandler=(io)=>{
    try{
        io.on("connection",(socket)=>{
            socket.join(`user:${socket.user.id}`);
            socket.data.videoEnabled = false

            socket.on("joinRoom",async (roomData)=>{
                const roomCode=roomData.roomCode
                socket.user.roomCode=roomCode
                socket.data.videoEnabled = roomData.video === true

                socket.join(roomCode)

                for (const socketId of io.sockets.adapter.rooms.get(roomCode) || []) {
                    if (socketId !== socket.id && io.sockets.sockets.get(socketId)?.data.isSharing) {
                        socket.emit("screen-share", { socketId, enabled: true })
                    }
                }

                const profile=await profileModel.findOne({userId:socket.user.id}).select("userId firstName lastName image").lean()

                socket.to(roomCode).emit("userJoined",{
                    userId:socket.user.id,
                    roomCode:roomCode,
                    socketId:socket.id,
                    firstName: profile?.firstName,
                    lastName: profile?.lastName,
                    image: profile?.image,
                    video: socket.data.videoEnabled,
                })
            })
            
            socket.on("user-call",(data)=>{
                io.to(data.to).emit("incoming-call",{
                    userId:socket.user.id,
                    from:socket.id,
                    offer:data.offer,
                    to:data.to,
                    video:socket.data.videoEnabled
                })
            })

            socket.on("call-accepted",(data)=>{
                    io.to(data.to).emit("call-accepted",{
                        ans:data.ans,
                        from:socket.id
                        
                    })
            })

            socket.on("join-request",async (data)=>{
                const roomCode=data.roomCode
                const roomOwner=await roomModel.findOne({code:roomCode}).select("userId")
                if(!roomOwner) return
                if(roomOwner.userId){
                    const profileData=await profileModel.findOne({userId:socket.user.id}).select("userId firstName lastName image")
                    io.to(`user:${roomOwner.userId}`).emit("new-joinRequest",{                       
                        userData:profileData
                    })
                }
            })
            socket.on("join-accepted",(data)=>{
                io.to(`user:${data.userId}`).emit("req-Accepted",{
                    roomCode:data.roomCode
                })
            })
            socket.on("join-rejected",(data)=>{
                io.to(`user:${data.userId}`).emit("req-Rejected",{
                    roomCode:data.roomCode
                })
            })
            socket.on("sent-msg",(data)=>{
                const msg=data.message
                socket.to(data.roomCode).emit("recieve-msg",{
                    userId:data.userId,
                    roomCode:data.roomCode,
                    msg:msg
                })
            })
            socket.on("peer-negotiation-needed",(data)=>{
                io.to(data.to).emit("peer-negotiation-needed",{
                    offer:data.offer,
                    from:socket.id
                })
            })
            socket.on("peer-negotiation-done",(data)=>{
                io.to(data.to).emit("peer-negotiation-done",{
                    ans:data.ans,
                    from:socket.id
                })
            })
            socket.on("ice-candidate",(data)=>{
                io.to(data.to).emit("ice-candidate", {
                    from: socket.id,
                    candidate: data.candidate
                });

            })
            socket.on("mic-media-change",(data)=>{
                socket.broadcast.to(socket.user.roomCode).emit("mic-media-change",{
                    socketId:socket.id,
                    enabled:data.enabled
                })
            })
            socket.on("video-media-change",(data)=>{
                socket.data.videoEnabled = data.enabled === true
                socket.broadcast.to(socket.user.roomCode).emit("video-media-change",{
                    socketId:socket.id,
                    enabled:socket.data.videoEnabled
                })
            })
            socket.on("left-room",(data)=>{
                socket.to(data.roomCode).emit("left-room",{
                    userId:socket.user.id,
                    roomCode:data.roomCode,
                    socketId:socket.id
                })
            })

            socket.on("live-transcript",(data)=>{
                socket.to(data.roomCode).emit("live-transcript",{
                    userId: socket.user.id,
                    userName: data.userName || "User",
                    text: data.text,
                    at: data.at || Date.now()
                })
            })

            socket.on("screen-share",(data)=>{
                socket.data.isSharing=!!data.enabled
                socket.broadcast.to(socket.user.roomCode).emit("screen-share",{
                    socketId:socket.id,
                    enabled:!!data.enabled
                })
            })
        })

    }catch(err){
        console.log(err)
    }
}
