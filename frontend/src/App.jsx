import Landing from "./pages/Landing.jsx"
import NavBar from "./components/NavBar.jsx"
import SignIn from "./pages/SignIn.jsx"
import SignUp from "./pages/SignUp.jsx"
import Verify from "./pages/Verify.jsx"
import Profile from "./pages/Profile.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import { BrowserRouter as Router,Routes,Route } from "react-router-dom"

function App() {

  return (
    <>
    <Router>
        <NavBar></NavBar>
      <Routes>
       <Route path="/" element={<Landing></Landing>}></Route>
       <Route path="/signin" element={<SignIn></SignIn>}></Route>
       <Route path="/signup" element={<SignUp></SignUp>}></Route>
       <Route path="/verify" element={<Verify></Verify>}></Route>
       <Route element={<ProtectedRoute></ProtectedRoute>}>
       <Route path="/profile" element={<Profile></Profile>}></Route>
       </Route>
      </Routes>
    </Router>
    </>
  )
}

export default App
