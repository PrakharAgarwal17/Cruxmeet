import express from "express"
import isloggedIn from "../middleware/isloggedIn.js"
import upload from "../middleware/Multer.js"
import { createRoom, joinRoom,leaveRoom,removeRoom,acceptJoin,rejectJoin,getRoom, getRoomName, getAllRooms, leaveWaitingRoom,addTranscript,getTranscript } from "../controller/room.js"

const router=express.Router()

router.post("/createRoom",isloggedIn,createRoom)
router.post("/joinRoom/:roomCode",isloggedIn,joinRoom)
router.post("/leaveWaitingRoom/:roomCode",isloggedIn,leaveWaitingRoom)
router.post("/leaveRoom/:roomCode",isloggedIn,leaveRoom)
router.post("/removeRoom/:roomCode",isloggedIn,removeRoom)
router.post("/acceptJoin/:roomCode",isloggedIn,acceptJoin)
router.post("/rejectJoin/:roomCode",isloggedIn,rejectJoin)
router.get("/getRoom/:roomCode",isloggedIn,getRoom)
router.get("/getRoomName/:roomCode",isloggedIn,getRoomName)
router.get("/getAllRoom",isloggedIn,getAllRooms)
router.post("/addTranscript/:roomCode",isloggedIn,upload.single("audio"),addTranscript)
router.get("/getTranscript/:roomCode",isloggedIn,getTranscript)

export default router