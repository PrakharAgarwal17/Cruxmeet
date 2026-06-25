import { createRoot } from 'react-dom/client'
import './index.css'
import NotificationProvider from './contexts/NotificationProvider.jsx'
import App from './App.jsx'
import AuthProvider from './contexts/AuthProvider.jsx'

createRoot(document.getElementById('root')).render(
    <AuthProvider>
    <NotificationProvider>
        <App />
    </NotificationProvider>
    </AuthProvider>
)
