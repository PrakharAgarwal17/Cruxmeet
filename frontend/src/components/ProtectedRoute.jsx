import {Navigate} from "react-router-dom"
import { useAuth } from '../contexts/AuthContext'
import { Outlet } from 'react-router-dom'

function ProtectedRoute() {
  const {isauth,loading,authError,refreshAuth}=useAuth()
  if (loading) return <p>Loading...</p> 
  if (authError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#0E0F11] text-white">
        <p>Could not verify your session.</p>
        <button className="rounded-lg bg-indigo-500 px-4 py-2" onClick={refreshAuth}>
          Retry
        </button>
      </div>
    )
  }
  return(
    isauth?<Outlet />:<Navigate to="/signin"/>
  )
}

export default ProtectedRoute
