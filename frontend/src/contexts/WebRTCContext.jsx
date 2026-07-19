import { createContext,useContext } from "react";

export const WebRTCContext=createContext()

export function useRTC(){
    return useContext(WebRTCContext)
}