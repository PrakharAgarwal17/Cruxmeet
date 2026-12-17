import axios from "axios"
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { useNotification } from "../contexts/NotificationContext"
import Notification from "../components/Notification"
import { useNavigate } from "react-router-dom"
import socket from "../services/websocket.js"

function WaitingRoom() {
    const {roomCode}=useParams()
    const [roomName,setroomName]=useState('')
    const {addNotification,removeNotification}=useNotification()
    const [status,setStatus]=useState('')
    const navigate=useNavigate()

    const handleLeave=async ()=>{
        try{
            const response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/leaveWaitingRoom/${roomCode}`,{},{
                withCredentials:true
            })
            if(response.status===200){
              addNotification("Moving to Home Page",response.status,"singleTime")
              setStatus(response.status)
              setTimeout(()=>{
                   navigate("/home")
              },4000)
            }
        }catch(err){
            setStatus(err?.response?.status)
            addNotification('Cant find room Data',err?.response?.status,"singleTime")
        }
    }

    useEffect(()=>{
        async function getData(){
            try{
                const getRoomData=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/room/getRoomName/${roomCode}`,{
                    withCredentials:true
                })
                setroomName(getRoomData.data.name)
            }catch(err){
                setStatus(err?.response?.status)
                addNotification('Cant find room Data',err?.response?.status,"singleTime")
            }
        }
        getData()

    },[])

    useEffect(()=>{
         socket.connect()
         socket.emit("join-request",{
          roomCode:roomCode
         })

         const handleAccept=(data)=>{
          addNotification("Join Request Accepted Moving...",200,"singleTime")
          setStatus(200)
          setTimeout(()=>{
              navigate(`/room/${data.roomCode}`)
          },4000)
         }

         socket.on("req-Accepted",handleAccept)

         const handleReject=(data)=>{
          addNotification("Join request Rejected, Moving to home...",400,"singleTime")
          setStatus(400)
          setTimeout(()=>{
              navigate(`/home`)
          },4000)
         }

         socket.on("req-Rejected",handleReject)

         return ()=>{
          socket.off("req-Accepted",handleAccept)
          socket.off("req-Rejected",handleReject)
         }
    },[])

    useEffect(()=>{
        const timer=setTimeout(()=>{
             removeNotification("singleTime")
        },4000)
        return clearTimeout(timer)
    },[status])
  return (
    <div className="min-h-screen bg-[#0E0F11] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">

        {status && <Notification></Notification>}

        {/* Pulsing avatar */}
        <div className="relative w-20 h-20 mx-auto mb-6">
          <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-20 animate-ping"></span>
          <div className="relative w-20 h-20 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        </div>

        <h1 className="text-xl font-semibold text-white mb-2">Waiting to be let in</h1>
        <p className="text-sm text-zinc-400 mb-8">
          The host has been notified. You'll join automatically once they let you in.
        </p>

        {/* Room info card */}
        <div className="bg-[#161719] border border-zinc-800 rounded-2xl p-4 sm:p-5 mb-8">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-zinc-500">Room</p>
            <p className="text-sm text-zinc-200">{roomName}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-500">Room</p>
            <p className="text-sm font-mono text-zinc-300">{roomCode}</p>
          </div>
        </div>

        {/* Camera/mic preview check */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8">
          <div className="flex items-center gap-2 bg-[#161719] border border-zinc-800 rounded-full px-3.5 py-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-xs text-zinc-400">Camera ready</span>
          </div>
          <div className="flex items-center gap-2 bg-[#161719] border border-zinc-800 rounded-full px-3.5 py-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-xs text-zinc-400">Mic ready</span>
          </div>
        </div>

        {/* Cancel button */}
        <button className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors hover:cursor-pointer" onClick={handleLeave}>
          Leave waiting room
        </button>

      </div>
    </div>
  )
}

export default WaitingRoom
