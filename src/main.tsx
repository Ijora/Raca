import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { removeLegacyData } from './store';

// Older versions stored a captcha API key and proxy settings; wipe them from local storage.
removeLegacyData();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
