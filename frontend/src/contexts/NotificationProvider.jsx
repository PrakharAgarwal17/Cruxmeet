import {useState} from 'react'
import { NotificationContext } from './NotificationContext'

function NotificationProvider({children}){
    const [notification,setNotification]=useState([])

    const addNotification=(message,status,type)=>{
        setNotification((prev)=>[...prev,{message,status,type}])
    }

    const removeNotification=(type)=>{
        if(type==="singleTime"){
            setNotification((prev)=>[...prev,prev.splice(-1)])
        }
    }

  return (
   < NotificationContext.Provider value={{notification,addNotification,removeNotification}}>
       {children}
   </ NotificationContext.Provider>
  )
}

export default NotificationProvider
