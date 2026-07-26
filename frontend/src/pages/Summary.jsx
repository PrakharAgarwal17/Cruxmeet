import React, { useEffect } from 'react'
import {useLocation,useNavigate} from "react-router-dom"

function Summary() {
    const navigate=useNavigate()
    const location=useLocation()

    useEffect(()=>{
        console.log(location.state)
        if(location.state!=true){
            navigate("*")
        }
    },[])
    return (
  <div className="min-h-screen bg-[#0E0F11] flex items-center justify-center px-4 py-6">

  <div className="w-full max-w-5xl bg-[#161719] border border-white/10 rounded-3xl p-6 flex flex-col gap-5">

    {/* Header */}
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Meeting Summary
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Review your meeting before downloading.
        </p>
      </div>

      <button className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition">
        ← Back
      </button>
    </div>

    {/* Body */}
    <div className="grid lg:grid-cols-4 gap-5">

      {/* Summary */}
      <div className="lg:col-span-3 bg-[#1D1E22] border border-white/10 rounded-2xl p-5">

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            📝 Summary
          </h2>

          <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300">
            AI Generated
          </span>
        </div>

        <div className="h-[340px] overflow-y-auto text-zinc-300 leading-8 pr-2">
          <p>
            Your generated meeting summary will appear here...
          </p>

          <br />

          <p>
            Discussed authentication flow, WebRTC signalling,
            ICE candidates, reconnect handling and upcoming
            development roadmap.
          </p>

          <br />

          <ul className="list-disc ml-5 space-y-2">
            <li>Finalize WebRTC reconnect.</li>
            <li>Fix duplicate participant issue.</li>
            <li>Improve mobile responsiveness.</li>
            <li>Implement AI summary generation.</li>
          </ul>

        </div>

      </div>

      {/* Meeting Details */}
      <div className="bg-[#1D1E22] border border-white/10 rounded-2xl p-5">

        <h2 className="text-lg font-semibold text-white mb-4">
          Meeting Info
        </h2>

        <div className="space-y-4 text-sm">

          <div>
            <p className="text-zinc-500">Room</p>
            <p className="text-white font-medium">
              Backend Discussion
            </p>
          </div>

          <div>
            <p className="text-zinc-500">Participants</p>
            <p className="text-white font-medium">
              6 Members
            </p>
          </div>

          <div>
            <p className="text-zinc-500">Duration</p>
            <p className="text-white font-medium">
              1h 18m
            </p>
          </div>

          <div>
            <p className="text-zinc-500">Date</p>
            <p className="text-white font-medium">
              26 July 2026
            </p>
          </div>

        </div>

      </div>

    </div>

    {/* Footer Buttons */}
    <div className="flex flex-col sm:flex-row gap-3 justify-end">

      <button className="px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition">
        📋 Copy
      </button>

      <button className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition">
        📄 Download PDF
      </button>

      <button className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition">
        💾 Save Summary
      </button>

    </div>

  </div>

</div>
  )
}

export default Summary
