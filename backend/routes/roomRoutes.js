import express from "express"
import isloggedIn from "../middleware/isloggedIn"
import { createRoom, joinRoom,leaveRoom,removeRoom,acceptJoin,rejectJoin } from "../controller/room"

const router=express.Router()

router.post("/createRoom",isloggedIn,createRoom)
router.post("/joinRoom",isloggedIn,joinRoom)
router.post("/leaveRoom",isloggedIn,leaveRoom)
router.post("/removeRoom",isloggedIn,removeRoom)
router.post("/acceptJoin/:roomCode",isloggedIn,acceptJoin)
router.post("/rejectJoin/:roomCode",isloggedIn,rejectJoin)

export default router