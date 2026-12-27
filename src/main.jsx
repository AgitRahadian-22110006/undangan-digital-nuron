import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// photobooth dibuka lewat /?photobooth
const Photobooth = lazy(() => import('./Photobooth.jsx'))
const booth = new URLSearchParams(window.location.search).has('photobooth')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {booth ? <Suspense fallback={null}><Photobooth /></Suspense> : <App />}
  </StrictMode>,
)