import { useState } from "react";
import { PopUpContext } from "./PopUpContext";

export default function PopUpProvider({children}){
        const [popUp,setpopUp]=useState(false)
        const [type,setType]=useState(null)
        const [targetId,setTargetId]=useState(null)
        const [targetName,setTargetName]=useState(null)

        const showPopUp=(target,type,name=null)=>{
            setType(type)
            setTargetId(target)
            setpopUp(true)
            setTargetName(name)
        }

        const closePopUp=()=>{
            setType(null)
            setTargetId(null)
            setpopUp(false)
            setTargetName(null)
        }

        return (<PopUpContext.Provider value={{popUp,type,targetId,targetName,showPopUp,closePopUp}}>
               {children}
        </PopUpContext.Provider>)
}