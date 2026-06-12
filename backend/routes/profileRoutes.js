import express from "express"
import { createProfile, updateProfile } from "../controller/profile.js"
import upload from "../middleware/Multer.js"
import isloggedIn from "../middleware/isloggedIn.js"

const router=express.Router()

router.post("/createProfile",isloggedIn,upload.single("image"),createProfile)
router.post("/updateProfile",isloggedIn,upload.single("image"),updateProfile)

export default router