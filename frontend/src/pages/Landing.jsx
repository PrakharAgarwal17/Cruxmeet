import { useState, useEffect } from "react";
import landingImg from "../assets/landingPageBg.png";
import landingImg2 from "../assets/LandingPageBg2.png";
import {useNavigate} from "react-router-dom"
import NavBar from "../components/NavBar";
import axios from "axios";

export default function Landing() {
  const allBgImages = [landingImg, landingImg2];
  const [currentImg, setcurrentImg] = useState(0)
  const [checkingauth,isCheckAuth]=useState(false)
  const navigate=useNavigate()

  useEffect(() => {
    let interval
    async function checkAuth(){
      try{
        const response= await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/check`,{
        withCredentials:true
      })
      if(response.data.valid===true){
        navigate("/home")
      }else{
        isCheckAuth(true)
        interval = setInterval(() => {
          setcurrentImg((prev) => { return (prev + 1) % allBgImages.length })
        }, 4000)
      }
    }catch(_){}
  }
  checkAuth()
  return () => clearInterval(interval)
  }, [])

  return (
    <div>

    {checkingauth&&<div className="w-full min-h-[100svh] overflow-hidden">

      <section className="relative w-full min-h-[100svh] bg-cover bg-center">
        <NavBar></NavBar>

        {allBgImages.map((Image, idx) => {
          return <div key={idx} className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[2500ms] ${idx==currentImg?"opacity:100":"opacity-0"}`} style={{backgroundImage:`url(${Image})`}}>
          </div>
        })
        }


        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/40"></div>

        {/* Hero Content */}
        <div className="absolute left-4 right-4 top-28 z-20 max-w-[520px] sm:left-8 sm:right-8 md:left-10 md:right-auto md:top-[18%]">
          {/* Beta badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span className="text-white/70 text-xs">Now in public beta</span>
          </div>

          <div className="flex flex-col text-white text-3xl sm:text-5xl">
            <h1 className="font-serif">Your best meetings,</h1>
            <h1 className="font-mozilla text-violet-300 text-5xl sm:text-7xl md:text-8xl">Recorded</h1>
            <h1 className="font-serif">Automatically</h1>
          </div>

          <p className="mt-6 max-w-[420px] text-white text-base sm:text-xl leading-7">
            With CruxMeet, focus on conversations while
          </p>
          <p className="max-w-[420px] text-white text-base sm:text-xl leading-7">
            AI handles the notes.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-6 sm:mt-10">
            <button className="group bg-violet-300 text-black px-7 py-3.5 rounded-xl font-semibold shadow-[0_0_30px_rgba(196,181,253,0.35)] hover:scale-105 hover:bg-violet-200  transition-all duration-300"  onClick={()=>navigate("/signin")}>
              <span className="flex items-center gap-2 ">Start for Free</span>
            </button>

            <button className="px-7 py-3.5 rounded-xl bg-white/5 backdrop-blur-md border border-white/15 text-white font-medium hover:bg-white/10 hover:border-white/30 transition-all  duration-300">
              See How It Works
            </button>
          </div>
        </div>

        {/* Bottom Logos Section */}
        <div className="absolute bottom-5 right-4 z-20 sm:bottom-8 sm:right-8 md:bottom-10 md:right-10">
          <div className="flex items-center gap-10 text-white/60">
            <h2 className="text-xl sm:text-3xl font-bold">◈ CruxMeet</h2>
          </div>
        </div>
      </section>
    </div>
}
    </div>
)}
