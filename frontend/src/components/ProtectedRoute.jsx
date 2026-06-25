import {Navigate} from "react-router-dom"
import { useAuth } from '../contexts/AuthContext'
import { Outlet } from 'react-router-dom'

function ProtectedRoute() {
  const {isauth,loading}=useAuth()
  if (loading) return <p>Loading...</p> 
  return(
    isauth?<Outlet />:<Navigate to="/signin"/>
  )
}

export default ProtectedRoute
