import roomModel from "../models/roomModel.js"
import axios from "axios"
import summaryModel from "../models/summaryModel.js"

export async function generateSummary(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }

        const roomCode=req.params.roomCode
        if(!roomCode){
            return res.status(404).json({message:"Room not found"})
        }

        const getRoom=await roomModel.findOne({code:roomCode})
        if(!getRoom){
            return res.status(404).json({message:"Room not found"})
        }
 
        const lines=(getRoom.transcript||[]).map((t)=>`${t.userName||"User"}:${t.text}`).join("\n")

        if(!lines.trim()){
            return res.status(400).json({message:"No transcript found"})
        }


        const model="gemini-3.6-flash"
        const url = `${process.env.GEMINI_URL}/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`

        const prompt=`You are a meeting assistant.Summarize the following transcript in clear format either if it is a question/answer type trancript you need to summarize it in the form of questions and answers
                        if it is a general conversation summarize it in bullet format by keeping it in a normal conversational format 
                        Include: main topics, decisions, action items if any.
                        Keep it concise. Hindi/English mix in transcript is OK; write summary in clear English or simple Hindi as appropriate.
                        Remember:The flow of the transcript should never be broken while summarizing
                        Transcript: ${lines}`
        
        const aiResponse=await axios.post(url,{
            contents:[{
                parts:[{text:prompt}]
            }]
        },{
            headers:{"Content-Type":"application/json"}
        })

        const content=aiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()

        if(!content){
            return res.status(400).json({message:"Empty AI response"})
        }

        return res.status(200).json({message:"Summary is successful",content:content})
    }catch(err){
        console.log("generateSummary status:", err.response?.status)
        console.log("generateSummary data:", err.response?.data)
        console.log("generateSummary message:", err.message)
        return res.status(500).json({message: "Something went wrong", error: err.response?.data || err.message,})
    }
}

export async function saveSummary(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }

        const roomCode=req.params.roomCode
        if(!roomCode){
            return res.status(404).json({message:"Room not found"})
        }
        const roomExists=await roomModel.findOne({code:roomCode}).select("_id roomName startedAt")
        if(!roomExists){
            return res.status(404).json({message:"Room doesnt exist"})
        }

        const {Savedtitle,content,SavedTranscript,duration,participants}=req.body
        if(!Savedtitle|| !content|| !SavedTranscript){
            return res.status(400).json({message:"All fields must be filled"})
        }

        const saveSummary=await summaryModel.findOneAndUpdate({roomId:roomExists._id,userId:userId},{
            roomId:roomExists._id,
            userId,
            Savedtitle,
            transcript:SavedTranscript,
            roomName:roomExists.roomName,
            startedAt:roomExists.startedAt,
            duration:duration,
            participants:participants,
            roomCode,
            content,
            createdAt:Date.now()
        },{new:true,upsert:true})

        if(!saveSummary){
            return res.status(400).json({message:"Summary not saved"})
        }

        return res.status(200).json({message:"Summary saved successfully"})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function deleteSummary(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }

        const {roomCode}=req.params
        if(!roomCode){
            return res.status(404).json({message:"Room not found"})
        }

        const response=await summaryModel.findOneAndDelete({userId:userId,roomCode})

        if(!response){
            return res.status(400).json({message:"Couldnt delete summary"})
        }

        return res.status(200).json({message:"Deleted Successfully"})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function getAllSummary(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }

        const allSummary=await summaryModel.find({userId:userId}).sort({createdAt:-1})

        if(!allSummary.length){
            return res.status(200).json({message:"No summary found",allSummary:[]})
        }

        return res.status(200).json({allSummary:allSummary})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}

export async function getSummary(req,res){
    try{
        const userId=req.userId
        if(!userId){
            return res.status(401).json({message:"Unauthorized User"})
        }

        const roomCode=req.params.roomCode
        if(!roomCode){
            return res.status(404).json({message:"Needed RoomCode as well"})
        }

        const data=await summaryModel.findOne({userId,roomCode})

        if(!data){
            return res.status(400).json({message:"No summary saved for this room"})
        }

        return res.status(200).json({summaryData:data})

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}