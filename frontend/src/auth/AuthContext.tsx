import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
type User = { id:string; fullName:string; email:string; reportingCurrency:string; createdAt?:string };
type AuthContextValue = {
 user:User|null; token:string|null; loading:boolean;
 signIn:(email:string,password:string)=>Promise<void>;
 signUp:(fullName:string,email:string,password:string)=>Promise<void>;
 signOut:()=>Promise<void>; updateUser:(user:User)=>void;
 api:(path:string,init?:RequestInit)=>Promise<any>;
};
const AuthContext=createContext<AuthContextValue|null>(null);
export const API_URL=import.meta.env.VITE_API_URL??'http://localhost:3000/api';
async function request<T>(path:string,body:unknown):Promise<T>{
 const response=await fetch(`${API_URL}${path}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok){const m=Array.isArray(payload.message)?payload.message.join(', '):payload.message;throw new Error(m||'Ombi halijafanikiwa.');}
 return payload as T;
}
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);
 const [token,setToken]=useState<string|null>(null);
 const [loading,setLoading]=useState(true);
 const save=(u:User,t:string,r:string)=>{setUser(u);setToken(t);localStorage.setItem('pesatrack_refresh',r);};
 const clear=()=>{setUser(null);setToken(null);localStorage.removeItem('pesatrack_refresh');};
 useEffect(()=>{
  const stored=localStorage.getItem('pesatrack_refresh');
  if(!stored){setLoading(false);return;}
  request<{user:User;accessToken:string;refreshToken:string}>('/auth/refresh',{refreshToken:stored})
   .then(x=>save(x.user,x.accessToken,x.refreshToken)).catch(()=>clear()).finally(()=>setLoading(false));
 },[]);
 const value=useMemo<AuthContextValue>(()=>({
  user,token,loading,
  async signIn(email,password){const x=await request<{user:User;accessToken:string;refreshToken:string}>('/auth/login',{email,password});save(x.user,x.accessToken,x.refreshToken);},
  async signUp(fullName,email,password){const x=await request<{user:User;accessToken:string;refreshToken:string}>('/auth/register',{fullName,email,password});save(x.user,x.accessToken,x.refreshToken);},
  async signOut(){const r=localStorage.getItem('pesatrack_refresh');try{await request('/auth/logout',{refreshToken:r});}finally{clear();}},
  updateUser(u){setUser(u);},
  async api(path,init={}) {
   const headers=new Headers(init.headers||{});
   if(token) headers.set('Authorization',`Bearer ${token}`);
   if(init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type','application/json');
   let response=await fetch(`${API_URL}${path}`,{...init,headers});
   if(response.status===401){
    const r=localStorage.getItem('pesatrack_refresh');
    if(r){
     try {
      const refreshed=await request<{user:User;accessToken:string;refreshToken:string}>('/auth/refresh',{refreshToken:r});
      save(refreshed.user,refreshed.accessToken,refreshed.refreshToken);
      headers.set('Authorization',`Bearer ${refreshed.accessToken}`);
      response=await fetch(`${API_URL}${path}`,{...init,headers});
     } catch { clear(); throw new Error('Session imeisha. Ingia tena.'); }
    }
   }
   const payload=await response.json().catch(()=>({}));
   if(!response.ok){const m=Array.isArray(payload.message)?payload.message.join(', '):payload.message;throw new Error(m||'Ombi halijafanikiwa.');}
   return payload;
  }
 }),[user,token,loading]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('useAuth must be used within AuthProvider');return value;}
