import {createContext,useContext,useMemo,useState,type ReactNode} from 'react';
export type Language='sw'|'en';
const LanguageContext=createContext<{language:Language;setLanguage:(v:Language)=>void;t:(sw:string,en:string)=>string}|null>(null);
export function LanguageProvider({children}:{children:ReactNode}){
 const [language,setLanguageState]=useState<Language>(()=>localStorage.getItem('pesatrack_language')==='en'?'en':'sw');
 const setLanguage=(v:Language)=>{localStorage.setItem('pesatrack_language',v);setLanguageState(v);};
 const value=useMemo(()=>({language,setLanguage,t:(sw:string,en:string)=>language==='sw'?sw:en}),[language]);
 return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useLanguage(){const value=useContext(LanguageContext);if(!value)throw new Error('useLanguage must be used within LanguageProvider');return value;}
