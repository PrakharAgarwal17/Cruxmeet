import meetingBg from "../assets/meetingBg.jpg"
import ChatBg from "../assets/ChatBg.png"
import { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import { useAuth } from "../contexts/AuthContext";

import { useNotification } from "../contexts/NotificationContext";
import Notification from "../components/Notification";

function Verify() {
  const {state}=useLocation()

  const [otp, setOtp] = useState('')
  const [status, setStatus] = useState('')


  const {addNotification}=useNotification()
    const {removeNotification}=useNotification()

  const navigate = useNavigate()
  const { refreshAuth } = useAuth()

  async function submitHandler(e) {
    e.preventDefault()
    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/verifyotp`, { email:state, otp },{
        withCredentials:true
      });
      if(response.status===200){
          const authenticated = await refreshAuth()
          if (authenticated !== true) {
            setStatus(500)
            addNotification(
              authenticated === false
                ? "Account was verified, but the session cookie was not received. Please sign in again."
                : "Account was verified, but the server could not confirm your session. Please retry.",
              500,
              "singleTime"
            )
            return
          }
          setStatus(200)
          addNotification(response.data.message,200,"singleTime")
          setTimeout(()=>{
               navigate('/profile')
          },4000)
    }
  } catch (err) {
      const message = err.response?.data?.message || "Something went wrong"
      const code = err.response?.status || 500
      setStatus(code)
      addNotification(message, code, "singleTime")
    }
  }

  useEffect(() => {
    if (!status ) return

    const timeout = setTimeout(() => {
      setStatus('')
      removeNotification("singleTime")
    }, 4000)

    return () => clearTimeout(timeout)
  }, [status])

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center px-4 py-20 sm:py-8"
      style={{
        backgroundImage: `url(${meetingBg})`,
      }}
    >
      <div className="absolute inset-0 bg-black/70" />
      <NavBar></NavBar>

      {status && <Notification></Notification>}


      <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 sm:p-8 shadow-2xl" style={{ backgroundImage: `url(${ChatBg})` }}>


        <h1 className="text-3xl sm:text-4xl font-bold text-center mb-2 text-violet-300">
          Verify OTP
        </h1>

        <p className="text-center text-white/80 mb-6">
          Enter your email and OTP to continue
        </p>

        <form className="space-y-4" onSubmit={submitHandler}>
          <input
            type="email"
            placeholder="Email Address"
            value={state}
            readOnly
            required
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-blue-400"
          />

          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => { setOtp(e.target.value) }}
            maxLength={6}
            required
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-blue-400"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-semibold text-slate-900 bg-gradient-to-r from-blue-600 to-white shadow-lg hover:scale-[1.02] transition"
          >
            Verify OTP
          </button>
        </form>

        <p className="text-center text-white/70 mt-5">
          Didn't receive the OTP?
          <span className="ml-1 text-violet-300 font-semibold cursor-pointer">
            Resend OTP
          </span>
        </p>
      </div>
    </div>
  );
}

export default Verify
