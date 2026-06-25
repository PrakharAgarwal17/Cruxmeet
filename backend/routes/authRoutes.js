import express from "express"
import { checkAuth, SignUp } from "../controller/auth.js"
import { SignIn } from "../controller/auth.js"
import { VerifyOtp } from "../controller/auth.js"
import { SignOut } from "../controller/auth.js"
import passport from "passport";
import {googleSuccess,googleFailure} from "../controller/auth.js";

const router=express.Router()

router.post('/signup',SignUp)
router.post('/verifyotp',VerifyOtp)
router.post('/signin',SignIn)
router.post('/signout',SignOut)

router.get("/google",passport.authenticate("google", {scope: ["profile", "email"],}));

router.get("/google/callback",passport.authenticate("google", {failureRedirect: "/api/auth/google/failure",}),googleSuccess);

router.get("/google/failure", googleFailure);

router.get("/check",checkAuth)

export default router