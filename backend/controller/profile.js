import cloudinary from "../config/Cloudinary.js";
import profileModel from "../models/profileModel.js";

export async function createProfile(req, res) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ message: "User not found" });
    }
    const { firstName, lastName, bio, contact } = req.body;

    console.log(req.body)

    if (!firstName || !lastName || !bio || !contact) {
      return res.status(400).json({ message: "All fields must be filled" });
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
      lastName,
      bio,
      image: result.secure_url,
      contact,
    });

    if (!createProfile) {
      return res.status(400).json({ message: "Profile not created" });
    }

    return res.status(200).json({ message: "File created successfully" });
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
    const { firstName, lastName, bio, contact } = req.body

    const updateData={firstName,lastName,bio,contact}

    if (!firstName || !lastName || !bio || !contact) {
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
        { new: true, upsert: true })

      if (!updateUser) {
        return res.status(400).json({ message: "Cant update user" })
      }

      return res.status(200).json({ message: "Updated successfully" })

    }catch (err) {
      console.log(err)
      return res.status(500).json({ message: "Something went wrong" })
    }
  }