import { createContext,useContext } from "react";

export const TranscriptContext=createContext()

export function useTranscript(){
    return useContext(TranscriptContext)
}
