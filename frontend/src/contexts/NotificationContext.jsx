import { useContext,createContext } from "react";

export const NotificationContext=createContext()

export function useNotification(){
    return useContext(NotificationContext)
}