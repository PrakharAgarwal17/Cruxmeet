import { useCallback, useEffect, useRef, useState } from "react"
import axios from "axios"
import { authContext } from "./AuthContext"


function AuthProvider({ children }) {
    const [isauth, setisAuth] = useState(null)
    const [loading, setLoading] = useState(true)
    const [authError, setAuthError] = useState(false)
    const requestId = useRef(0)
    
    const checkAuth = useCallback(async () => {
        const currentRequestId = ++requestId.current
        setLoading(true)
        setAuthError(false)
        try {
            const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/check`, {
                withCredentials: true
            })

            const valid = response.data?.valid === true
            if (currentRequestId === requestId.current) {
                setisAuth(valid)
            }
            return valid
        } catch (err) {
            const status = err.response?.status
            const unauthorized = status === 401
            if (currentRequestId === requestId.current && unauthorized) {
                setisAuth(false)
            } else if (currentRequestId === requestId.current) {
                setAuthError(true)
                console.error("Auth check failed:", err.response?.data || err.message)
            }
            return unauthorized ? false : null
        } finally {
            if (currentRequestId === requestId.current) {
                setLoading(false)
            }
        }
    }, [])

    useEffect(() => {
        checkAuth()
    }, [checkAuth])

    return (
        <authContext.Provider value={{ isauth, loading, authError, refreshAuth: checkAuth }}>
            {children}
        </authContext.Provider>
    )
}

export default AuthProvider
