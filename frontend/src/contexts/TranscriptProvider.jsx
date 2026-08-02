import { TranscriptContext } from "./TranscriptContext"
import { useState, useRef, useEffect, useCallback } from "react"
import socket from "../services/websocket"

export default function TranscriptProvider({
  children,
  roomCode,
  userName,
  userId,
  enabled = true,
}) {
  const [captions, setCaptions] = useState(false)
  const [liveLines, setLiveLines] = useState([])
  const [supported, setSupported] = useState(false)

  const collectTextRef = useRef([])
  const userIdRef = useRef(userId)
  const userNameRef = useRef(userName)
  const recognitionRef = useRef(null)
  const stoppedRef = useRef(false)

  useEffect(() => {
    userIdRef.current = userId
    userNameRef.current = userName
  }, [userId, userName])

  useEffect(() => {
    let recognition = null
    let restartTimer = null

    function handler(data) {
      setLiveLines((prev) => [...prev.slice(-40), data])
      collectTextRef.current.push(data.text)
    }

    if (!roomCode || !enabled) return

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setSupported(false)
      return
    }

    stoppedRef.current = false
    setSupported(true)

    recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = false
    recognition.lang = "en-IN"

    recognitionRef.current = recognition

    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1]
      if (!result?.isFinal) return

      const text = result[0].transcript?.trim()
      if (!text) return

      const payload = {
        roomCode,
        userName: userNameRef.current || "User",
        userId: userIdRef.current,
        text,
        at: Date.now(),
      }

      collectTextRef.current.push(text)
      socket.emit("live-transcript", payload)
      setLiveLines((prev) => [...prev.slice(-40), payload])
    }

    recognition.onerror = (e) => {
      console.warn("ERR", e.error)

      if (e.error === "no-speech") return

      if (
        e.error === "aborted" ||
        e.error === "network" ||
        e.error === "not-allowed") {
        stoppedRef.current = true
        clearTimeout(restartTimer)
        try {
          recognition.stop()
        } catch (_) {}
      }
    }

    recognition.onend = () => {
      console.log("6 onend")
      if (stoppedRef.current) return
      if (!recognitionRef.current) return

      clearTimeout(restartTimer)
      restartTimer = setTimeout(() => {
        if (stoppedRef.current || !recognitionRef.current) return
        try {
          recognition.start()
          console.log("0 STT restart")
        } catch (_) {}
      }, 1000)
    }

    socket.on("live-transcript", handler)

    try {
      recognition.start()
      console.log("0 STT start called")
    } catch (err) {
      console.warn(err)
    }

    return () => {
      stoppedRef.current = true
      clearTimeout(restartTimer)
      socket.off("live-transcript", handler)
      recognitionRef.current = null
      try {
        if (recognition) {
          recognition.onend = null
          recognition.onerror = null
          recognition.stop()
        }
      } catch (_) {}
    }
  }, [roomCode, enabled])

  const toggleCaptions = useCallback(() => {
    setCaptions((prev) => !prev)
  }, [])

  const clearLines = useCallback(() => {
    setLiveLines([])
  }, [])

  return (
    <TranscriptContext.Provider
      value={{
        captions,
        liveLines,
        supported,
        toggleCaptions,
        setCaptions,
        clearLines,
      }}
    >
      {children}
    </TranscriptContext.Provider>
  )
}