import {Link} from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"

function NavBar() {
    const authUser=useAuth()
    console.log(authUser.isauth)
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
                        {(authUser.isauth) ? (<>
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
