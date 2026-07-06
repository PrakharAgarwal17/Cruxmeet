import {io} from "../app.js"

export const socketHandler=(io)=>{
    try{
        io.on("connection",(socket)=>{
            socket.on("joinRoom",(roomData)=>{
                const roomCode=roomData.roomCode
                socket.user.roomCode=roomCode

                socket.join(roomCode)

                socket.to(roomCode).emit("userJoined",{
                    userId:socket.user.id,
                    roomCode:roomCode
                })
            })
        })

    }catch(err){
        console.log(err)
    }
}