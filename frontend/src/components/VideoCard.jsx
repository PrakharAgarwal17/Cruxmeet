import { useEffect, useRef } from "react";

function VideoCard({ stream, name, isYou }) {
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <div className="relative bg-[#161719] border border-white/[0.06] rounded-2xl overflow-hidden aspect-video">

            {stream ? (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={isYou}
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-14 h-14 text-zinc-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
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