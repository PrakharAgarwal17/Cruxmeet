import React, { useState } from 'react'
import { usePopUp } from '../contexts/PopUpContext'
import axios from 'axios'


function PopUp() {
    const {type,targetId,targetName,closePopUp}=usePopUp()
    const display=[
        {
            type:"signOut",
            heading:"Are you Sure You want to SignOut",
            description:"Click on SignOut button to confirm",
            btn1:"SignOut",
            btn2:"Move to HomePage"
        },
        {
            type:"removeRoom",
            heading:`Are you Sure You want to remove ${targetName}`,
            description:"Click on Confirm Remove button to confirm",
            btn1:`Confirm Remove ${targetName}`,
            btn2:"Cancel"
        },
        {
            type:"removeSummary",
            heading:`Are you Sure You want to remove Summary`,
            description:"Click on Confirm Remove button to confirm",
            btn1:`Confirm Removeal`,
            btn2:"Cancel"
        }
    ]
    async function removal(type){
        let response;
        switch(type){
            case "removeRoom":
               response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/room/removeroom/${targetId}`,{},{
                withCredentials:true
               })
               console.log(response.data.message)
               closePopUp()
               break
            case "signOut":
              response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/signOut`,{},{
                withCredentials:true
              })
              console.log(response.data.message)
              closePopUp()
              break;
            default:
                response="Wrong Type"
        }
    }
  return (<>{ 
    display.map((data,idx)=>{
        if(data.type===type)
        return<div
    key={idx}
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
  >
    <div className="relative w-full max-w-[520px] rounded-[30px] border border-red-500/30 bg-white/[0.04] shadow-[0_20px_80px_rgba(239,68,68,0.15)] backdrop-blur-2xl overflow-hidden">

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-400/30 to-transparent"></div>

      <div className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-red-500/10 blur-3xl pointer-events-none"></div>

      <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-black/60 blur-3xl pointer-events-none"></div>

      <div className="relative px-5 py-6 sm:px-8 sm:py-8">

        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-7">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-8 h-8 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7H5m5 4v6m4-6v6M9 7V4h6v3"
            />
          </svg>
        </div>

        <h2 className="text-2xl font-semibold text-white leading-snug">
          {data.heading}
        </h2>

        <p className="mt-4 text-[15px] leading-7 text-zinc-400">
          {data.description}
        </p>

        <div className="mt-8 flex flex-col gap-3 min-[400px]:flex-row sm:mt-10 sm:gap-4">

          <button
            onClick={() => closePopUp()}
            className="flex-1 h-12 rounded-2xl border border-white/[0.08] bg-white/[0.05] backdrop-blur-md text-zinc-400 font-medium transition-all duration-200 hover:bg-white/[0.10] hover:text-white"
          >
            {data.btn2}
          </button>

          <button
            onClick={()=>removal(type)}
            className="flex-1 h-12 rounded-2xl border border-red-500/25 bg-red-500/10 backdrop-blur-md text-red-300 font-medium transition-all duration-300 hover:bg-red-500 hover:border-red-400 hover:text-white hover:shadow-lg hover:shadow-red-500/30 active:scale-[0.97]"
          >
            {data.btn1}
          </button>

        </div>

      </div>
    </div>
  </div>
    else{
       <div className='min-h-screen flex justify-center items-center px-4'><p className='text-zinc-400 text-sm'>There might be some error that we encountered right now</p></div>}})
}</>)
}

export default PopUp

