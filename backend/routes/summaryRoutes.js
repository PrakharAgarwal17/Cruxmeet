import express from "express"
import isloggedIn from "../middleware/isloggedIn.js"
import { generateSummary, getAllSummary, saveSummary,getSummary,deleteSummary } from "../controller/summary.js"

const router=express.Router()

router.post("/generateSummary/:roomCode",isloggedIn,generateSummary)
router.post("/saveSummary/:roomCode",isloggedIn,saveSummary)
router.get("/getAllSummary",isloggedIn,getAllSummary)
router.get("/getSummary/:roomCode",isloggedIn,getSummary)
router.delete("/deleteSummary/:roomCode",isloggedIn,deleteSummary)

export default router