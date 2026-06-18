import meetingBg from "../assets/meetingBg.jpg"
import ChatBg from "../assets/ChatBg.png"
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Verify() {
    const [email,setEmail]=useState('')
    const [otp,setOtp]=useState('')
    const [notification,setNotification]=useState('')
    const navigate=useNavigate()

    async function submitHandler(e){
        e.preventDefault()
        try{
           const check=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/verifyotp`,{email,otp});
           (check.status===200)?setNotification('User Created Successfully'):setNotification('Either Email or OTP is incorrect')
           setTimeout(()=>{
               navigate("/home")
           },2000)
        }catch(err){
            console.log(err)
        }
    }
  return (
  <div
    className="min-h-screen flex items-center justify-center bg-cover bg-center px-4"
    style={{
      backgroundImage: `url(${meetingBg})`,
    }}
  >
    <div className="absolute inset-0 bg-black/70" />

    <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl" style={{backgroundImage:`url(${ChatBg})`}}>

      
      <h1 className="text-4xl font-bold text-center mb-2 text-violet-300">
        Verify OTP
      </h1>

      <p className="text-center text-white/80 mb-6">
        Enter your email and OTP to continue
      </p>

      <form className="space-y-4" onSubmit={submitHandler}>
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e)=>{setEmail(e.target.value)}}
          required
          className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-blue-400"
        />

        <input
          type="text"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e)=>{setOtp(e.target.value)}}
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
