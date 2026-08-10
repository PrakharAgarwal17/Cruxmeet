import express from "express"
import isloggedIn from "../middleware/isloggedIn.js"
import { generateSummary, getAllSummary, saveSummary } from "../controller/summary.js"

const router=express.Router()

router.post("/generateSummary/:roomCode",isloggedIn,generateSummary)
router.post("/saveSummary/:roomCode",isloggedIn,saveSummary)
router.get("/getAllSummary/:roomCode",isloggedIn,getAllSummary)

export default router