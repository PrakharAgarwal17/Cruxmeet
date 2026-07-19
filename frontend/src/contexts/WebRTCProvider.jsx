import { WebRTCContext } from "./WebRTCContext";
import socket from "../services/websocket";
import { useEffect, useState } from "react";

export default function WebRTCProvider(){
    const [localStream,setLocalStream]=useState(null)
    const [participants,setParticipants]=useState([])
    const [isMicOn,setisMicOn]=useState(true)
    const [isVidoOn,setisVideoOn]=useState(true)
    const [isSharing,setisSharing]=useState(false)
    const [isCalling,setisCalling]=useState(false)

    
}