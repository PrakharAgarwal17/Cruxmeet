import meetingBg from "../assets/meetingBg.jpg"
import ChatBg from "../assets/ChatBg.png"
import { useState, useEffect } from "react";
import axios from "axios"
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";

import { useNotification } from "../contexts/NotificationContext";
import Notification from "../components/Notification";

function SignUp() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setconfirmPassword] = useState('')
  const [rememberMe, setrememberMe] = useState(false)
  const [status,setStatus]=useState('')
  const navigate=useNavigate()

  const {addNotification}=useNotification()
  const {removeNotification}=useNotification()

  const BackendUrl = import.meta.env.VITE_BACKEND_URL

  async function handleSubmit(e) {
    e.preventDefault()
    if (password !== confirmPassword) {
      setStatus(404)
      addNotification('Please Enter same Password',404,"singleTime")
      return
    }

    try {
      const response = await axios.post(`${BackendUrl}/api/auth/signup`, { email, password, confirmPassword, rememberMe })
      console.log(response)
      if(response.status===200){
          setStatus(200)
          addNotification(response.data.message,200,"singleTime")
          setTimeout(()=>{
               navigate('/verify',{state:email})
          },3000)
      }
      
    } catch (err) {
      const message = err.response?.data?.message || "Something went wrong"
      const code = err.response?.status || 500
      setStatus(code)
      addNotification(message, code, "singleTime")
    }
  }

  useEffect(()=>{
    if (!status) return

    const timeout=setTimeout(()=>{
        removeNotification("singleTime")    
    },3000)

    return ()=>clearTimeout(timeout)
  },[status])


  async function handleGoogle(){
    try{
        window.location.href =
    `${BackendUrl}/api/auth/google`;
       
    }catch(err){
      console.log(err)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center px-4 py-20 sm:py-8"
      style={{
        backgroundImage:
          `url(${meetingBg})`
      }}
    >

      <div className="absolute inset-0 bg-black/70" />
      <NavBar></NavBar>
        {status && <Notification></Notification>}


      <div className="w-full max-w-md bg-white/10 backdrop-blur-xl  border border-white/20 rounded-3xl p-5 sm:p-8 shadow-2xl" style={{
        backgroundImage:
          `url(${ChatBg})`
      }}>
  
        <h1 className="text-3xl sm:text-4xl font-bold text-center mb-2 text-white">
          Create Account
        </h1>

        <p className="text-center text-white/80 mb-6">
          Join us and start your journey today
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            required
            onChange={(e) => { setEmail(e.target.value) }}
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-blue-400"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            maxLength={8}
            required
            onChange={(e) => { setPassword(e.target.value) }}
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-blue-400"
          />

          <input
            type="password"
            placeholder="Confirm Password"
            maxLength={8}
            required
            value={confirmPassword}
            onChange={(e) => { setconfirmPassword(e.target.value) }}
            className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-blue-400"
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e)=>{setrememberMe(e.target.checked)}}
              className="w-4 h-4 px-4 py-3 cursor-pointer"
            />
            <label
              htmlFor="rememberMe"
              className="text-sm text-white/80 cursor-pointer"
            >
              Remember Me
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl  font-bold text-slate-900 bg-gradient-to-r from-blue-500 via-blue-300 to-white shadow-lg hover:scale-[1.02] transition"
          >
              Sign Up
          </button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-white/20"></div>
          <span className="text-gray-300 text-sm">OR</span>
          <div className="flex-1 h-px bg-white/20"></div>
        </div>


        <button
          className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white text-gray-800 font-medium hover:scale-[1.02] transition"
          onClick={handleGoogle}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 48 48"
          >
            <path
              fill="#FFC107"
              d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.239 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
            />
            <path
              fill="#FF3D00"
              d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 13 24 13c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4c-7.682 0-14.318 4.337-17.694 10.691z"
            />
            <path
              fill="#4CAF50"
              d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.146 35.091 26.671 36 24 36c-5.218 0-9.619-3.329-11.283-7.946l-6.522 5.025C9.528 39.556 16.227 44 24 44z"
            />
            <path
              fill="#1976D2"
              d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.084 5.57l.003-.002 6.19 5.238C36.971 38.481 44 33 44 24c0-1.341-.138-2.65-.389-3.917z"
            />
          </svg>

          Sign up with Google
        </button>

        <p className="text-center text-white/80 mt-6">
          Already have an account?
          <span className="ml-1 font-semibold text-violet-300 cursor-pointer hover:text-purple-400" onClick={()=>navigate("/signin")}>
            Login
          </span>
        </p>
      </div>
    </div>
  );

}

export default SignUp
