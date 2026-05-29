import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './tailwind-compiled.css'
import App from './App.jsx'

// Dynamically inject Tailwind v4 core spacing variable to fix Cascade Layer resolution issues in the browser
if (typeof document !== 'undefined') {
  const style = document.createElement("style");
  style.id = "tailwind-spacing-patch";
  style.innerHTML = `
    :root {
      --spacing: 0.25rem !important;
    }
  `;
  document.head.appendChild(style);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
