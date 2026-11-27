import {useState} from 'react';
import App from './App';
import LandingPage from './LandingPage';
import {AuthPage} from './auth/AuthPages';
import {useAuth} from './auth/AuthContext';
export default function AppShell(){
 const {user,loading}=useAuth(); const [view,setView]=useState<'landing'|'login'|'register'>('landing');
 if(loading)return <div className="auth-loading">PesaTrack<br/><small>Inakagua session yako...</small></div>;
 if(user)return <App/>;
 if(view==='landing')return <LandingPage onGetStarted={()=>setView('register')} onSignIn={()=>setView('login')}/>;
 return <AuthPage mode={view} onSwitch={()=>setView(view==='login'?'register':'login')}/>;
}
