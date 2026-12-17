import { WebRTCContext } from "./WebRTCContext";
import socket from "../services/websocket";
import peer from "../services/peer";
import { useEffect, useState,useRef } from "react";

export default function WebRTCProvider({children}){
    const [localStream,setLocalStream]=useState(null)
    const [participants,setParticipants]=useState([])
    const [isSharing,setisSharing]=useState(false)
    const [screenStream,setscreenStream]=useState(null)
    const camTrackRef=useRef(null)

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

    const startScreenShare=async ()=>{
        if(!localStream) return
        const cam=localStream.getVideoTracks()[0]
        if(cam) camTrackRef.current=cam

        const display=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true})
        const screenTrack = display.getVideoTracks()[0]

        await peer.replaceVideoTrack(screenTrack)
        setscreenStream(display)
        setisSharing(true)
        socket.emit('screen-share',{
            enabled:true
        })
        screenTrack.onended=()=>{
            stopScreenShare()
        }
    }

    const stopScreenShare=async ()=>{
        screenStream?.getTracks().forEach((t)=>t.stop())
        const cam=camTrackRef.current
        try{
            if(cam?.readyState==="live") await peer.replaceVideoTrack(cam)
        }catch(err){
            console.warn("Could not restore camera track",err)
        }finally{
            setisSharing(false)
            setscreenStream(null)
            socket.emit("screen-share",{
                enabled:false
            })
        }
    }

    return (<WebRTCContext.Provider value={{localStream,participants,isSharing,screenStream,startScreenShare,stopScreenShare,userMedia,addParticipants,removeParticipants,updateParticipants,updateYourMedia,updateParticipantsMedia}}>
        {children}
        </WebRTCContext.Provider>)
}
