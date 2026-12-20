import meetingBg from "../assets/meetingBg.jpg"
import ChatBg from "../assets/ChatBg.png"
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavBar from "../components/NavBar";
import { useAuth } from "../contexts/AuthContext";

import { useNotification } from "../contexts/NotificationContext";
import Notification from "../components/Notification";

function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setrememberMe] = useState(false)
  const [status,setStatus]=useState('')
  const navigate=useNavigate()
  const { refreshAuth } = useAuth()

  const {addNotification}=useNotification()
  const {removeNotification}=useNotification()
  
  const submitHandler=async (e)=>{
       e.preventDefault()
       try{
         const response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/signin`,{
          email,password
         },{
          withCredentials:true
         })
         if(response.status===200){
          const authenticated = await refreshAuth()
          if (authenticated !== true) {
            setStatus(500)
            addNotification(
              authenticated === false
                ? "Login succeeded, but the session cookie was not received. Check browser cookie settings and try again."
                : "Login succeeded, but the server could not verify your session. Please retry.",
              500,
              "singleTime"
            )
            return
          }
          setStatus(200)
          addNotification(response.data.message,200,"singleTime")
          if(response.data.profileStatus===true){
            setTimeout(()=>{
                 navigate('/home')
            },4000)
          }else{
            setTimeout(()=>{
              navigate('/profile')
            },4000)
          }
         }
       }catch(err){
        setStatus(err.response?.status || 500)
        const message = err.response?.data?.message || "Something went wrong"
        const code = err.response?.status || 500
        addNotification(message,code,"singleTime")
       }
  }

  const handleGoogle=async ()=>{
        try{
           window.location.href=`${import.meta.env.VITE_BACKEND_URL}/api/auth/google`
        }catch(err){
          console.log(err)
        }
  }

  useEffect(()=>{
    if (!status) return

    const timeout=setTimeout(()=>{
        setStatus('')
        removeNotification("singleTime")  
    },4000)

    return ()=>clearTimeout(timeout)
  },[status])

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

    <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-5 sm:p-8 shadow-2xl"
    style={{backgroundImage:`url(${ChatBg})`}}>
      
      <h1 className="text-3xl sm:text-4xl font-bold text-center mb-2 text-white">
        Welcome Back
      </h1>

      <p className="text-center text-white/80 mb-6">
        Sign in to continue your journey
      </p>

      <form className="space-y-4" onSubmit={submitHandler}>
        
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-blue-400"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-gray-300 outline-none border border-white/20 focus:border-blue-400"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              className="w-4 h-4 accent-blue-500 cursor-pointer"
              onChange={(e)=>setrememberMe(e.target.checked)}
            />

            <label
              htmlFor="rememberMe"
              className="text-sm text-white/80 cursor-pointer"
            >
              Remember Me
            </label>
          </div>

          <button
            type="button"
            className="text-sm text-violet-300 hover:text-purple-400"
          >
            Forgot Password?
          </button>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl  font-bold text-slate-900 bg-gradient-to-r from-blue-500 via-blue-300 to-white shadow-lg hover:scale-[1.02] transition"
        >
          Sign In
        </button>

         <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-white/20"></div>
          <span className="text-gray-300 text-sm">OR</span>
          <div className="flex-1 h-px bg-white/20"></div>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          className="w-full py-3 hover:scale-[1.02] transition rounded-xl flex items-center justify-center gap-3 bg-white text-gray-800 font-medium hover:bg-gray-100 transition"
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            alt="Google"
            className="w-5 h-5"
          />
          Continue with Google
        </button>
      </form>

      <p className="text-center text-white/70 mt-6">
        Don't have an account?
        <span className="ml-1 text-violet-300 hover:text-purple-400 font-semibold cursor-pointer" onClick={()=>navigate("/signup")}>
          Sign Up
        </span>
      </p>
    </div>
  </div>
);
}

export default SignIn
