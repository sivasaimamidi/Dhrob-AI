import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

// Load Puter.js
const puterScript = document.createElement('script');
puterScript.src = 'https://js.puter.com/v2/';
puterScript.defer = true;
document.head.appendChild(puterScript);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
