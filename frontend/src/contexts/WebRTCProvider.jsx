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
        let stream
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        } catch (videoError) {
            // A busy/denied camera should not prevent joining with audio.
            stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true })
        }
        setLocalStream(stream)
        return stream
    }

    const startCamera = async () => {
        const cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        const cameraTrack = cameraStream.getVideoTracks()[0]
        if (!cameraTrack) return null

        const currentTracks = (localStream?.getTracks() || []).filter((track) => track.kind !== "video" && track.readyState === "live")
        const nextStream = new MediaStream([...currentTracks, cameraTrack])
        if (!isSharing) await peer.replaceVideoTrack(cameraTrack)
        camTrackRef.current = cameraTrack
        setLocalStream(nextStream)
        return nextStream
    }

    const stopCamera = async () => {
        const cameraTrack = localStream?.getVideoTracks()[0]
        if (!cameraTrack) return
        if (!isSharing) await peer.replaceVideoTrack(null)
        const remainingTracks = localStream.getTracks().filter((track) => track !== cameraTrack)
        setLocalStream(new MediaStream(remainingTracks))
        cameraTrack.stop()
        if (camTrackRef.current === cameraTrack) camTrackRef.current = null
    }

    const addParticipants=(socketId,userId,video=true)=>{
        setParticipants(prev=>{
        if(prev.some(p=>p.socketId===socketId))
            return prev;

        const filtered = prev.filter(p => 
            p.userId !== userId
        )

            return [...filtered,{socketId,
                userId,
                stream:null,
                video:video !== false,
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
            else await peer.replaceVideoTrack(null)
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

    return (<WebRTCContext.Provider value={{localStream,participants,isSharing,screenStream,startScreenShare,stopScreenShare,userMedia,startCamera,stopCamera,addParticipants,removeParticipants,updateParticipants,updateYourMedia,updateParticipantsMedia}}>
        {children}
        </WebRTCContext.Provider>)
}
