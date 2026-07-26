import { useEffect, useRef } from "react";

function VideoCard({ stream, name, isYou,profilePhoto }) {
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
                    <img src={`${profilePhoto}`} className="h-20 w-20 object-cover rounded-4xl" alt="" />
                </div>
            )}

            <div className="absolute left-3 bottom-3 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs text-white">
                {name}
            </div>
        </div>
    );
}

export default VideoCard;