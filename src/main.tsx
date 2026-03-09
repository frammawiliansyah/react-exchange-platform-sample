/**
 * Application entry point.
 * Mounts the React app into #root and applies global styles.
 * StrictMode enables additional React development checks.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
