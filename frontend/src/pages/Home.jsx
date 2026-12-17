import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import NavBar from "../components/NavBar";
import axios from "axios"
import { useNotification } from "../contexts/NotificationContext";
import Notification from "../components/Notification";
import Markdown from "react-markdown";
import { usePopUp } from "../contexts/PopUpContext";
import PopUp from "../components/PopUp";

function Home() {
  const navigate = useNavigate()
  const { addNotification, removeNotification } = useNotification()
  const [roomData, setroomData] = useState([])
  const [summaryData,setsummaryData]=useState([])
  const [profileData,setprofileData]=useState(null)
  const [status, setStatus] = useState('')
  const {popUp,showPopUp}=usePopUp()

  useEffect(() => {
    const retrieveData = async () => {
      try {
        const recievedData = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/room/getAllRoom`, {
          withCredentials: true
        })
        if (recievedData.status === 200) {
          setroomData(recievedData.data.roomData)
        }
        const recievedSummary=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/summary/getAllSummary`,{
          withCredentials:true
        })
        if(recievedSummary.status===200){
          setsummaryData(recievedSummary.data.allSummary)
        }
        const recievedProfile=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/profile/getProfile?fields=firstName,image`,{
          withCredentials:true
        })
        if(recievedProfile.status===200){
          setprofileData(recievedProfile.data.profileData)
        }
      } catch (err) {
        const errStatus = err.response.status || 500
        setStatus(errStatus)
        addNotification("Something went wrong", errStatus, "singleTime")
      }
    }
    retrieveData()
  }, [])

  async function handleDeleteSummary(roomCode){
    try{
      console.log("Hey")
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/summary/deleteSummary/${roomCode}`,{
        withCredentials:true
      })
      setsummaryData((prev)=>prev.filter((p)=>{
        return p.roomCode !==roomCode
      }))
      addNotification("Deleted Successfully",200,"singleTime")
    }catch(err){
      const statusCode=err.response.status || 500
      const msg=err.response.data.message || "Something went wrong"
      addNotification(msg,statusCode,"singleTime")
    }
  }

  function displayPopUp(data){
    try{
         showPopUp(data.code,"removeRoom",data.roomName)
         setroomData((prev)=>prev.filter((element)=>element.code!=data.code))
    }catch(err){
      console.log("No Data Found")
    }
  }

  useEffect(()=>{
    console.log(profileData)
  },[profileData])

  async function handleRejoin(roomCode){
    try{
      const response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/joinRoom/${roomCode}`,{},{
        withCredentials:true
      })
      if(response.status===200){
        navigate(`/room/${roomCode}`)
      }
    }catch(err){
      console.log(err)
      addNotification(err.response.data.message,400,"singleTime")
    }
  }

  useEffect(() => {
    setTimeout(() => {
      removeNotification('singleTime')
    })
  }, [status])

  return (
    <div className="min-h-screen bg-[#0E0F11] px-4 py-8 pt-28 sm:px-6 sm:py-10 md:px-10 md:pt-32">
      <div className="max-w-5xl mx-auto">
        <NavBar></NavBar>
        {status && <Notification></Notification>}
        {popUp && <PopUp></PopUp>}
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8 sm:mb-10">
          <div className="flex items-center gap-4">
            <button className="relative w-15 h-15 rounded-full bg-zinc-800 border hover:cursor-pointer border-zinc-700 hover:border-zinc-500 flex items-center justify-center overflow-hidden transition-colors flex-shrink-0" onClick={()=>navigate("/profile",{
              state:{
                from:"home"
              }
            })}>
              {profileData?<img src={profileData.image} className="object-cover w-full h-full" alt="Profile Image" />:<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>}
            </button>
            <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">{profileData?`Hi, ${profileData.firstName }`:`Home`}</h1>
          </div>

          <div className="flex flex-col min-[420px]:flex-row sm:items-center gap-3 sm:gap-4">
            <button className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all duration-200 active:scale-95 text-white text-sm font-medium px-4 sm:px-6 py-3 rounded-2xl shadow-lg shadow-indigo-500/30"
              onClick={() => { navigate('/createRoom') }}>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Host New Meeting
            </button>

            <button className="flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 transition-all duration-200 active:scale-95 text-white text-sm font-medium px-4 sm:px-6 py-3 rounded-2xl" onClick={() => navigate('/joinRoom')}>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276L20 10V18H4V6L8.553 3.724 12 6" />
              </svg>
              Join Meeting
            </button>
          </div>
        </div>

        {/* Ongoing Meetings */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-5">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400"></span>
            </div>
            <p className="text-sm font-semibold text-zinc-300 tracking-wide">ONGOING MEETINGS</p>
            <span className="text-xs text-zinc-500">•</span>
            <span className="text-xs font-medium text-emerald-400">{roomData.length} LIVE</span>
          </div>

          <div className="space-y-4">

            {roomData.length === 0 ? <p className="text-sm font-semibold text-zinc-300 text-center p-10">Ongoing rooms Created By You can be seen here</p> : roomData.map((data, idx) => {
              let createdAt = new Date(data.startedAt)
              return <div key={idx} className="group bg-[#161719] border border-zinc-800 hover:border-zinc-600 rounded-3xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all duration-300 hover:shadow-2xl hover:shadow-black/50">
                <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                  <div className="relative w-14 h-12 bg-[#1C2521] border border-emerald-900/60 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:rotate-3">
                    <div className="flex gap-1">
                      <div className="w-4 h-4 rounded-full bg-emerald-900/70 border border-emerald-700"></div>
                      <div className="w-4 h-4 rounded-full bg-emerald-900/70 border border-emerald-700 -ml-2"></div>
                    </div>
                    <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-emerald-400/40 animate-pulse"></span>
                  </div>

                  <div className="min-w-0 transition-all duration-300">
                    <p className="text-[15px] font-medium text-white mb-1 group-hover:text-indigo-300 transition-colors break-words">{data.roomName}</p>
                    <p className="text-xs text-zinc-500 break-words">Created on: {createdAt.toLocaleString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })} • Code <span className="font-mono text-zinc-400">{data.code}</span></p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button className="bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:text-white flex gap-2 px-6 items-center py-2.5 rounded-2xl text-sm font-medium transition-all active:scale-95"
                  onClick={()=>handleRejoin(data.code)}>
                    Rejoin
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M7 7h10v10" />
                    </svg>
                  </button>
                  <button className="w-10 h-10 flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-zinc-900 rounded-2xl transition-all active:scale-95" onClick={()=>displayPopUp(data)}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            })}

          </div>
        </div>

        {/* Saved Summaries */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm font-semibold text-zinc-300 tracking-wide">SAVED SUMMARIES</p>
            <span className="text-xs bg-zinc-900 text-zinc-500 px-3.5 py-1 rounded-full">{summaryData.length}</span>
          </div>

         {summaryData.length===0?<p className="text-sm font-semibold text-zinc-300 text-center p-10">No Summaries Saved Yet</p>:
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {summaryData.map((item, i) => {
              const createdAt=new Date(item.createdAt)
              return (
              <div
                key={i}
                className="group bg-[#161719] text-left border border-zinc-800 hover:border-zinc-600 rounded-3xl p-6 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/50 cursor-pointer"
                style={{ animationDelay: `${i * 80}ms` }}
                onClick={()=>navigate(`/summary/${item.roomCode}`,{state:{
                  from:"home",
                  state:true
                }})}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-500/10 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="text-lg font-medium text-zinc-100">{item.Savedtitle}</p>
                  </div>

                  <button className="text-zinc-600 hover:cursor-pointer  hover:text-red-400 p-2 -mr-2 rounded-xl hover:bg-zinc-900 transition-all active:scale-90" onClick={(e)=>{
                    e.stopPropagation()
                    handleDeleteSummary(item.roomCode)}}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <div className="max-h-32 overflow-hidden m-5 relative">
                  <Markdown children={item.content} components={{
                      h1: ({ children }) => (
                        <h1 className="text-xl font-bold text-white mb-4">
                          {children}
                        </h1>
                      ),

                      h2: ({ children }) => (
                        <h2 className="text-lg font-bold text-white mb-3">
                          {children}
                        </h2>
                      ),

                      h3: ({ children }) => (
                        <h3 className="text-sm font-semibold text-white mb-3">
                          {children}
                        </h3>
                      ),

                      p: ({ children }) => (
                        <p className="text-zinc-300 mb-4">
                          {children}
                        </p>
                      ),

                      ul: ({ children }) => (
                        <ul className="list-disc ml-6 space-y-2 mb-4">
                          {children}
                        </ul>
                      ),

                      ol: ({ children }) => (
                        <ol className="list-decimal ml-6 space-y-2 mb-4">
                          {children}
                        </ol>
                      ),

                      li: ({ children }) => (
                        <li className="text-zinc-300">
                          {children}
                        </li>
                      ),

                      strong: ({ children }) => (
                        <strong className="text-white font-semibold">
                          {children}
                        </strong>
                      ),

                      hr: () => (
                        <hr className="border-white/10 my-5" />
                      ),
                   }}>
                  </Markdown>
                  </div>

                <div className="text-xs text-zinc-500 flex items-center gap-2">
                  <span>{createdAt.toLocaleString("en-IN",{
                    day:"numeric",
                    month:"long",
                    year:"numeric",
                  })}</span>
                  <span className="text-zinc-600">•</span>
                  <span>{createdAt.toLocaleString("en-IN",{
                    hour:"2-digit",
                    minute:"2-digit",
                    second:"2-digit"
                  })}</span>
                </div>
              </div>
            )})}
          </div>
      }
        </div>

      </div>
    </div>
  );
}

export default Home;
