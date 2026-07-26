import Landing from "./pages/Landing.jsx"
import SignIn from "./pages/SignIn.jsx"
import SignUp from "./pages/SignUp.jsx"
import Verify from "./pages/Verify.jsx"
import Profile from "./pages/Profile.jsx"
import Home from "./pages/Home.jsx"
import CreateRoom from "./pages/CreateRoom.jsx"
import JoinRoom from "./pages/JoinRoom.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import Room from "./pages/Room.jsx"
import NotFound from "./pages/NotFound.jsx"
import WaitingRoom from "./pages/WaitingPage.jsx"
import Summary from "./pages/Summary.jsx"
import {Routes,Route, useNavigate } from "react-router-dom"
import Rejoin from "./pages/Rejoin.jsx"
import { useEffect } from "react"

function App() {

  const navigate=useNavigate()
  useEffect(()=>{
      const navigation=performance.getEntriesByType("navigation")[0]
      const roomCode=sessionStorage.getItem("rejoin")
      if(navigation.type==="reload" && roomCode){
        sessionStorage.removeItem("rejoin")
        navigate(`/rejoin/${roomCode}`,{
          replace:true
        })
      }
  },[])

  return (
    <>
      <Routes>
       <Route path="/" element={<Landing></Landing>}></Route>
       <Route path="/signin" element={<SignIn></SignIn>}></Route>
       <Route path="/signup" element={<SignUp></SignUp>}></Route>
       <Route path="/verify" element={<Verify></Verify>}></Route>
       <Route element={<ProtectedRoute></ProtectedRoute>}>
       <Route path="/profile" element={<Profile></Profile>}></Route>
       <Route path="/home" element={<Home></Home>}></Route>
       <Route path="/createRoom" element={<CreateRoom></CreateRoom>}></Route>
       <Route path="/joinRoom" element={<JoinRoom></JoinRoom>}></Route>
       <Route path="/room/:roomCode" element={<Room></Room>}></Route>
       <Route path="/rejoin/:roomCode" element={<Rejoin></Rejoin>}></Route>
       <Route path="/waiting/:roomCode" element={<WaitingRoom></WaitingRoom>}></Route>
       <Route path="/summary/:roomCode" element={<Summary></Summary>}></Route>
       </Route>
       <Route path="*" element={<NotFound></NotFound>}></Route>
      </Routes>
    </>
  )
}

export default App
