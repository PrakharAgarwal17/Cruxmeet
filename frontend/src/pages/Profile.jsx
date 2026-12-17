import { useEffect, useState } from 'react'
import { useNavigate,useLocation } from 'react-router-dom'
import Notification from '../components/Notification'
import { useNotification } from '../contexts/NotificationContext'
import returnSVG from "../assets/return-svgrepo-com.svg"
import axios from 'axios'

function Profile() {

  const [firstName, setfirstName] = useState('')
  const [lastName, setlastName] = useState('')
  const [email,setEmail]=useState('')
  const [contact, setContact] = useState('')
  const [bio, setBio] = useState('')
  const [image, setImage] = useState(null)
  const [preview,setPreview]=useState(null)
  const [status,setStatus]=useState('')
  const location=useLocation()
  const [existingData,setexistingData]=useState({})
  const [existingImage,setexistingImage]=useState({})

  const { addNotification } = useNotification()
  const { removeNotification } = useNotification()

  const navigate=useNavigate()

  useEffect(() => {
   const checkProfile = async () => {
      try {
         const response = await axios.get(
            `${import.meta.env.VITE_BACKEND_URL}/api/profile/profileExists`,
            { withCredentials: true }
         )

         if (response.data.existingProfile===true) {
          if(location?.state?.from==="home"){
            const profileData=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/profile/getProfile?fields=email,firstName,lastName,image,bio,contact`,{
              withCredentials:true
            })
            const profile=profileData.data.profileData
            setEmail(profile.email)
            setfirstName(profile.firstName)
            setlastName(profile.lastName)
            setBio(profile.bio)
            setContact(profile.contact)
            setPreview(profile.image)
            setexistingData({
              email,firstName,lastName,bio,contact
            })
          }else{
            navigate('/home')
          }
         }
         else{
            setEmail(response.data.email)
         }
      } catch (err) {
         if (err.response?.status === 404) {
           setEmail(err.response.data.email)
          }
        }
      }
      
      checkProfile()
    }, [])


  const handleSubmit = async (e) => {
    e.preventDefault()

    if(!image && !preview){
      addNotification("Image must be inserted","400","singleTime")
      setStatus(400)
      return
    }
    console.log(image)

    if (image && image.size > 5242880) {
      setStatus(400)
      addNotification("Size of image is larger than expected", "400", "singleTime")
      return
    }

    if(!email){
      setStatus(404)
      addNotification("Email Not found", "404", "singleTime")
      return
    }

    try {
      const formData=new FormData()
      formData.append("firstName",firstName)
      formData.append("lastName",lastName)
      formData.append("email",email)
      formData.append("bio",bio)
      formData.append("contact",contact)

      if(image instanceof File){
        formData.append("image",image)
      }

      let response
      if(location?.state?.from==="home"){
         response=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/profile/updateProfile`,
          formData,{
            withCredentials:true
          })
      }
      else{
         response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/profile/createProfile`,
          formData, {
            withCredentials: true,
          })
      }
      if(response.status===200){
        setStatus(200)
        addNotification(response.data.message,200,"singleTime")
        console.log(response.status,response.data.message)
        setTimeout(()=>{
           navigate("/home")
        },4000)
      }
    } catch (err) {
      const message = err.response?.data?.message || "Something went wrong"
      const code = err.response?.status || 500
      setStatus(code)
        addNotification(message,code,"singleTime")
    }

  }

  useEffect(()=>{
      setTimeout(()=>{
          removeNotification("singleTime")
          setStatus('')
      },4000)
  },[status])

  return (
    <div className="min-h-screen bg-[#0E0F11] flex items-center justify-center px-4 py-24 sm:py-12">
      {status && <Notification></Notification>}
      <div className="w-full max-w-xl">

        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-white">{Object.keys(existingData).length===0?`Set up your profile`:`Update Your Profile`}</h1>
          <p className="mt-2 text-sm text-zinc-400">
            This is how others will see you in different rooms.
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#161719] border border-zinc-800 rounded-2xl p-5 sm:p-8 shadow-xl">
          <form className="space-y-6" onSubmit={handleSubmit}>

            {/* Profile Image */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-zinc-700 overflow-hidden flex items-center justify-center">
                  {preview ? (
                    <img 
                      src={preview} 
                      alt="preview" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <svg
                      className="w-10 h-10 text-zinc-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  )}
                </div>
                <label
                  htmlFor="profileImageInput"
                  className="absolute bottom-0 right-0 bg-indigo-500 hover:bg-indigo-400 transition-colors rounded-full p-1.5 cursor-pointer border-2 border-[#161719]"
                >
                  <svg
                    className="w-3.5 h-3.5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </label>
                <input
                  id="profileImageInput"
                  
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      console.log("Selected Image:", file)  
                      setImage(file)
                      setPreview(URL.createObjectURL(file))
                  }}}
                />
              </div>
              <p className="text-xs text-zinc-500">JPG or PNG, max 5MB</p>
            </div>

            {/* First Name + Last Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  First name
                </label>
                <input
                  id="firstName"
                  type="text"
                  
                  name="firstName"
                  value={firstName}
                  onChange={(e) => setfirstName(e.target.value)}
                  placeholder="Rahul"
                  maxLength={30}
                  className="w-full bg-[#1D1E21] border border-zinc-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Last name
                </label>
                <input
                  id="lastName"
                  maxLength={30}
                  type="text"
                  name="lastName"
                  value={lastName}
                  onChange={(e) => setlastName(e.target.value)}
                  placeholder="Sharma"
                  className="w-full bg-[#1D1E21] border border-zinc-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                readOnly
                name="email"
                placeholder="rahul.sharma@gmail.com"
                className="w-full bg-[#1D1E21] border border-zinc-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Contact */}
            <div>
              <label
                htmlFor="contact"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Contact number
              </label>
              <input
                id="contact"
                maxLength={15}
                type="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                name="contact"
                placeholder="+91 98765 43210"
                className="w-full bg-[#1D1E21] border border-zinc-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Bio */}
            <div>
              <label
                htmlFor="bio"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={160}
                rows={3}
                placeholder="Frontend developer, 2 years at a startup. Practicing for product company interviews."
                className="w-full bg-[#1D1E21] border border-zinc-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            {/* Submit */}
            <div className='flex gap-2'>
             <button
              onClick={()=>navigate(-1)}
              type="submit"
              className="w-2/5 sm:w-1/3 hover:cursor-pointer flex justify-center bg-[#1D1E21] gap-2 border border-zinc-700 rounded-lg px-1.5 py-2.5 text-sm mt-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              >
                <img src={`${returnSVG}`} className='w-5 h-5'/>
              Return
            </button>
            <button
              type="submit"
              className="w-full hover:cursor-pointer bg-indigo-500 hover:bg-indigo-400 transition-colors text-white text-sm font-medium py-2.5 rounded-lg mt-2"
              >
              Save profile
            </button>
              </div>

          </form>
        </div>
      </div>
    </div>
  )
}


export default Profile
