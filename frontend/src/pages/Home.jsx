import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
function Home() {
  const navigate=useNavigate()
  return (
    <div className="min-h-screen bg-[#0E0F11] px-4 py-10 pt-24 md:px-10">
      <div className="max-w-5xl mx-auto">
      <NavBar></NavBar>

        {/* Top Bar */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <button className="relative w-11 h-11 rounded-full bg-zinc-800 border border-zinc-700 hover:border-zinc-500 flex items-center justify-center overflow-hidden transition-colors flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </button>
            <h1 className="text-3xl font-semibold text-white tracking-tight">Home</h1>
          </div>

          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all duration-200 active:scale-95 text-white text-sm font-medium px-6 py-3 rounded-2xl shadow-lg shadow-indigo-500/30"
            onClick={()=>{navigate('/createRoom')}}>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Host New Meeting
            </button>

            <button className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 transition-all duration-200 active:scale-95 text-white text-sm font-medium px-6 py-3 rounded-2xl" onClick={()=>navigate('/joinRoom')}>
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
            <span className="text-xs font-medium text-emerald-400">2 LIVE</span>
          </div>

          <div className="space-y-4">
            {/* Meeting Card 1 */}
            <div className="group bg-[#161719] border border-zinc-800 hover:border-zinc-600 rounded-3xl p-6 flex items-center justify-between transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/50">
              <div className="flex items-center gap-5">
                <div className="relative w-14 h-12 bg-[#1C2521] border border-emerald-900/60 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:rotate-3">
                  <div className="flex gap-1">
                    <div className="w-4 h-4 rounded-full bg-emerald-900/70 border border-emerald-700"></div>
                    <div className="w-4 h-4 rounded-full bg-emerald-900/70 border border-emerald-700 -ml-2"></div>
                  </div>
                  <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-emerald-400/40 animate-pulse"></span>
                </div>

                <div className="transition-all duration-300">
                  <p className="text-[15px] font-medium text-white mb-1 group-hover:text-indigo-300 transition-colors">Interview — Frontend Developer</p>
                  <p className="text-xs text-zinc-500">23 min ago • Code <span className="font-mono text-zinc-400">AX9KL2</span></p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button className="bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:text-white px-6 py-2.5 rounded-2xl text-sm font-medium transition-all active:scale-95">
                  Rejoin
                </button>
                <button className="w-10 h-10 flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-zinc-900 rounded-2xl transition-all active:scale-95">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6h12v12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Meeting Card 2 */}
            <div className="group bg-[#161719] border border-zinc-800 hover:border-zinc-600 rounded-3xl p-6 flex items-center justify-between transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/50">
              <div className="flex items-center gap-5">
                <div className="relative w-14 h-12 bg-[#1C2521] border border-emerald-900/60 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:rotate-3">
                  <div className="flex gap-1">
                    <div className="w-4 h-4 rounded-full bg-emerald-900/70 border border-emerald-700"></div>
                    <div className="w-4 h-4 rounded-full bg-emerald-900/70 border border-emerald-700 -ml-2"></div>
                  </div>
                  <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-emerald-400/40 animate-pulse"></span>
                </div>

                <div className="transition-all duration-300">
                  <p className="text-[15px] font-medium text-white mb-1 group-hover:text-indigo-300 transition-colors">Interview — Backend Developer</p>
                  <p className="text-xs text-zinc-500">5 min ago • Code <span className="font-mono text-zinc-400">BT3QP7</span></p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button className="bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:text-white px-6 py-2.5 rounded-2xl text-sm font-medium transition-all active:scale-95">
                  Rejoin
                </button>
                <button className="w-10 h-10 flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-zinc-900 rounded-2xl transition-all active:scale-95">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6h12v12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Saved Summaries */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm font-semibold text-zinc-300 tracking-wide">SAVED SUMMARIES</p>
            <span className="text-xs bg-zinc-900 text-zinc-500 px-3.5 py-1 rounded-full">12 saved</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { date: "Jun 2, 2025", summary: "Strong frontend candidate. Solid React fundamentals, struggled with system design.", duration: "43 min" },
              { date: "May 28, 2025", summary: "Confident communicator with structured answers. Recommended for a second round.", duration: "37 min" },
              { date: "May 21, 2025", summary: "Could not explain time complexity. Uncertain about past project contributions.", duration: "51 min" },
              { date: "May 14, 2025", summary: "Excellent problem-solving approach. Asked clarifying questions before coding.", duration: "39 min" },
            ].map((item, i) => (
              <div 
                key={i} 
                className="group bg-[#161719] border border-zinc-800 hover:border-zinc-600 rounded-3xl p-6 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/50 cursor-pointer"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-500/10 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-zinc-100">{item.date}</p>
                  </div>

                  <button className="text-zinc-600 hover:text-red-400 p-2 -mr-2 rounded-xl hover:bg-zinc-900 transition-all active:scale-90">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <p className="text-zinc-400 text-[13.5px] leading-relaxed mb-6 line-clamp-3 group-hover:text-zinc-300 transition-colors">
                  {item.summary}
                </p>

                <div className="text-xs text-zinc-500 flex items-center gap-2">
                  <span>{item.duration}</span>
                  <span className="text-zinc-600">•</span>
                  <span>2 participants</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default Home;