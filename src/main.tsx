import React from 'react';
import ReactDOM from 'react-dom/client';

import '@fontsource-variable/bodoni-moda';
import '@fontsource-variable/bodoni-moda/wght-italic.css';
import '@fontsource-variable/archivo';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo-narrow';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/fragment-mono';
import '@fontsource/gloock';

import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
