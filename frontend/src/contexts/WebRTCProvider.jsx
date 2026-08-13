import { WebRTCContext } from "./WebRTCContext";
import socket from "../services/websocket";
import { useEffect, useState } from "react";

export default function WebRTCProvider({children}){
    const [localStream,setLocalStream]=useState(null)
    const [participants,setParticipants]=useState([])
    const [isSharing,setisSharing]=useState(false)
    const [isCalling,setisCalling]=useState(false)

    const userMedia=async ()=>{
        if(localStream){

            const live = localStream.getTracks().some((t) => t.readyState === "live")
            if (live) return localStream
            localStream.getTracks().forEach((t) => t.stop())
            setLocalStream(null)
        }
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

        const filtered = prev.filter(p => 
            p.userId !== userId
        )

            return [...filtered,{socketId,
                userId,
                stream:null,
                video:true,
                audio:true,
                isSharing:false
            }];
        })
    }

    const removeParticipants=(socketId,userId)=>{
        setParticipants(prev=>
            prev.filter((p) => {
                if (socketId && p.socketId === socketId) return false
                if (userId != null && p.userId===userId) return false
                return true
            })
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