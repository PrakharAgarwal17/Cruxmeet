import roomModel from "../models/roomModel"
import axios from "axios"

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

        const model="gemini-2.0-flash"
        const url = `${process.env.GEMINI_URL}/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`

        const prompt=`You are a meeting assistant.Summarize the following transcript in clear format either if it is a question/answer type trancript you need to summarize it in the form of questions and answers
                        if it is a general conversation summarize it in bullet format 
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

        console.log(aiResponse)

        const content=aiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()

        if(!content){
            return res.status(400).json({message:"Empty AI response"})
        }

        return res.status(200).json({message:"Summary is successful",content:content})
    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Something went wrong"})
    }
}