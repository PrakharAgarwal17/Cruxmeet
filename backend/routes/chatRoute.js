import express from "express"
import isloggedIn from "../middleware/isloggedIn"
import { sendMsg,getMsg,deleteMsgs } from "../controller/chat"

const router=express.Router()

router.post("/sendMsg/:roomCode",isloggedIn,sendMsg)
router.get("/getMsg/:roomCode",isloggedIn,getMsg)
router.delete("/deleteMsg/:roomCode",isloggedIn,deleteMsgs)

export default router