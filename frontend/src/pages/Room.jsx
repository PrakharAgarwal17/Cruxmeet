import axios from "axios"
import { useState, useEffect, useRef } from "react"
import { useParams,useNavigate } from "react-router-dom"
import Notification from "../components/Notification"
import { useNotification } from "../contexts/NotificationContext"
import socket from "../services/websocket.js"
import { useRTC } from "../contexts/WebRTCContext.jsx"
import peer from "../services/peer.js"
import VideoCard from "../components/VideoCard.jsx"
import TranscriptProvider from "../contexts/TranscriptProvider.jsx"
import { useTranscript } from "../contexts/TranscriptContext.jsx"

function Room() {
  const [roomData, setroomData] = useState({
    members: [],
    joinRequests: []
  })
  const [MicOn,setMicOn]=useState(false)
  const [VideoOn,setVideoOn]=useState(false)
  const [sharingParticipants,setSharingParticipants]=useState({})
  const [profile, setProfiles] = useState([])
  const [myUserId,setmyUserId]=useState(null)
  const [joinedAt,setjoinedAt]=useState(null)
  const [startedAt,setstartetAt]=useState(null)
  const [msg, setMsg] = useState("")
  const [allMessage,setallMessages]=useState([])
  const [status, setStatus] = useState('')
  const { roomCode } = useParams()
  const { addNotification, removeNotification } = useNotification()
  const {localStream,participants,userMedia,startCamera,stopCamera,isSharing,screenStream,startScreenShare,stopScreenShare,addParticipants,updateParticipants,removeParticipants,updateYourMedia,updateParticipantsMedia}=useRTC()
  const navigate=useNavigate()

  const localStreamRef=useRef()
  const profileRef=useRef()
  const recorderRef=useRef(null)
  const joinedRoomRef=useRef(null)

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(roomCode)
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(()=>{
      async function getuserMedia(){
        try{
          await userMedia()
        }catch(err){
          console.warn("Camera not available",err.message)
        }
      }
      getuserMedia()
  },[])

  useEffect(()=>{
      localStreamRef.current=localStream
      if (!localStream) return

      const videoTrack = localStream.getVideoTracks()[0]
      const enabled = Boolean(videoTrack?.enabled && videoTrack.readyState === "live")
      setVideoOn(enabled)
      if (socket.connected && joinedRoomRef.current === roomCode) {
        socket.emit("video-media-change", { enabled })
      }
  },[localStream,roomCode])

  useEffect(()=>{
    const handleRejoin=()=>{
      sessionStorage.setItem("rejoin",roomCode)
          socket.emit("left-room",{
            roomCode,
      })
    }
    window.addEventListener("beforeunload",handleRejoin)

    return () => {
       window.removeEventListener("beforeunload", handleRejoin);
      };
  },[localStream])

  useEffect(() => {
    const getRoomData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/room/getRoom/${roomCode}`, {
          withCredentials: true
        })

        const chat=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/chat/getMsg/${roomCode}`,{
          withCredentials:true
        })

        if (response.status === 200 ) {
          setStatus(200)
          addNotification("Successfully Joined room", 200, "singleTime")
          const rooms = response.data?.roomData || []
          const You = response.data?.currentUser
          const profiles = response.data.profileData
          const updatedProfiles = profiles.map((profile) => {
            return {
              ...profile,
              isYou: profile.userId === You,
              isOwner: profile.userId === rooms.userId
            }
          })
          const userExists=rooms.members.find((memberId)=>{
              return memberId===You
          })

          if(!userExists){
            addNotification("You are not a member of the room", 200, "singleTime")
            setStatus(200)
            navigate(`/waiting/${roomCode}`)
          }

          const members = rooms.members.map((memberId) => {
            return updatedProfiles.find((profile) => profile.userId === memberId)
          })

          const joinRequests = rooms.requestJoin.map((requestId) => {
            return updatedProfiles.find((profile) => profile.userId === requestId)
          })

          const updatedRoom = {
            ...rooms,
            members,
            joinRequests
          }
          setmyUserId(You)
          setroomData(updatedRoom)
          setProfiles(updatedProfiles)
          setstartetAt(response.data.roomData.startedAt)
          setjoinedAt(Date.now())
          if(chat.status===200){
            if(chat.data.length!==0){
              const updatedChat=chat.data.chatData.map((message)=>{
                const data=updatedProfiles.find((profile)=>profile.userId===message.userId)
              return{
                msg:message?.message,
                userId:message?.userId,
                userName:`${data?.firstName} ${data?.lastName}`,
                isYou:data?.isYou,
                image:data?.image
              }
            })
            setallMessages(updatedChat)
          }
        }
        }
      } catch (err) {
        console.log(err.response?.data?.message)
        if(err.status===404){
          navigate(-1)
        }

        addNotification(err.response?.data?.message, err?.status, "singleTime")
      }
    }
    getRoomData()
  }, [])

  useEffect(()=>{
    profileRef.current=profile
    console.log(profileRef.current)
  },[profile])

  useEffect(()=>{
    console.log(roomData)
  },[roomData])

  const handleAcceptReq = async (enteredUser) => {
    try {
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/acceptJoin/${roomCode}`, { enteredUser }, {
        withCredentials: true
      })
      setroomData((prev) => ({
        ...prev,
        joinRequests: prev.joinRequests.filter((req) => req.userId !== enteredUser)
      }))
      
      socket.emit("join-accepted", {
        userId: enteredUser,
        roomCode: roomCode
      })
      
    } catch (err) {
      console.log(err.response.data.message)
      addNotification(err.response.data.message, err.response.status, "singleTime")
    }
  }
  
  const handleRejectReq = async (enteredUser) => {
    try {
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/rejectJoin/${roomCode}`, { enteredUser }, {
        withCredentials: true
      })
      
      setroomData((prev) => ({
        ...prev,
        joinRequests: prev.joinRequests.filter((req) => req.userId !== enteredUser)
      }))

      socket.emit("join-rejected", {
        userId: enteredUser
      })
      
    } catch (err) {
      addNotification(err.response.data.message, err.response.status, "singleTime")
      setStatus(err.response?.status)
    }
  }

  const handleLeave = async () => {
  try {
    const leaveRoom = await axios.post(
      `${import.meta.env.VITE_BACKEND_URL}/api/room/leaveRoom/${roomCode}`,
      {},
      { withCredentials: true }
    )

    if (leaveRoom.status !== 200) return

    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      await new Promise((resolve) => {
        const rec = recorderRef.current
        rec.addEventListener("stop", resolve, { once: true })
        rec.stop()
      })
    }

    await stopScreenShare()
    localStream?.getTracks()?.forEach((t) => t.stop())
    localStreamRef.current = null

    socket.emit("left-room", { roomCode })

    navigate(`/summary/${roomCode}`, {
      replace: true,
      state: {
        state: true,
        roomName: roomData.roomName,
        roomCode,
        participants: profile.length,
        duration: Date.now() - (joinedAt || Date.now()),
        startedAt:startedAt
      },
    })
  } catch (err) {
    addNotification(
      err.response?.data?.message,
      err.response?.status,
      "singleTime"
    )
  }
}
  
  
  useEffect(() => {
    const joinRoom = () => {
      const videoTrack = localStreamRef.current?.getVideoTracks()[0]
      socket.emit("joinRoom", {
        roomCode,
        video: Boolean(videoTrack?.enabled && videoTrack.readyState === "live")
      })
      joinedRoomRef.current = roomCode
    }

    socket.on("connect", joinRoom)

    const handleUserJoined=async (data) => {
      const userData = profileRef.current.find((element) => element.userId === data.userId)
      console.log("userData ",userData)
      if(!userData) return
      addNotification(`${userData.firstName} ${userData.lastName} joined the room`, 200, "singleTime")
      setStatus(200)
    }

    socket.on("userJoined",async data=>{
      await handleUserJoined(data);
      console.log("UserJoined")
      setProfiles((prev)=>{
        if (prev.some((p) => String(p.userId) === String(data.userId))) {
      return prev
    }
    return [...prev,{
      userId: data.userId,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,isYou: false,
      isOwner: false
    }]
    })

      setroomData((prev)=>{
        if(prev.members.some((m)=>m.userId===data.userId)){
          return prev
        }
        return {
          ...prev,
          members:[
            ...prev.members,{
              userId: data.userId,
              firstName: data.firstName,
              lastName: data.lastName,
              image: data.image,
              isYou: false,
            }
          ]
        }
      })

      addParticipants(data.socketId,data.userId,data.video)
      if (!peer.peers.has(data.socketId)) {
          await peer.createPeer(data.socketId,(remoteStream) => {
              updateParticipants(data.socketId, remoteStream);
          });
      }

      let stream = localStreamRef.current;
      if (!stream) {
          try { stream = await userMedia(); }
          catch (err) { console.warn("Local media unavailable; joining without media:", err.message); }
      }
      if (stream) await peer.sendStream(data.socketId,stream)
      const offer=await peer.getOffer(data.socketId)
      socket.emit("user-call",{
        to:data.socketId,
        offer
      })
    })

    socket.on("incoming-call",async (data)=>{
        addParticipants(data.from,data.userId,data.video)
        console.log('incoming')
        if (!peer.peers.has(data.from)) {
          await peer.createPeer(data.from,(remoteStream) => {
              updateParticipants(data.from, remoteStream);
          });
      }

        let stream = localStreamRef.current;
        try {
          if (!stream) {
             stream = await userMedia()
          }
          if (stream) {
            await peer.sendStream(data.from, stream)
          }
        } catch (err) {
            console.warn("Local media failed, continuing without camera:", err.message)
        }
        const ans=await peer.getAnswer(data.from,data.offer)
        socket.emit("call-accepted",{
          to:data.from,
          ans
        })
    })

    socket.on("call-accepted",async (data)=>{
        await peer.setRemoteDescription(data.from,data.ans)
    })

    socket.on("peer-negotiation-needed",async(data)=>{
      const ans=await peer.getAnswer(data.from,data.offer)
      socket.emit("peer-negotiation-done",{
        ans,to:data.from
      })
    })

    socket.on("peer-negotiation-done",async(data)=>{
      await peer.setRemoteDescription(data.from,data.ans)
    })

    socket.on("ice-candidate",async (data)=>{
          await peer.addIceCandidate(data.from,data.candidate)
    })

    socket.on("mic-media-change",(data)=>{
      updateParticipantsMedia(data.socketId,{
        audio:data.enabled
      })
    })

    socket.on("video-media-change",(data)=>{
      updateParticipantsMedia(data.socketId,{
        video:data.enabled
      })
    })

    socket.on("screen-share",(data)=>{
      setSharingParticipants((prev)=>{
        if(data.enabled) return {...prev,[data.socketId]:true}
        const next={...prev}
        delete next[data.socketId]
        return next
      })
    })

    socket.on("left-room",(data)=>{
      removeParticipants(data.socketId,data.userId)
      setSharingParticipants((prev)=>{
        const next={...prev}
        delete next[data.socketId]
        return next
      })
      const pc=peer.peers.get(data.socketId)
      if(pc){
        pc.close()
        peer.peers.delete(data.socketId)
      }
    })

    const handleNewJoinReq=(data) => {
      const sentReq = data.userData
      setroomData((prev => ({
        ...prev,
        joinRequests: [...prev.joinRequests, sentReq]
      })))
      addNotification(`${sentReq.firstName} ${sentReq.lastName} sent request to join`, 200, "singleTime")
      setStatus(200)
    }

    socket.on("new-joinRequest",handleNewJoinReq )

    const handleRecieveMsg=(data)=>{
      const UserProfile=profileRef.current.find((profiles)=>profiles.userId===data.userId)
      if(!UserProfile){
        addNotification("Didnt found Profile",404,"singleTime")
        setStatus(404)
        return
      }
      setallMessages((prev)=>[...prev,{
        msg:data.msg,
        image:UserProfile.image,
        userId:data.userId,
        userName:`${UserProfile.firstName} ${UserProfile.lastName}`,
      }])
    }

    socket.on("recieve-msg",handleRecieveMsg)

    if (socket.connected) {
      joinRoom()
    } else {
      socket.connect()
    }

    return ()=>{
      socket.off("connect", joinRoom)
      if (joinedRoomRef.current === roomCode) joinedRoomRef.current=null
      socket.off("incoming-call")
      socket.off("peer-negotiation-needed")
      socket.off("peer-negotiation-done")
      socket.off("ice-candidate");
      socket.off("call-accepted")
      socket.off("mic-media-change")
      socket.off("video-media-change")
      socket.off("screen-share")
      socket.off("userJoined")
      socket.off("new-joinRequest",handleNewJoinReq)
      socket.off("recieve-msg",handleRecieveMsg)
    }

  }, [roomCode])

  async function sendMsg(e){
      try{
        e.preventDefault() 
        const user=profileRef.current.find((profiles)=>profiles.isYou===true)
        setallMessages((prev)=>[...prev,{
          msg:msg,
          userId:user.userId,
          image:user.image,
          userName:`${user.firstName} ${user.lastName}`,
          isYou:user.isYou
        }])

        socket.emit("sent-msg",{
          message:msg,
          userId:user.userId,
          roomCode:roomCode,
        })

        setMsg('')

        await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/chat/sendMsg/${roomCode}`,{
            message:msg
        },{
          withCredentials:true
        })
      }catch(err){
        addNotification(err.response?.data?.message, err.response.status, "singleTime")
      }
  }

  const requestMic=async ()=>{
    try{
      if(navigator.permissions){
        const status=await navigator.permissions.query({name:"microphone"})
        if(status.state==="denied"){
          addNotification("Mic Blocked",404,"singleTime")
          return null;
        }
        const stream=await userMedia()
        return stream
      }

    }catch(err){
      console.log(err)
      return null
    }
  }


  const handleMic=async ()=>{
    try{
      if(!localStream){
        const stream=await requestMic()
        if(!stream) return stream
        for(const [socketId] of peer.peers){
          await peer.sendStream(socketId,stream)
        }
        setMicOn(true)
        socket.emit("mic-media-change", { enabled: true })
        return
      }
      const track=localStream.getAudioTracks()[0]
      if (!track) return
      track.enabled=!track.enabled
      setMicOn(track.enabled)
      updateYourMedia(myUserId,{
        audio:track.enabled
      })
      socket.emit("mic-media-change",{
        enabled:track.enabled
      })
    }catch(err){
      console.log(err)
      addNotification("Error in Opening Mic",404,"singleTime")
    }
  }

  const handleVideo=async()=>{
    try{
      const track=localStream?.getVideoTracks()[0]
      if(track?.readyState === "live"){
        await stopCamera()
        setVideoOn(false)
        socket.emit("video-media-change",{enabled:false})
        return
      }

      const stream=await startCamera()
      if(!stream) return
      setVideoOn(true)
      socket.emit("video-media-change",{enabled:true})
    }catch(err){
      console.log(err)
      addNotification("Error in Opening Camera",404,"singleTime")
    }
  }

  useEffect(() => {
    function checkStatus(){

      if (!localStream) return
      
      const audioTrack = localStream.getAudioTracks()[0]
      const videoTrack = localStream.getVideoTracks()[0]
      
      if (audioTrack) setMicOn(audioTrack.enabled)   
      if (videoTrack) setVideoOn(videoTrack.enabled)
    }
    checkStatus()
  }, [localStream])

  useEffect(() => {
    setTimeout(() => {
      removeNotification("singleTime")
    }, 4000)
  }, [status])

  const me=profile.find((p)=>p.isYou)
  const myName = me ? `${me.firstName} ${me.lastName}` : "You"

  const myPreview = screenStream
  const sharedParticipant = isSharing ? null : participants.find((p) => sharingParticipants[p.socketId])
  const sharedStream = isSharing ? screenStream : sharedParticipant?.stream
  const sharedName = isSharing ? myName : profile.find((p) => String(p.userId) === String(sharedParticipant?.userId))?.firstName || "Screen share"
  const hasScreenShare = Boolean(sharedStream)
  const otherParticipantCards = participants
    .filter((p) => p.socketId !== sharedParticipant?.socketId)
    .map((p) => {
      const user = profile.find((u) => String(u.userId) === String(p.userId))
      if (user?.isYou || String(p.userId) === String(myUserId)) return null
      return <VideoCard key={p.socketId}
        stream={p?.stream}
        name={user ? `${user.firstName} ${user.lastName}` : "Connecting..."}
        profilePhoto={user?.image}
        isYou={false}
        Mic={p?.audio}
        Video={p?.video}
        isScreenShare={Boolean(sharingParticipants[p.socketId])}
        className={hasScreenShare ? "w-36 shrink-0 sm:w-44 lg:w-full" : ""}
      />
    })

useEffect(()=>{
    if(!localStream||!roomCode) return

    const track=localStream.getAudioTracks()[0]
    if(!track|| track.readyState!=="live") return

    const audioOnly=new MediaStream([track])
    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
    ? "audio/webm;codecs=opus"
    : "audio/webm"

    const chunks=[]
    let recorder
    try{
      recorder=new MediaRecorder(audioOnly,{mimeType:mime})
      recorderRef.current=recorder
    }catch(err){
      console.log(err)
    }

    recorder.ondataavailable=(e)=>{
      if(e.data?.size) chunks.push(e.data)
    }

    recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: mime })
        if (blob.size < 2000) return
          const form = new FormData()
          form.append("audio", blob, "chunk.webm")
          form.append("userName", myName)
          try {
            await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/addTranscript/${roomCode}`,form,{ withCredentials: true })
          } catch (err) {
            console.warn(err.response?.data || err.message)
          }
        }

        recorder.start(5000)

        return () => {
        if (recorder?.state !== "inactive") {
        try { recorder.stop() } catch (_) {}
        }
        recorderRef.current = null
        }
},[localStream,myName,roomCode])

  return (
    <TranscriptProvider roomCode={roomCode} userName={myName} userId={me?.userId} enabled={roomCode?true:false}>

   
    <div className="h-[100dvh] min-h-[420px] w-full bg-[#0E0F11] relative overflow-hidden">

      <input type="radio" name="panel" id="panel-none" className="hidden peer/none" />
      <input type="radio" name="panel" id="panel-chat" className="hidden peer/chat" />
      <input type="radio" name="panel" id="panel-members" className="hidden peer/members" />
      <input type="radio" name="panel" id="panel-requests" className="hidden peer/requests" />


      {status && <Notification />}
      {hasScreenShare ? (
        <div className="absolute inset-0 flex flex-col lg:flex-row gap-3 p-3 pt-16 pb-24 sm:p-4 sm:pt-16 sm:pb-24">
          <div className="min-h-0 min-w-0 flex-1">
            <VideoCard
              stream={sharedStream}
              name={sharedName}
              isYou={isSharing}
              isScreenShare={true}
              className="h-full w-full min-h-[180px] lg:min-h-0"
            />
          </div>
          <div className="flex shrink-0 gap-2 overflow-x-auto pb-1 lg:w-56 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pb-0 lg:pr-12 xl:w-72">
            <VideoCard
                stream={localStream}
                name="You"
                Mic={MicOn}
                Video={VideoOn}
                isYou={true}
                profilePhoto={me?.image}
                className="w-36 shrink-0 sm:w-44 lg:w-full"
              />
            {otherParticipantCards}
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 grid auto-rows-fr grid-cols-1 gap-3 overflow-y-auto p-3 pt-16 pb-24 sm:grid-cols-2 sm:p-4 sm:pt-16 sm:pb-24 lg:grid-cols-3 xl:grid-cols-4">
          <VideoCard
              stream={localStream}
              name="You"
              Mic={MicOn}
              Video={VideoOn}
              isYou={true}
              profilePhoto={me?.image}
            />
          {myPreview && (
            <VideoCard
              stream={myPreview}
              name="You"
              Mic={MicOn}
              Video={VideoOn}
              isYou={true}
              isScreenShare={isSharing}
              profilePhoto={me?.image}
            />
          )}
          {otherParticipantCards}
        </div>
      )}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-3 py-3 sm:px-5 sm:py-4">
        <div className="flex items-center gap-3 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full pl-3 pr-4 py-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
          </span>
          <p className="text-sm font-medium text-white">{roomData.roomName}</p>
        </div>

        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full px-3 py-1.5">
          <span className="text-xs text-zinc-500">Code</span>
          <span className="text-xs font-mono text-zinc-300">{roomCode}</span>
          <button className="hover:cursor-pointer" onClick={handleCopy}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="absolute top-16 -translate-y-0 right-2 flex flex-col gap-2 z-30 sm:top-1/2 sm:-translate-y-1/2 sm:right-5 sm:gap-2.5">

        <label htmlFor="panel-chat" className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 backdrop-blur-xl border bg-black/40 border-white/10 text-zinc-300 hover:bg-black/60 hover:text-white peer-checked/chat:bg-indigo-500 peer-checked/chat:border-indigo-400 peer-checked/chat:text-white peer-checked/chat:shadow-lg peer-checked/chat:shadow-indigo-500/30">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8-1.06 0-2.077-.16-3.02-.457L3 21l1.5-4.5A7.94 7.94 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </label>

        <label htmlFor="panel-members" className="relative w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 backdrop-blur-xl border bg-black/40 border-white/10 text-zinc-300 hover:bg-black/60 hover:text-white peer-checked/members:bg-indigo-500 peer-checked/members:border-indigo-400 peer-checked/members:text-white peer-checked/members:shadow-lg peer-checked/members:shadow-indigo-500/30">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m5-3a4 4 0 100-8 4 4 0 000 8zm6 3a4 4 0 00-3-3.87" />
          </svg>
        </label>

        <label htmlFor="panel-requests" className="relative w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 backdrop-blur-xl border bg-black/40 border-white/10 text-zinc-300 hover:bg-black/60 hover:text-white peer-checked/requests:bg-indigo-500 peer-checked/requests:border-indigo-400 peer-checked/requests:text-white peer-checked/requests:shadow-lg peer-checked/requests:shadow-indigo-500/30">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-semibold flex items-center justify-center border-2 border-[#0E0F11]">{roomData.joinRequests.length}</span>
        </label>

      </div>

      <div className="absolute bottom-0 left-0 right-0 flex flex-wrap items-center justify-center gap-1 px-2 py-3 sm:gap-3 sm:px-4 sm:py-5">
        <button className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full hover:cursor-pointer backdrop-blur-xl hover:border-white/40 border border-white/10 flex items-center justify-center transition-colors ${MicOn?"bg-black/40":"bg-red-500/90"}`} onClick={()=>handleMic()}>
          <svg xmlns="http://www.w3.org/2000/svg" className="w-[18px] h-[18px] text-zinc-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-2z" />
          </svg>
        </button>
        <button className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full hover:cursor-pointer bg-black/40 backdrop-blur-xl hover:border-white/40 border border-white/10 flex items-center justify-center transition-colors ${VideoOn?"bg-black/40":"bg-red-500/90"}`} onClick={()=>handleVideo()}>
          <svg xmlns="http://www.w3.org/2000/svg" className="w-[18px] h-[18px] text-zinc-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </button>
        <button className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full hover:cursor-pointer bg-black/40 backdrop-blur-xl hover:border-white/40 border border-white/10 flex items-center justify-center transition-colors ${isSharing?"bg-black/40":"bg-red-500/90"}`}  onClick={async ()=>{
          try{
            if(isSharing) await stopScreenShare()
            else await startScreenShare()
          }catch(_){}
        }}>
          <svg xmlns="http://www.w3.org/2000/svg" className="w-[18px] h-[18px] text-zinc-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10l-4-4m4 4l4-4m4-6v10m0-10l4 4m-4-4l-4 4" />
          </svg>
        </button>
        <CaptionsUI />
        <button className="group relative bg-rose-500/90 hover:bg-rose-500 active:scale-[0.97] transition-all duration-200 text-white text-xs sm:text-sm font-medium px-3 sm:px-6 py-2.5 rounded-full sm:ml-2 flex items-center gap-1.5 sm:gap-2 shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40 border border-rose-400/30"
            onClick={()=>handleLeave()}>
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-full"></span>
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 5.25L20.25 18.75M6.5 8.5c1-1.5 2.8-2.5 5.5-2.5s4.5 1 5.5 2.5m-9 4c.7-.8 1.9-1.3 3.5-1.3s2.8.5 3.5 1.3m-5.7 3.8a2 2 0 002.4 0" />
        </svg>
        <span className="hidden sm:inline">End meeting</span>
        </button>
      </div>

      <label htmlFor="panel-none" className="hidden peer-checked/chat:block peer-checked/members:block peer-checked/requests:block fixed inset-0 bg-black/30 backdrop-blur-[2px] z-40"></label>

      <div className="hidden peer-checked/chat:flex fixed top-0 right-0 h-full w-full sm:w-[380px] z-50 p-0 sm:p-3 flex-col">
        <div className="h-full sm:h-[calc(100%-24px)] sm:my-3 bg-[#161719]/95 backdrop-blur-2xl border border-white/10 sm:rounded-2xl flex flex-col shadow-2xl">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 shrink-0">
            <p className="text-sm font-medium text-white">Chat</p>
            <label htmlFor="panel-none" className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </label>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {allMessage.map((data, idx) => {
  return (
    <div key={idx} className={`flex mb-4 ${data.isYou ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[75%]">

        <div className={`flex items-center gap-2 mb-1 ${data.isYou ? "justify-end" : "justify-start"}`}>
          {!data.isYou && (
            <img src={data.image} alt="" className="w-6 h-6 rounded-full object-cover"/>
          )}

          <p className="text-xs text-zinc-400">
            {data.isYou ? "You" : data.userName}
          </p>

          {data.isYou && (
            <img src={data.image} alt="" className="w-6 h-6 rounded-full object-cover"
            />
          )}
        </div>

        <div
          className={`px-3 py-2 rounded-2xl break-words ${
            data.isYou
              ? "bg-indigo-500 text-white rounded-br-sm"
              : "bg-zinc-800 text-zinc-100 rounded-bl-sm"
          }`}
        >
          {data.msg}
        </div>
      </div>
    </div>
  );
})}
          </div>
          <form onSubmit={(e)=>sendMsg(e)}>
          <div className="px-3 py-3 border-t border-white/10 flex items-center gap-2 shrink-0">
            <input type="text" value={msg} onChange={(e)=>setMsg(e.target.value)} placeholder="Type a message" className="flex-1 bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" />
            <button className="w-9 h-9 rounded-lg bg-indigo-500 hover:bg-indigo-400 flex items-center justify-center transition-colors shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 12h15m0 0l-6-6m6 6l-6 6"
                />
              </svg>
            </button>
          </div>
          </form>
        </div>
      </div>

      <div className="hidden peer-checked/members:flex fixed top-0 right-0 h-full w-full sm:w-[380px] z-50 p-0 sm:p-3 flex-col">
        <div className="h-full sm:h-[calc(100%-24px)] sm:my-3 bg-[#161719]/95 backdrop-blur-2xl border border-white/10 sm:rounded-2xl flex flex-col shadow-2xl">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 shrink-0">
            <p className="text-sm font-medium text-white">Current members</p>
            <label htmlFor="panel-none" className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </label>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-1">
            {roomData.members.map((data, idx) => {
              return <div key={idx}>
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-800 flex items-center justify-center">
                      <img
                        src={data.image}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col">
                      <div className="flex gap-1">
                        <p className="text-sm text-zinc-300">{data.firstName}</p>
                        <p className="text-sm text-zinc-300">{data.lastName}</p>
                        {data.isYou && <p className="text-sm text-blue-600">(You)</p>}
                      </div>
                      <div>
                        {data.isOwner && <p className="text-[12px] text-amber-300">Host</p>}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-emerald-400">● Online</span>
                </div>
              </div>
            })}

          </div>
        </div>
      </div>

      <div className="hidden peer-checked/requests:flex fixed top-0 right-0 h-full w-full sm:w-[380px] z-50 p-0 sm:p-3 flex-col">
        <div className="h-full sm:h-[calc(100%-24px)] sm:my-3 bg-[#161719]/95 backdrop-blur-2xl border border-white/10 sm:rounded-2xl flex flex-col shadow-2xl">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 shrink-0">
            <p className="text-sm font-medium text-white">Join requests</p>
            <label htmlFor="panel-none" className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </label>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-1">

            {roomData.joinRequests.map((data, idx) => {
              return <div className="flex items-center justify-between py-2" key={idx}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-800 flex items-center justify-center">
                    <img src={data.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex gap-1">
                    <p className="text-sm text-zinc-300">{data.firstName}</p>
                    <p className="text-sm text-zinc-300">{data.lastName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button className="text-xs font-medium bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 hover:cursor-pointer px-2.5 py-1.5 rounded-lg transition-colors"
                    onClick={() => handleAcceptReq(data.userId)}>Accept</button>
                  <button className="text-xs font-medium bg-white/[0.06] text-zinc-400 hover:bg-white/10 px-2.5 hover:cursor-pointer py-1.5 rounded-lg transition-colors"
                    onClick={() => handleRejectReq(data.userId)}>Decline</button>
                </div>
              </div>
            })}

          </div>
        </div>
      </div>

    </div>
     </TranscriptProvider>
  )
}

function CaptionsUI() {
  const { captions, liveLines, supported, toggleCaptions } = useTranscript()
  useEffect(()=>{
    console.log(captions)
  },[captions])
  return (
    <>
      <button
        type="button"
        onClick={toggleCaptions}
        className={`w-11 h-11 rounded-full border hover:cursor-pointer border-white/10 text-xs font-semibold flex items-center justify-center ${
          captions ? "bg-indigo-500 text-white" : "bg-black/40 text-zinc-300"
        }`}
      >
        CC
      </button>

      {captions && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[min(100%,36rem)] max-h-48 overflow-y-auto z-50 rounded-xl bg-black/85 backdrop-blur border border-white/10 p-3 space-y-1.5">
          {!supported && (
            <p className="text-amber-400 text-xs text-center">
              Chrome recommended for captions
            </p>
          )}
          {liveLines.length === 0 ? (
            <p className="text-zinc-500 text-sm text-center">Waiting for speech...</p>
          ) : (
            liveLines.map((line, i) => (
              <p key={`${line.at}-${i}`} className="text-sm text-zinc-100">
                <span className="text-indigo-300 font-medium">{line.userName}: </span>
                {line.text}
              </p>
            ))
          )}
        </div>
      )} 
    </>
  )
}

export default Room
