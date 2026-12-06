// Điểm khởi chạy React, nạp CSS, Router và component gốc của ứng dụng.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import './api/check_resources.js'
import App from './App.jsx'

// Gắn ứng dụng vào root HTML; StrictMode giúp phát hiện một số vấn đề trong lúc phát triển.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
