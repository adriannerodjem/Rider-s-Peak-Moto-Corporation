import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import './index.css'
import App from './App'
import { DealerProvider } from './context/DealerContext'
import { AuthProvider } from './context/AuthContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DealerProvider>
          <App />
        </DealerProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
