// Rejoin.jsx

import { useNavigate, useParams } from "react-router-dom";
import socket from "../services/websocket";
import axios from "axios";

function Rejoin() {
  const navigate = useNavigate();
  const { roomCode } = useParams();

  const handleRejoin = () => {
    socket.connect();

    navigate(`/room/${roomCode}`, {
      replace: true,
      state: {
        rejoin: true,
      },
    });
  };

  const handleLeave = async () => {
    navigate("/home", {
      replace: true,
    });
    await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/leaveRoom/${roomCode}`,{},{
      withCredentials:true
    })
  };

  return (
    <div className="min-h-screen bg-[#0E0F11] flex items-center justify-center p-4 sm:p-5">
      <div className="w-full max-w-md bg-[#161719] border border-white/10 rounded-3xl p-5 sm:p-8">

        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-indigo-500/20 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-10 h-10 text-indigo-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
        </div>

        <h2 className="text-white text-2xl font-semibold text-center">
          Connection Lost
        </h2>

        <p className="text-zinc-400 text-center mt-3">
          You were disconnected from the meeting.
        </p>

        <div className="mt-6 bg-black/30 rounded-xl p-3 flex justify-between">
          <span className="text-zinc-400">Room Code</span>

          <span className="text-indigo-400 font-mono">
            {roomCode}
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-3">

          <button
            onClick={handleRejoin}
            className="w-full py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-medium transition"
          >
            Rejoin Meeting
          </button>

          <button
            onClick={handleLeave}
            className="w-full py-3 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5 transition"
          >
            Leave Meeting
          </button>

        </div>

      </div>
    </div>
  );
}

export default Rejoin;
