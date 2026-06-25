import { useContext, createContext } from "react"

export const authContext=createContext()

export function AuthContext() {
   return useContext(authContext) 
}
