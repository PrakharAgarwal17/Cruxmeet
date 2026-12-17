import { useEffect, useRef } from "react";

function VideoCard({ stream, name, isYou,profilePhoto,Mic,Video,isScreenShare=false,className="" }) {
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);
    return (
        <div className={`relative bg-[#161719] border border-white/[0.06] rounded-2xl overflow-hidden ${isScreenShare ? "aspect-auto" : isYou ? "aspect-square" : "aspect-video"} ${className}`}>

            {stream ? (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={isYou}
                    className={`w-full h-full ${isScreenShare ? "object-contain" : "object-cover"} ${isYou && !isScreenShare ? "-scale-x-100" : ""}`}
                />
            ) : <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                    <img src={profilePhoto} className="h-20 w-20 object-cover rounded-4xl" alt="" />
                </div>
        }
          {  Mic===false&& (
                    <div className="absolute right-3 bottom-3 w-5 h-5 bg-red-500 rounded-3xl">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-[18px] h-[18px] text-zinc-200" fill="none" viewBox="0 0 20 25" stroke="currentColor" strokeWidth="1.2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-2z" />
                        </svg>
                    </div>
            )}

            <div className="absolute left-3 bottom-3 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs text-white">
                {name}
            </div>
        </div>
    );
}

export default VideoCard;
