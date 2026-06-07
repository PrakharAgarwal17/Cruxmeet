import express from "express"
import { SignUp } from "../controller/auth.js"
import { SignIn } from "../controller/auth.js"
import { VerifyOtp } from "../controller/auth.js"
const router=express.Router()

router.post('/signup',SignUp)
router.post('/verifyotp',VerifyOtp)
router.post('/signin',SignIn)

export default router