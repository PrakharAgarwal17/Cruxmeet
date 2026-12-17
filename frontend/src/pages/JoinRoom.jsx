import axios from 'axios'
import { useEffect, useState } from 'react'
import Notification from '../components/Notification'
import { useNotification } from '../contexts/NotificationContext'
import { useNavigate } from 'react-router-dom'

function JoinRoom() {
    
    const [roomCode,setroomCode]=useState('')
    const {addNotification,removeNotification}=useNotification()
    const [status,setStatus]=useState('')
    const navigate=useNavigate()

    async function handleSubmit(e){
        try{
            e.preventDefault()
            const response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/joinRoom/${roomCode}`,{},{
                withCredentials:true
            }
        )
        setStatus(200)
        addNotification("Moving to Waiting Room",response?.status,"singleTime")
        setTimeout(()=>{
            navigate(`/waiting/${roomCode}`)
        },4000)
        }
        catch(err){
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

        {status && <Notification></Notification>}

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-white">Join a room</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Enter the code shared by the host to join the room.
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#161719] border border-zinc-800 rounded-3xl p-5 sm:p-7 shadow-xl">
          <form className="space-y-5" onSubmit={handleSubmit}>

            {/* Room Code */}
            <div>
              <label htmlFor="roomCode" className="block text-sm font-medium text-zinc-300 mb-1.5">
                Room code
              </label>
              <input
                id="roomCode"
                type="text"
                name="roomCode"
                maxLength={6}
                value={roomCode}
                onChange={(e)=>setroomCode(e.target.value)}
                placeholder="123456"
                className="w-full bg-[#1D1E21] border border-zinc-700 rounded-xl px-3.5 py-3 text-center text-lg font-mono tracking-[0.3em] uppercase text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all text-white text-sm font-medium py-3 rounded-xl mt-2 active:scale-[0.98] shadow-lg shadow-indigo-500/20"
            >
              Join room
            </button>

          </form>
        </div>

        <p className="text-center text-xs text-zinc-500 mt-5">
          Don't have a code? Ask the host to share it with you.
        </p>
      </div>
    </div>
  )
}

export default JoinRoom
