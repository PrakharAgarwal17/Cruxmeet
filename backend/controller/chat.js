import chatModel from "../models/chatModel.js"
import roomModel from "../models/roomModel.js"

export async function sendMsg(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }

        const roomCode=req.params?.roomCode

        if(!roomCode){
            return res.status(404).json({message:"Cant find room"})
        }

        const {message}=req.body || {}

        if (!message || typeof message !== "string" || !message.trim()) {
             return res.status(400).json({message: "Message is required"});
        }

        const roomId=await roomModel.findOne({code:roomCode}).select("_id")

        if(!roomId){
            return res.status(404).json({message:"Cant find room"})
        }

        const data=await chatModel.create({
            userId:userId,
            roomId:roomId,
            message:message
        })

        if(!data){
            return res.status(402).json({message:"Chat wasnt stored"})
        }

        return res.status(200).json({message:"Added Chat Successfully"})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function getMsg(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }

        const roomCode=req.params?.roomCode

        if(!roomCode){
            return res.status(404).json({message:"Cant find room"})
        }

        const roomId=await roomModel.findOne({code:roomCode}).select("_id")

        if(!roomId){
            return res.status(404).json({message:"Cant find room"})
        }

        const getAllMsg=await chatModel.find({roomId})

         if(!getAllMsg){
            return res.status(402).json({message:"Chat wasnt stored"})
        }

        return res.status(200).json({chatData:getAllMsg})

    }catch(err){
      console.log(err)
      return res.status(500).json({message:"Something went wrong"})  
    }
}

export async function deleteMsgs(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }

        const roomCode=req.params?.roomCode

        if(!roomCode){
            return res.status(404).json({message:"Cant find room"})
        }
        
        const roomId=await roomModel.findOne({code:roomCode}).select("_id")

        if(!roomId){
            return res.status(404).json({message:"Cant find room"})
        }

        await chatModel.deleteMany({userId,code:roomCode})

        return res.status(200).json({message:"All Msgs deleted"})
    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}