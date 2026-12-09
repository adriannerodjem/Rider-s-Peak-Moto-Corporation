import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import './index.css'
import App from './App'
import { DealerProvider } from './context/DealerContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <DealerProvider>
        <App />
      </DealerProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
