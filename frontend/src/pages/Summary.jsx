import axios from "axios"
import { useState, useEffect } from "react"
import { useNavigate, useLocation,useParams } from "react-router-dom"
import Markdown from "react-markdown"
import { useNotification } from "../contexts/NotificationContext"
import Notification from "../components/Notification"
import jsPDF from "jspdf"

function Summary() {
  const navigate = useNavigate()
  const location = useLocation()
  const params=useParams()

  const [title, setTitle] = useState("Meeting Summary")
  const [editingTitle, setEditingTitle] = useState(false)
  const [loading,isLoading]=useState(false)
  const [startedAt,setStartedAt]=useState(null)
  const [participants,setParticipants]=useState("-")
  const [duration,setDuration]=useState(null)
  const [roomName,setroomName]=useState(null)

  const [transcript,setTranscript] = useState([])
  const [summary, setSummary] = useState(null)
  const [hasSummary, setHasSummary] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const {addNotification,removeNotification}=useNotification()
  const [status,setStatus]=useState(null)
  const date=new Date(location.state?.startedAt?location.state?.startedAt:startedAt)

  useEffect(() => {
    if (location.state?.state !== true) {
      navigate("*", { replace: true })
      return
    }
    async function getTranscript(){
      try{
        if(location.state?.from==="home"){
          const response=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/summary/getSummary/${params.roomCode}`,{
            withCredentials:true
          })

          setTranscript(response.data.summaryData.transcript)
          setHasSummary(true)
          setSummary(response.data.summaryData.content)
          setTitle(response.data.summaryData.Savedtitle)
          setStartedAt(response.data.summaryData.startedAt)
          setParticipants(response.data.summaryData.participants)
          setDuration(response.data.summaryData.duration)
          setroomName(response.data.summaryData.roomName)
        }else{
          const response=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/room/getTranscript/${location.state?.roomCode}`,{
            withCredentials:true
          })
          setTranscript(response?.data?.transcript)
        }
      }catch(err){
        console.log(err)
        addNotification("Something went wrong while getting Transcript",400,"singleTime")
      }
    }
    getTranscript()
  }, [])

  async function handleSave(){
    try{
      const response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/summary/saveSummary/${params.roomCode}`,{
        Savedtitle:title,content:summary,SavedTranscript:transcript,duration:location.state?.duration,participants:location.state?.participants
      },{
        withCredentials:true
      })

      if(response.status===200){
        setStatus(200)
        addNotification("Successfully added",200,"singleTime")
        setTimeout(()=>{
          navigate("/home",{
              replace:true
          })
        },4000)
      }

    }catch(err){
      console.log(err)
      setStatus(400)
      addNotification(err.response.data.message,400,"singleTime")
    }
  }

  function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts = [];

  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);

  return parts.join(" ");
}

  async function handleGenerateSummary() {
    try{
      isLoading(true)
      const getSummary=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/summary/generateSummary/${params.roomCode}`,{},{
        withCredentials:true
      })
      isLoading(false)
      console.log(getSummary)
      if(getSummary.status===200){
        setSummary(getSummary.data.content)
      }

      setHasSummary(true)
    }catch(err){
      console.log(err.response.data.message)
    }
  }

  function handleBackWithoutSaving() {
    navigate("/home", { replace: true })
  }

  function handleDownloadPdf() {
    if(!summary?.trim()){
      addNotification("No summary to download", 400, "singleTime")
      setStatus(400)
      return
    }
    const pdf =new jsPDF({unit:"mm", format:"a4"})
    const margin=14
    const pageW=pdf.internal.pageSize.getWidth()
    const pageH=pdf.internal.pageSize.getHeight()
    const maxW=pageW-margin*2
    let y=20

    const ensureSpace = (need = 8) => {
    if (y + need > pageH - 15) {
      pdf.addPage()
      y = 20
    }
  }

  pdf.setFont("helvetica", "bold")
  pdf.setFontSize(16)
  const titleLines = pdf.splitTextToSize(title || "Meeting Summary", maxW)
  pdf.text(titleLines, margin, y)
  y += titleLines.length * 8 + 4

  pdf.setFont("helvetica", "normal")
  pdf.setFontSize(10)
  pdf.setTextColor(80)
  const room = location.state?.roomName || roomName || "—"
  const parts = location.state?.participants ?? participants
  const dur = formatDuration(location.state?.duration ?? duration)
  const when = date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : "—"

  const meta = [
    `Room: ${room}`,
    `Participants: ${parts}`,
    `Duration: ${dur}`,
    `Date: ${when}`,
  ]
  meta.forEach((line) => {
    ensureSpace()
    pdf.text(line, margin, y)
    y += 6
  })

  y += 4
  pdf.setDrawColor(200)
  pdf.line(margin, y, pageW - margin, y)
  y += 10

  pdf.setTextColor(0)
  pdf.setFontSize(11)
  const body = String(summary).replace(/\r\n/g, "\n")
  const paragraphs = body.split(/\n/)

  paragraphs.forEach((para) => {
    const lines = pdf.splitTextToSize(para || " ", maxW)
    lines.forEach((line) => {
      ensureSpace(7)
      pdf.text(line, margin, y)
      y += 6
    })
    y += 2
  })

  const safeName = (title || "meeting-summary")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 40)

  pdf.save(`${safeName || "summary"}.pdf`)
}

  useEffect(()=>{
    setTimeout(()=>{
      removeNotification("singleTime")
    },4000)
  },[status])

  return (
    <div className="min-h-screen bg-[#0E0F11] flex items-center justify-center px-3 py-4 sm:px-4 sm:py-6 relative">
      <div className="w-full max-w-5xl bg-[#161719] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex flex-col gap-5">
      {status && <Notification></Notification>}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              {editingTitle ? (
                <input
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => setEditingTitle(false)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setEditingTitle(false)
                  }}
                  className="text-2xl font-bold text-white bg-transparent border-b border-indigo-500 outline-none w-full max-w-md"
                />
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-white truncate">
                    {title}
                  </h1>
                  <button
                    type="button"
                    onClick={() => setEditingTitle(true)}
                    className="shrink-0 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
                    title="Edit name"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.232 5.232l3.536 3.536M4 20h4.586a1 1 0 00.707-.293l9.414-9.414a1 1 0 000-1.414l-3.586-3.586a1 1 0 00-1.414 0L3.293 14.707A1 1 0 003 15.414V20z"
                      />
                    </svg>
                  </button>
                </>
              )}
            </div>
            <p className="text-sm text-zinc-400 mt-1">
              Review the transcript, then generate a summary if you need one.
            </p>
          </div>

          {/* Preview — sirf generate ke baad */}
          {hasSummary && (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="shrink-0 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
            >
              Preview summary
            </button>
          )}
        </div>

        {/* Body */}
        <div className="grid lg:grid-cols-4 gap-5">

          {/* Transcript */}
          <div className="lg:col-span-3 bg-[#1D1E22] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Transcript</h2>
              <span className="text-[10px] sm:text-xs px-2 sm:px-3 py-1 rounded-full bg-zinc-700 text-zinc-300">
                Saved from meeting
              </span>
            </div>

            <div className="h-[min(45vh,340px)] min-h-48 overflow-y-auto pr-2 space-y-3">
              {transcript.length === 0 ? (
                <p className="text-zinc-500 text-sm">
                  No transcript available for this meeting.
                </p>
              ) : (
                transcript.map((line, i) => (
                  <div key={i} className="text-sm">
                    <span className="text-indigo-300 font-medium">
                      {line.userName}:{" "}
                    </span>
                    <span className="text-zinc-300">{line.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Meeting info */}
          <div className="bg-[#1D1E22] border border-white/10 rounded-2xl p-5 h-fit">
            <h2 className="text-lg font-semibold text-white mb-4">
              Meeting Info
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-zinc-500">Room</p>
                <p className="text-white font-medium">{location.state?.roomName||roomName || "—"}</p>
              </div>
              <div>
                <p className="text-zinc-500">Participants</p>
                <p className="text-white font-medium">
                  {location.state?.participants ? `${location.state?.participants} Members` : participants}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Duration</p>
                <p className="text-white font-medium">{formatDuration(location.state?.duration?location.state?.duration:duration)}</p>
              </div>
              <div>
                <p className="text-zinc-500">Date</p>
                <p className="text-white font-medium">{date.toLocaleString() || "-"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer — no regenerate */}
        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <button
            type="button"
            onClick={handleBackWithoutSaving}
            className="px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition"
          >
            Back to home without saving summary
          </button>

          {!hasSummary && (
            <button
              type="button"
              onClick={handleGenerateSummary}
              className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition"
            >
             {loading?<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 200 200"><circle fill="#F0FFEF" stroke="#F0FFEF" strokeWidth="15" r="15" cx="40" cy="65"><animate attributeName="cy" calcMode="spline" dur="2" values="65;135;65;" keySplines=".5 0 .5 1;.5 0 .5 1" repeatCount="indefinite" begin="-.4"></animate></circle><circle fill="#F0FFEF" stroke="#F0FFEF" strokeWidth="15" r="15" cx="100" cy="65"><animate attributeName="cy" calcMode="spline" dur="2" values="65;135;65;" keySplines=".5 0 .5 1;.5 0 .5 1" repeatCount="indefinite" begin="-.2"></animate></circle><circle fill="#F0FFEF" stroke="#F0FFEF" strokeWidth="15" r="15" cx="160" cy="65"><animate attributeName="cy" calcMode="spline" dur="2" values="65;135;65;" keySplines=".5 0 .5 1;.5 0 .5 1" repeatCount="indefinite" begin="0"></animate></circle></svg>: "Generate summary"}
            </button>
          )}

          <button
              type="button"
              className="px-5 py-3 rounded-xl bg-green-500 hover:bg-indigo-500 text-white transition"
              onClick={handleSave}
            >Save</button>
        </div>
      </div>

      {/* High z-index preview overlay */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setPreviewOpen(false)}
          />

          <div className="relative z-10 w-full max-w-2xl max-h-[85vh] flex flex-col bg-[#161719] border border-white/10 rounded-2xl shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h2 className="text-lg font-semibold text-white">
                Summary preview
              </h2>
              <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300">
                AI Generated
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 text-zinc-300 leading-7">
  {summary ? (
    <Markdown
      components={{
        h1: ({ children }) => (
          <h1 className="text-2xl font-bold text-white mb-4">
            {children}
          </h1>
        ),

        h2: ({ children }) => (
          <h2 className="text-xl font-bold text-white mb-3">
            {children}
          </h2>
        ),

        h3: ({ children }) => (
          <h3 className="text-lg font-semibold text-white mb-3">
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
      }}
    >
      {summary}
    </Markdown>
  ) : (
    <p className="text-zinc-500 text-sm">
      Summary text will show here after API is wired.
    </p>
  )}
</div>

            <div className="flex flex-col sm:flex-row gap-3 justify-end px-5 py-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition"
              >
                Download as PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Summary
