import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function NotFound() {
    const {isauth}=useAuth()
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0E0F11]">

  {/* Background Video */}
  <video
    src='/404Error.mp4'
    autoPlay
    loop
    muted
    playsInline
    className="absolute inset-0 w-full h-full object-cover"
  >
  </video>

  {/* Dark Overlay */}
  <div className="absolute inset-0 bg-black/60"></div>

  {/* Content */}
  <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
    <h1 className="text-4xl font-bold text-white mb-4">
      Page not found
    </h1>

    <p className="text-zinc-300 text-center mb-8 max-w-md">
      The page you're looking for doesn't exist, or the room code might be wrong.
    </p>

    {isauth?<div className="flex gap-4">
      <Link
        to="/home"
        className="bg-indigo-500 hover:bg-indigo-400 px-5 py-2.5 rounded-xl text-white"
      >
        Go to Home
      </Link>

      <Link
        to="/joinRoom"
        className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-5 py-2.5 rounded-xl text-white"
      >
        Join a Room
      </Link>
    </div>:<div className="flex gap-4">
      <Link
        to="/"
        className="bg-indigo-500 hover:bg-indigo-400 px-5 py-2.5 rounded-xl text-white"
      >
        Go to Landing Page
      </Link>

      <Link
        to="/signin"
        className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-5 py-2.5 rounded-xl text-white"
      >
        Go to SignIn
      </Link>
    </div>}
  </div>

</div>
)
}

export default NotFound