import roomModel from "../models/roomModel.js"
import profileModel from "../models/profileModel.js"
import axios from "axios"
import FormData from "form-data"
import redis from "../config/Redis.js"

export async function createRoom(req, res) {
    try {

        const userId = req.userId

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized User" })
        }

        const { roomName } = req.body

        if (!roomName) {
            return res.status(400).json({ message: "All fields must be filled" })
        }

        let roomCode;
        let existingRoom;

        do {
            roomCode = Math.floor(100000 + Math.random() * 900000);
            existingRoom = await roomModel.findOne({ code: roomCode });
        } while (existingRoom);

        const createdRoom = await roomModel.create({
            userId,
            roomName,
            code: roomCode,
            members: [userId]
        });

        await redis.hset(`rooms:${userId}`,roomCode,JSON.stringify(createdRoom))

        if (!createdRoom) {
            return res.status(404).json({ message: "Room not created" })
        }

        return res.status(201).json({ message: `Room created successfully with code: ${roomCode}`,roomCode:`${roomCode}` })
    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: "Something went wrong" })
    }
}

export async function joinRoom(req, res) {
    try {
        const userId = req.userId

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized User" })
        }

        const roomCode  = req.params.roomCode

        if (!roomCode) {
            return res.status(400).json({ message: "RoomCode must be entered" })
        }

        const roomData=await roomModel.findOne({code:roomCode})
        let room=''

        if(roomData.userId.equals(userId)){
             room=await roomModel.findOneAndUpdate({code:roomCode},{
                $addToSet:{
                    members:userId
                }
            },{returnDocument:"after"})
        }
        else{
             room = await roomModel.findOneAndUpdate({ code: roomCode }, {
                $addToSet: {
                    requestJoin: userId
                }
            }, { returnDocument:"after" }
        )
    }
    
    if (!room) {
        return res.status(404).json({ message: "Room not found" })
    }
    await redis.hset(`rooms:${roomData.userId}`,String(roomCode),JSON.stringify(room))

        return res.status(200).json({ message: "Joined Room Successfully" })

    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: "Something went wrong" })
    }
}

export async function leaveWaitingRoom(req,res){
    try{
        const userId = req.userId
        
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized user" })
        }
        
        const roomCode = req.params?.roomCode
        
        if (!roomCode) {
            return res.status(404).json({ message: "Room not found" })
        }

        
        const updateRoom = await roomModel.findOneAndUpdate({ code: roomCode }, {
            $pull: {
                requestJoin: userId
            }
        }, { returnDocument:"after" })
        
        if (!updateRoom) {
            return res.status(400).json({ message: "Unable to leave room" })
        }

        await redis.hset(`rooms:${updateRoom.userId}`,String(roomCode),JSON.stringify(updateRoom))
        
        return res.status(200).json({ message: "Left Waiting Room Successfully" })

    }catch(err){
       console.log(err)
       return res.status(500).json({ message: "Something went wrong" }) 
    }
}

export async function leaveRoom(req, res) {
    try {
        const userId = req.userId

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized user" })
        }

        const roomCode = req.params?.roomCode

        if (!roomCode) {
            return res.status(404).json({ message: "Room not found" })
        }

        const updateRoom = await roomModel.findOneAndUpdate({ code: roomCode }, {
            $pull: {
                members: userId
            }
        }, { returnDocument:"after" })

        if (!updateRoom) {
            return res.status(400).json({ message: "Unable to leave room" })
        }

        await redis.hset(`rooms:${updateRoom.userId}`,String(roomCode),JSON.stringify(updateRoom))

        return res.status(200).json({ message: "Left Room Successfully" })

    } catch (err) {
        console.log(err)
        return res.status(500).json({ message: "Something went wrong" })
    }
}

export async function removeRoom(req, res) {
    try {

        const userId = req.userId

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized user" })
        }

        const roomCode = req.params?.roomCode
        if (!roomCode) {
            return res.status(404).json({ message: "Room not found" })
        }

        const delRoom=await roomModel.findOneAndDelete({code:roomCode})

        if(!delRoom){
            return res.status(404).json({message:"Cant delete the room"})
        }

        await redis.hdel(`rooms:${userId}`,String(roomCode))

        return res.status(200).json({message:"Room deleted successfully"})

    } catch (err) {
       console.log(err)
       return res.status(500).json({message:"Something went wrong"})
    }
}

export async function acceptJoin(req,res){
    try{
        const userId=req.userId

        if(!userId){
            return res.status(401).json({ message: "Unauthorized user" })
        }

        const roomCode=req.params.roomCode

        const {enteredUser}=req.body

        if(!enteredUser){
            return res.status(401).json({ message: "Cant find user" })
        }

        const enterUser=await roomModel.findOneAndUpdate({code:roomCode},{
            $pull:{
                requestJoin:enteredUser
            },
            $addToSet:{
                members:enteredUser
            }
        },{returnDocument:"after"})

        if(!enterUser){
             return res.status(402).json({message:"Cant join this user"})
        }

        await redis.hset(`rooms:${userId}`,String(roomCode),JSON.stringify(enterUser))

        return res.status(200).json({message:"User added Successfully"})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function rejectJoin(req,res){
    try{
        const userId=req.userId

        if(!userId){
            return res.status(401).json({ message: "Unauthorized user" })
        }

        const roomCode=req.params.roomCode

        const enteredUser=req.body

        if(!enteredUser){
            return res.status(404).json({message:"Cant find User"})
        }

        const rejectUser=await roomModel.findOneAndUpdate({code:roomCode},{
            $pull:{
                requestJoin:enteredUser
            }
        },{returnDocument:"after"})

        if(!rejectUser){
             return res.status(402).json({message:"Cant reject this user"})
        }

        await redis.hset(`rooms:${userId}`,String(roomCode),JSON.stringify(rejectUser))

        return res.status(200).json({message:"Request declined Successfully"})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function getRoom(req,res) {
    try{
        const userId=req.userId

        if(!userId){
            return res.status(401).json({ message: "Unauthorized user" })
        }

        const roomCode=req.params.roomCode

        if(!roomCode){
            return res.status(404).json({message:"Room not found"})
        }

        const redisRoom=await redis.hget(`rooms:${userId}`,String(roomCode))

        let roomData

        if(redisRoom){
            roomData=JSON.parse(redisRoom)
        }else{
            roomData=await roomModel.findOne({code:roomCode})
             if(!roomData){
                return res.status(404).json({message:"Room Not Found"})
            }
            await redis.hset(`rooms:${userId}`,String(roomCode),JSON.stringify(roomData))
        }

        const allUsers=[...roomData.members,...roomData.requestJoin]

        const profileKeys=allUsers.map(id=> `profile:${id}`)
        let profileData

        profileData=await redis.mget(profileKeys)

        if (profileData.length === allUsers.length && profileData.every(Boolean)) {

        const parseProfile=profileData.map(profile=>JSON.parse(profile))

            return res.status(200).json({roomData:roomData,currentUser:userId,profileData:parseProfile})
        
        }

        profileData=await profileModel.find({
            userId:{
                $in:allUsers
            }
        }).select("userId firstName lastName image")

        if(!profileData){
            return res.status(404).json({message:"Profile Not Found"})
        }

        const profileCache={}

        profileData.forEach((profile)=>{
            profileCache[`profile:${profile.userId}`]=JSON.stringify(profile)
        })

        await redis.mset(profileCache)

        return res.status(200).json({roomData:roomData,currentUser:userId,profileData:profileData})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function getRoomName(req,res){

    try{
        const userId=req.userId

        if(!userId){
            return res.status(401).json({ message: "Unauthorized user" })
        }

        const roomCode=req.params.roomCode

        const redisData=await redis.hget(`rooms:${userId}`,roomCode)

        if(redisData){
            return res.status(200).json({name:JSON.parse(redisData).roomName})
        }


        if(!roomCode){
            return res.status(404).json({message:"Room not found"})
        }

        const roomData=await roomModel.findOne({code:roomCode}).select("roomName")

        if(!roomData){
            return res.status(404).json({message:"Room Not Found"})
        }

        return res.status(200).json({name:roomData.roomName})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function getAllRooms(req,res){
    try{
        const userId=req.userId

        if(!userId){
            return res.status(401).json({message:"Unauthorized user"})
        }

        const redisRooms=await redis.hgetall(`rooms:${userId}`)

        if(Object.keys(redisRooms).length > 0) {
            const parseRoom=Object.values(redisRooms).map(room=>JSON.parse(room))
            return res.status(200).json({roomData:parseRoom})
        }

        const getRooms=await roomModel.find({userId})

        if(!getRooms || getRooms.length===0){
            return res.status(404).json({message:"Cant find rooms data"})
        }

        const rooms={}

        getRooms.forEach(room=>{
            rooms[String(room.code)]=JSON.stringify(room)
        })

        await redis.hset(`rooms:${userId}`,rooms)

        return res.status(200).json({roomData:getRooms})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function addTranscript(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }
        const roomCode=req.params.roomCode
        if(!roomCode){
            return res.status(404).json({message:"Cant find the room"})
        }

        if(!req.file){
            return res.status(404).json({message:"No audio files"})
        }

        const userName=req.body.userName
        
        const form=new FormData()

        form.append("file",req.file.buffer,{
            filename:req.file.originalname || "chunk.webm",
            contentType: req.file.mimetype || "audio/webm"
        })

        form.append("model", "whisper-large-v3-turbo")
        form.append("language","hi")

        const stt=await axios.post(`${process.env.GROQ_AUDIO}`,form,{
            headers:{
                Authorization:`Bearer ${process.env.GROQ_API_KEY}`,
                ...form.getHeaders()
            }
        })

        const text=stt?.data?.text?.trim()
        if(!text){
            return res.status(200).json({message:"Didnt found text"})
        }


        const room=await roomModel.findOneAndUpdate({code:roomCode},{
            $push:{
                transcript:{
                    userId:userId,
                    userName,
                    text,
                    at:new Date()
                }
            }
        },{new:true})

        if(!room){
            return res.status(404).json({message:"Cant find the room"})
        }
        return res.status(200).json({message:"Successfully added"})
    }catch(err){
        const status = err.response?.status
        const msg = err.response?.data?.error?.message || err.message
        console.log(status, msg)
        if (status === 429) {
            return res.status(429).json({
            message: "STT rate limit — try again later",
        })
    }
    return res.status(500).json({message:"Something went wrong"})
    }
}

export async function getTranscript(req,res){
     try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }
        const roomCode=req.params.roomCode
        if(!roomCode){
            return res.status(404).json({message:"Cant find the room"})
        }

        const room=await roomModel.findOne({code:roomCode}).select("transcript")

        if(!room){
            return res.status(404).json("Room not found")
        }

        return res.status(200).json({transcript:room.transcript||[]})
     }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
     }

}