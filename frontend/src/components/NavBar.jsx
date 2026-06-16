import { useEffect, useState } from "react"
import {Link} from "react-router-dom"

function NavBar() {
    const [isAuth, setAuth] = useState(false)
    useEffect(() => {
        const token = localStorage.getItem('token')
        if (token) {
            setAuth(true)
        }
    }, [])
    return (
        <div>
            <nav className="absolute top-0 left-0 z-30 w-full px-10 py-7">
                <div className="flex items-center justify-between">

                    {/* Logo */}
                    <div>
                        <h1 className="text-white text-3xl font-bold tracking-tight">
                            CruxMeet
                        </h1>
                    </div>

                    {/* Nav Links */}
                    <div className="flex gap-12">
                        {(isAuth) ? (<>
                            <Link
                                to="#"
                                className="text-white/80 hover:text-white transition-colors text-[18px] font-medium"
                            >
                                Features
                            </Link>

                            <Link
                                to="#"
                                className="text-white/80 hover:text-white transition-colors text-[18px] font-medium"
                            >
                                Pricing
                            </Link>

                            <Link
                                to="#"
                                className="text-white/80 hover:text-white transition-colors text-[18px] font-medium"
                            >
                                About
                            </Link></>)
                            : (<>
                                <Link
                                    to="/signin"
                                    className="text-white/80 hover:text-white transition-colors text-[18px] font-medium"
                                >
                                    SignIn
                                </Link>

                                <Link
                                    to="/signup"
                                    className="text-white/80 hover:text-white transition-colors text-[18px] font-medium"
                                >
                                    SignUp
                                </Link></>)
                        }
                    </div>

                </div>
            </nav>
        </div>
    )
}

export default NavBar
