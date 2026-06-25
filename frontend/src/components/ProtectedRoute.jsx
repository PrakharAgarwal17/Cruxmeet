import {Navigate} from "react-router-dom"
import { AuthContext } from '../contexts/AuthContext'
import { Outlet } from 'react-router-dom'

function ProtectedRoute() {
  const isAuth=AuthContext()
  return(
    isAuth?<Outlet />:<Navigate to="/signin"/>
  )
}

export default ProtectedRoute
