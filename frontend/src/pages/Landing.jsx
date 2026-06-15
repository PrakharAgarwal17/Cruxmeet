import landingImg from "../assets/landingPageBg.png"

export default function Landing() {
  return (
    <div className="w-full h-screen overflow-hidden">
      <section
        className="relative w-full h-screen bg-cover bg-center"
        style={{ backgroundImage: `url(${landingImg})` }}
      >
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/40"></div>

        {/* Hero Content */}
        <div className="absolute left-10 top-[18%] z-20 max-w-[520px]">

          {/* Beta badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span className="text-white/70 text-xs">Now in public beta</span>
          </div>

         <div className="flex flex-col text-white text-5xl">
            <h1 className="font-serif">Your best meetings,</h1>
            <h1 className="font-mozilla text-violet-300 text-8xl">Recorded</h1>
            <h1 className="font-serif">Automatically</h1>
         </div>

          <p className="mt-15 max-w-[420px] text-white text-xl leading-7">
            With CruxMeet, focus on conversations while 
          </p>
            <p className="max-w-[420px] text-white text-xl leading-7">
                AI handles the notes.
            </p>

          <div className="flex items-center gap-4 mt-10">
  <button className="group bg-violet-300 text-black px-7 py-3.5 rounded-xl font-semibold shadow-[0_0_30px_rgba(196,181,253,0.35)] hover:scale-105 hover:bg-violet-200  transition-all duration-300">
    <span className="flex items-center gap-2 ">
      Start for Free
    </span>
  </button>

  <button
    className="px-7 py-3.5 rounded-xl bg-white/5 backdrop-blur-md border border-white/15 text-white font-medium hover:bg-white/10 hover:border-white/30 transition-all  duration-300">
    See How It Works
  </button>
</div>
</div>

        

        {/* Bottom Logos Section */}
        <div className="absolute bottom-10 right-10 z-20">
          <div className="flex items-center gap-10 text-white/60">
            <h2 className="text-3xl font-bold">◈ CruxMeet</h2>
          </div>
        </div>
      </section>
    </div>
  );
}