import cloudinary from "../config/Cloudinary.js";
import profileModel from "../models/profileModel.js";
import userModel from "../models/userModel.js";
import redis from "../config/Redis.js"

export async function createProfile(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ message: "User not found" });
    }

    const { firstName, lastName, email, bio, contact } = req.body;
    
    if (!firstName || !lastName || !email|| !bio || !contact) {
      return res.status(400).json({ message: "All fields must be filled" });
    }
    const profileExists=await profileModel.findOne({email})
    if(profileExists){
      return res.status(400).json({message:"Profile Exists"})
    }
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      {
        folder: "CruxMeet",
      },
    );

    const createProfile = await profileModel.create({
      userId,
      firstName,
      email,
      lastName,
      bio,
      image: result.secure_url,
      contact,
    });

    if (!createProfile) {
      return res.status(400).json({ message: "Profile not created" });
    }

    await redis.set(`profile:${userId}`,JSON.stringify(createProfile))

    const updateUser=await userModel.findOneAndUpdate({_id:userId},{existingProfile:true})

    return res.status(200).json({ message: "Profile created successfully" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Something went wrong" });
  }
}


export async function updateProfile(req, res) {
  try {
    const userId = req.userId

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized User" })
    }
    const { firstName, lastName, email, bio, contact } = req.body

    const updateData={firstName,lastName,email,bio,contact}

    if (!firstName || !lastName || !email || !bio || !contact) {
      return res.status(400).json({ message: "All fields must be filled" })
    }

    if (req.file) {
      const result = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
        {
          folder: "CruxMeet",
        }
      );
      updateData.image=result.secure_url
    }

      const updateUser = await profileModel.findOneAndUpdate({ userId },
        updateData,
        { new: true })

      if (!updateUser) {
        return res.status(400).json({ message: "Cant update user" })
      }

      await redis.set(`profile:${userId}`,JSON.stringify(updateUser))

      return res.status(200).json({ message: "Updated successfully" })

    }catch (err) {
      console.log(err)
      return res.status(500).json({ message: "Something went wrong" })
    }
  }

  export async function profileExists(req,res){
    try{
      const userId=req.userId
       if (!userId) {
         return res.status(401).json({ message: "Unauthorized User" })
       }

       const existProfile=await redis.get(`profile:${userId}`)

       if(existProfile){
        return res.status(200).json({existingProfile:true})
       }

       const profileExists=await profileModel.findOne({userId})

       if(!profileExists){
        const userEmail=await userModel.findOne({_id:userId}).select("email")
        return res.status(200).json({email:userEmail.email,existingProfile:false})
       }

       return res.status(200).json({existingProfile:true})

    }catch(err){
      console.log(err)
      return res.status(500).json({ message: "Something went wrong" })
    }
  }

  export async function getProfile(req,res){
    try{
      const userId=req.userId
      if (!userId) {
         return res.status(401).json({ message: "Unauthorized User" })
      }

      const {fields}=req.query
      console.log(fields)

      const profile=await redis.get(`profile:${userId}`)
      if(profile){
        const profileData=JSON.parse(profile)
        
        const selectedfields=fields.split(",")

      const updatedFields = {}

      selectedfields.forEach((field) => {
      if (profileData[field] !== undefined) {
        updatedFields[field] = profileData[field]
      }
    }) 
    return res.status(200).json({profileData:updatedFields})
  }

  const selectedFields=fields.trim().split(",").join(" ")

  const response=await profileModel.findOne({userId}).select(selectedFields)
  if(!response){
      return res.status(404).json({message:"Didnt found profile"})   
  }

  await redis.set(`profile:${userId}`,JSON.stringify(response))
    return res.status(200).json({profileData:response})
    }catch(err){
      console.log(err)
      return res.status(500).json({ message: "Something went wrong" })
    }
  }