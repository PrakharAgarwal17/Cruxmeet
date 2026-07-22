import { WebRTCContext } from "./WebRTCContext";
import socket from "../services/websocket";
import { useEffect, useState } from "react";

export default function WebRTCProvider({children}){
    const [localStream,setLocalStream]=useState(null)
    const [participants,setParticipants]=useState([])
    const [isSharing,setisSharing]=useState(false)
    const [isCalling,setisCalling]=useState(false)

    const userMedia=async ()=>{
        const stream=await navigator.mediaDevices.getUserMedia({
            video:true,
            audio:true
        })
        setLocalStream(stream)
    }

    const addParticipants=(socketId)=>{
        setParticipants(prev=>[...prev,{socketId,
            stream:null,
            video:true,
            audio:true,
            isSharing:false
        }
        ])
    }

    const updateParticipants=(socketId,stream)=>{
        setParticipants(prev=>prev.map(user=>user.socketId===socketId?{...user,stream}:user))
    }

    return (<WebRTCContext.Provider value={{localStream,participants,isSharing,isCalling,userMedia,addParticipants,updateParticipants}}>
        {children}
        </WebRTCContext.Provider>)
}