import { createRoot } from 'react-dom/client'
import './index.css'
import NotificationProvider from './contexts/NotificationProvider.jsx'
import PopUpProvider from './contexts/PopUpProvider.jsx'
import App from './App.jsx'
import AuthProvider from './contexts/AuthProvider.jsx'
import WebRTCProvider from './contexts/WebRTCProvider.jsx'

createRoot(document.getElementById('root')).render(
    <AuthProvider>
        <WebRTCProvider>
    <NotificationProvider>
    <PopUpProvider>
        <App />
    </PopUpProvider>
    </NotificationProvider>
        </WebRTCProvider>
    </AuthProvider>
)
