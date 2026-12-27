import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// hanya kode halaman yang dibuka yang diunduh (photobooth: /?photobooth)
const booth = new URLSearchParams(window.location.search).has('photobooth')
const page = booth ? import('./Photobooth.jsx') : import('./App.jsx')
const Page = lazy(() => page)
const loading = <p style={{ padding: '45vh 0', textAlign: 'center', color: '#d4b062' }}>Memuat…</p>

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={loading}><Page /></Suspense>
  </StrictMode>,
)