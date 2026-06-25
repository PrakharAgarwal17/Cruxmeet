import { useEffect, useState } from "react"
import axios from "axios"
import { AuthContext } from "./AuthContext"


function AuthProvider({ children }) {
    const [isauth, setisAuth] = useState(false)

    useEffect(() => {


        const checkAuth = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/check`, {
                    withCredentials: true
                })
                if (response.data.valid === true) {
                    setisAuth(response.data.valid)
                }
                else {
                    setisAuth(response.data.valid)
                }
            } catch (err) {
                console.log(err)
            }
        }
        checkAuth()

        return <AuthContext.Provider value={{isauth}}>
            {children}
        </AuthContext.Provider>
    })
}

export default AuthProvider
