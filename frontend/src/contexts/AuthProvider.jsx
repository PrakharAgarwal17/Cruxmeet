import { useEffect, useState } from "react"
import axios from "axios"
import { authContext } from "./AuthContext"


function AuthProvider({ children }) {
    const [isauth, setisAuth] = useState(false)
    const [loading, setLoading] = useState(true)
    
    useEffect(() => {
        
        const checkAuth = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/check`, {
                    withCredentials: true
                })

                setisAuth(response.data.valid)

            } catch (err) {
                if(err.response?.status===401){
                    setisAuth(false)
                }else{
                    console.log(err)
                }
            }finally {
                setLoading(false) 
            }
        }
        checkAuth()
    },[])

        return (
        <authContext.Provider value={{ isauth,loading }}>
            {children}
        </authContext.Provider>
    )
}

export default AuthProvider
