import Landing from "./pages/Landing.jsx"
import NavBar from "./components/NavBar.jsx"
import SignIn from "./pages/SignIn.jsx"
import SignUp from "./pages/SignUp.jsx"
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
      </Routes>
    </Router>
    </>
  )
}

export default App
