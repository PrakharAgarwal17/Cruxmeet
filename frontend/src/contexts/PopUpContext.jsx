import { useContext,createContext } from "react";

export const PopUpContext =createContext()

export function usePopUp(){
    return useContext(PopUpContext)
}