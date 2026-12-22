import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/playfair-display'
import '@fontsource/courier-prime'
import App from './App'
import { AppProvider } from './context/AppContext'
import './index.css'

createRoot(document.getElementById('root')!).render(<BrowserRouter><AppProvider><App /></AppProvider></BrowserRouter>)
