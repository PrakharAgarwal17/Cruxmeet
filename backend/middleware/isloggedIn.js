import jwt from "jsonwebtoken"
import userModel from "../models/userModel.js"

export default async function isloggedIn(req,res,next){
    try{
       const token=req.cookies.token || req.headers.authorization?.split(" ")[1]
       if(!token){
        return res.status(400).json({message:"Unauthorized User"})
       }
       const check=jwt.verify(token,process.env.JWT_PASS_KEY)
       const user=await userModel.findOne({_id:check.id})
       if(!user){
        return res.status(400).json({message:"Cant find user"})
       }
       req.userId=user._id
       next()
    }
    catch(err){
        console.log(err)
        res.status(500).json({message:"Something went wrong"})
    }
}