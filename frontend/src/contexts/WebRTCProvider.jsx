import { WebRTCContext } from "./WebRTCContext";
import socket from "../services/websocket";
import { useEffect, useState } from "react";

export default function WebRTCProvider({children}){
    const [localStream,setLocalStream]=useState(null)
    const [participants,setParticipants]=useState([])
    const [isSharing,setisSharing]=useState(false)
    const [isCalling,setisCalling]=useState(false)

    const userMedia=async ()=>{
        console.log("here")
        const stream=await navigator.mediaDevices.getUserMedia({
            video:true,
            audio:true
        })
        setLocalStream(stream)
        return stream
    }

    const addParticipants=(socketId,userId)=>{
        setParticipants(prev=>{
        if(prev.some(p=>p.socketId===socketId))
            return prev;

            return [...prev,{socketId,
                userId,
                stream:null,
                video:true,
                audio:true,
                isSharing:false
            }];
        })
    }

    const removeParticipants=(socketId)=>{
        setParticipants(prev=>
            prev.filter((data)=>data.socketId!=socketId)
        )
    }

    const updateParticipantsMedia=(socketId,media)=>{
        setParticipants(prev=>prev.map(p=>p.socketId===socketId?{...p,...media}:p))
    }

    const updateYourMedia=(userId,media)=>{
        setParticipants(prev=>prev.map(p=>p.userId===userId?{...p,...media}:p))
    }

    const updateParticipants=(socketId,stream)=>{
        setParticipants(prev=>prev.map(user=>user.socketId===socketId?{...user,stream}:user))
    }

    return (<WebRTCContext.Provider value={{localStream,participants,isSharing,isCalling,userMedia,addParticipants,removeParticipants,updateParticipants,updateYourMedia,updateParticipantsMedia}}>
        {children}
        </WebRTCContext.Provider>)
}