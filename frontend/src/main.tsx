import React from 'react';
import ReactDOM from 'react-dom/client';
import AppShell from './AppShell';
import {AuthProvider} from './auth/AuthContext';
import './styles.css';
import {LanguageProvider} from './i18n/LanguageContext';
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><LanguageProvider><AuthProvider><AppShell/></AuthProvider></LanguageProvider></React.StrictMode>);
