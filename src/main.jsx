import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Apply persisted theme synchronously before first render without inline scripts (CSP-safe)
try {
  const stored = window.localStorage.getItem('ats-sword:theme:v1');
  document.documentElement.classList.toggle('dark', stored === 'dark');
} catch {
  // Ignore storage errors in restricted browsing contexts
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
