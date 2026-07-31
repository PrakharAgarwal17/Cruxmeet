import { TranscriptContext } from "./TranscriptContext";
import { useState,useEffect,useRef,useCallback } from "react";
import socket from "../services/websocket.js"

export default function TranscriptProvider({children,userId,userName,roomCode,enabled=true}){
    const [captions,setCaptions]=useState(false)
    const [liveLines,setLiveLines]=useState([])
    const [supported,setSupported]=useState(true)

    const recognitionRef=useRef(null)
    const collectTextRef=useRef([])
    const userNameRef=useRef(userName)
    const userIdRef=useRef(userId)

    useEffect(()=>{
        userNameRef.current=userName
        userIdRef.current=userId
    },[userId,userName])

    useEffect(()=>{
        function webSpeechApi(){
            if(!roomCode||!enabled){
                return
            }

            const SpeechRecognition=window.SpeechRecognition || window.webkitSpeechRecognition
            if(!SpeechRecognition){
                setSupported(false)
                return
            }

            const recognition=new SpeechRecognition()
            recognition.continuos=true
            recognition.interimResults=false
            recognition.language="hi-IN"
            recognition.onresult=(event)=>{
                const result=event.results[event.results.length-1]
                if(!result?.isFinal){
                    return
                }
                const text=result[0].transcript?.trim()
                if(!text){
                    return 
                }

                socket.emit("live-transcript",{
                    roomCode,
                    userName:userNameRef.current,
                    userId:userIdRef.current,
                    text,
                    at:Date.now()
                })

                setLiveLines((prev)=>[...prev.slice(-40),{
                    roomCode,
                    userName:userNameRef.current,
                    userId:userIdRef.current,
                    text,
                    at:Date.now()
                }])

                collectTextRef.current.push(text)

                recognition.onerror=(e)=>{
                    if(e.error!=="no-speech" && e.error!=="aborted"){
                        console.log("Error-",e.error)
                    }
                }

                recognition.onend=()=>{
                    if(recognitionRef.current){
                        try{
                            recognition.start()
                        }catch(err){
                            console.log(err)
                        }
                    }
                }

                recognitionRef.current=recognition
                try{
                    recognition.start()
                }catch(err){
                    console.log(err)
                }

                return ()=>{
                    recognitionRef.current=null
                    try{
                        recognition.onend=null
                        recognition.stop()
                    }catch(err){
                        console.log(err)
                    }
                }

            }
        }
        webSpeechApi()
    },[roomCode,enabled])

    useEffect(()=>{
        function handler(data){
            setLiveLines((prev)=>[...prev.slice(-40),data])
        }

        socket.on("live-transcript",handler)

        return ()=>{
            socket.off("live-transcript",handler)
        }
    },[])

    const toggleCaptions=useCallback(()=>{
        setCaptions((prev)=>!prev)    
    },[])

    const clearLines = useCallback(() => {
         setLiveLines([])
    },[])

    return <TranscriptContext.Provider value={captions,liveLines,supported,toggleCaptions,setCaptions,clearLines}>
        {children}
    </TranscriptContext.Provider>
}