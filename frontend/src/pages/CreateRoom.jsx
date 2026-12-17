import { useEffect, useState } from "react";
import { useNotification } from "../contexts/NotificationContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Notification from "../components/Notification";

function CreateRoom() {
    const [roomName,setroomName]=useState('')
    const {addNotification,removeNotification}=useNotification()
    const [status,setStatus]=useState('')

    const navigate=useNavigate()

    const handleSubmit=async (e)=>{
        try{
            e.preventDefault()
            const response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/createroom`,{roomName},{
                withCredentials:true
            })
            setStatus(response?.status)
            addNotification(response?.data?.message,response?.status,"singleTime")
            setTimeout(()=>{
                navigate(`/room/${response?.data?.roomCode}`)
            },4000)
        }catch(err){
            const status=err.response?.status || 500
            const msg=err.response?.data?.message||"Something went wrong"
            setStatus(status)
            addNotification(msg,status,"singleTime")
        }
    }

    useEffect(()=>{
        setTimeout(()=>{
           removeNotification("singleTime")
        },4000)
    },[status])

  return (
    <div className="min-h-screen bg-[#0E0F11] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
       {status&&<Notification></Notification>}
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-white">Create a room</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Give it a name — you'll get a code to share right after.
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#161719] border border-zinc-800 rounded-3xl p-5 sm:p-7 shadow-xl">
          <form className="space-y-5" onSubmit={handleSubmit}>

            {/* Room Name */}
            <div>
              <label htmlFor="roomName" className="block text-sm font-medium text-zinc-300 mb-1.5">
                Room name
              </label>
              <input
                id="roomName"
                type="text"
                name="roomName"
                value={roomName}
                onChange={(e)=>setroomName(e.target.value)}
                placeholder="Frontend Developer Interview"
                className="w-full bg-[#1D1E21] border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all text-white text-sm font-medium py-3 rounded-xl mt-2 active:scale-[0.98] shadow-lg shadow-indigo-500/20"
            >
              Create room
            </button>

          </form>
        </div>

        <p className="text-center text-xs text-zinc-500 mt-5">
          You'll get a room code to share once it's created.
        </p>
      </div>
    </div>
  );
}

export default CreateRoom;
