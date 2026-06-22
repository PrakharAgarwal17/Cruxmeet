import { createRoot } from 'react-dom/client'
import './index.css'
import NotificationProvider from './contexts/NotificationProvider.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
    <NotificationProvider>
        <App />
    </NotificationProvider>
)
