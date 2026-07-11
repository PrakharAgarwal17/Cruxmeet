import {Link} from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"

function NavBar() {
    const {isauth}=useAuth()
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
                        {(isauth) ? (<>
                            <Link
                                to="/createRoom"
                                className="text-white/80 hover:text-white transition-colors text-[18px] font-medium"
                            >
                                Home
                            </Link>

                            <Link
                                to="/joinRoom"
                                className="text-white/80 hover:text-white transition-colors text-[18px] font-medium"
                            >
                                Join Room
                            </Link>

                            <Link
                                to="/logout"
                                className="text-white/80 hover:text-white transition-colors text-[18px] font-medium"
                            >
                                LogOut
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
