import React from 'react'

function Room() {
  return (
    <div className="h-screen bg-[#0E0F11] flex overflow-hidden">

      {/* Center — Video Call Area (60%) */}
      <div className="flex-1 flex flex-col p-4">

        {/* Room info bar */}
        <div className="flex items-center justify-between mb-4 px-2">
          <div className="flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <p className="text-sm font-medium text-white">Frontend Developer Interview</p>
          </div>
          <div className="flex items-center gap-2 bg-[#161719] border border-zinc-800 rounded-full px-3 py-1.5">
            <span className="text-xs text-zinc-500">Code</span>
            <span className="text-xs font-mono text-zinc-300">AX9KL2</span>
            <button className="text-zinc-500 hover:text-zinc-300 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Video grid */}
        <div className="flex-1 grid grid-cols-2 gap-3 mb-4">

          {/* Host tile */}
          <div className="relative bg-[#161719] border border-zinc-800 rounded-2xl flex items-center justify-center overflow-hidden">
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-3 left-3 bg-black/50 text-zinc-200 text-xs px-2.5 py-1 rounded-full">
              You (Host)
            </div>
            <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-red-500/90 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/>
              </svg>
            </div>
          </div>

          {/* Candidate tile */}
          <div className="relative bg-[#161719] border border-zinc-800 rounded-2xl flex items-center justify-center overflow-hidden">
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-3 left-3 bg-black/50 text-zinc-200 text-xs px-2.5 py-1 rounded-full">
              Rahul Sharma
            </div>
          </div>

        </div>

        {/* Controls bar */}
        <div className="flex items-center justify-center gap-3 py-2">
          <button className="w-11 h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4.5 h-4.5 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-2z" />
            </svg>
          </button>

          <button className="w-11 h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4.5 h-4.5 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>

          <button className="w-11 h-11 rounded-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 flex items-center justify-center transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4.5 h-4.5 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10l-4-4m4 4l4-4m4-6v10m0-10l4 4m-4-4l-4 4" />
            </svg>
          </button>

          <button className="bg-red-500 hover:bg-red-400 transition-colors text-white text-sm font-medium px-6 py-2.5 rounded-full ml-2">
            End meeting
          </button>
        </div>

      </div>

      {/* Right — Chat + Invite (40% combined) */}
      <div className="w-[360px] flex flex-col border-l border-zinc-800 p-4 gap-4">

        {/* Chat section (60% of right panel) */}
        <div className="flex-[8] flex flex-col bg-[#161719] border border-zinc-800 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800">
            <p className="text-sm font-medium text-white">Chat</p>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            <div className="flex flex-col">
              <p className="text-xs text-zinc-500 mb-0.5">Rahul Sharma · 2:14 PM</p>
              <p className="text-sm text-zinc-200 bg-zinc-800/60 rounded-lg px-3 py-2 max-w-[85%]">
                Hi, thanks for having me!
              </p>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-xs text-zinc-500 mb-0.5">You · 2:15 PM</p>
              <p className="text-sm text-zinc-200 bg-indigo-500/20 rounded-lg px-3 py-2 max-w-[85%]">
                Of course, let's get started.
              </p>
            </div>
          </div>

          <div className="px-3 py-3 border-t border-zinc-800 flex items-center gap-2">
            <input
              type="text"
              placeholder="Type a message"
              className="flex-1 bg-[#1D1E21] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            <button className="w-9 h-9 rounded-lg bg-indigo-500 hover:bg-indigo-400 flex items-center justify-center transition-colors flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>

        {/* Invite section (40% of right panel) */}
        <div className="flex-[4] flex flex-col bg-[#161719] border border-zinc-800 rounded-2xl p-4">
          <p className="text-sm font-medium text-white mb-3">Invite to room</p>

          <div className="flex items-center gap-2 mb-4">
            <input
              type="text"
              readOnly
              value="AX9KL2"
              className="flex-1 bg-[#1D1E21] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-300 font-mono focus:outline-none"
            />
            <button className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-medium px-3 py-2 rounded-lg transition-colors flex-shrink-0">
              Copy
            </button>
          </div>

          <p className="text-xs text-zinc-500 mb-2">In this room</p>
          <div className="flex-1 overflow-y-auto space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <p className="text-sm text-zinc-300">You (Host)</p>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <p className="text-sm text-zinc-300">Rahul Sharma</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}

export default Room