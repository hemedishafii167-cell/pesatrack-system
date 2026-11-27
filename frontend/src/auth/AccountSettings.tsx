import {useState} from 'react';
import {useAuth} from './AuthContext';
import {useLanguage} from '../i18n/LanguageContext';
import './AccountSettings.css';

export default function AccountSettings({onBack}:{onBack:()=>void}){
 const {user,api,updateUser,signOut}=useAuth();
 const {language,setLanguage,t}=useLanguage();
 const [name,setName]=useState(user?.fullName||'');
 const [email,setEmail]=useState(user?.email||'');
 const [currency,setCurrency]=useState(user?.reportingCurrency||'TZS');
 const [currentPassword,setCurrentPassword]=useState('');
 const [newPassword,setNewPassword]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 async function saveProfile(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');setMessage('');try{const u=await api('/auth/me',{method:'PUT',body:JSON.stringify({fullName:name,email,reportingCurrency:currency})});updateUser(u);setMessage(t('Taarifa za akaunti zimehifadhiwa.','Account details have been saved.'));}catch(x:any){setError(x.message);}finally{setBusy(false);}}
 async function changePassword(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');setMessage('');try{await api('/auth/change-password',{method:'POST',body:JSON.stringify({currentPassword,newPassword})});setMessage(t('Password imebadilishwa. Tafadhali login tena.','Password changed. Please sign in again.'));await signOut();}catch(x:any){setError(x.message);}finally{setBusy(false);}}
 async function logoutAll(){if(!confirm(t('Unataka kutoka kwenye vifaa vyote?','Sign out from all devices?')))return;try{await api('/auth/logout-all',{method:'POST'});await signOut();}catch(x:any){setError(x.message);}}
 return <main className="settings-wrap">
 <button className="back-link" onClick={onBack}>← {t('Rudi kwenye dashibodi','Back to dashboard')}</button>
 <header><span className="settings-kicker">PESATRACK / {t('AKAUNTI','ACCOUNT')}</span><h1>{t('Mipangilio ya Akaunti','Account Settings')}</h1><p>{t('Simamia taarifa zako na usalama wa akaunti.','Manage your profile information and account security.')}</p></header>
 {message&&<div className="settings-success">{message}</div>}{error&&<div className="settings-error">{error}</div>}
 <section className="settings-card"><h2>{t('Lugha','Language')}</h2><p>{t('Chagua lugha ya kutumia kwenye PesaTrack. Mabadiliko yanahifadhiwa kwenye kifaa hiki.','Choose the language used across PesaTrack. Your preference is saved on this device.')}</p><label>{t('Lugha ya programu','Application language')}<select value={language} onChange={e=>setLanguage(e.target.value as 'sw'|'en')}><option value="sw">Kiswahili</option><option value="en">English</option></select></label></section>
 <section className="settings-card"><h2>{t('Taarifa Binafsi','Personal Information')}</h2><form onSubmit={saveProfile}><label>{t('Jina kamili','Full name')}<input value={name} onChange={e=>setName(e.target.value)} required minLength={2}/></label><label>{t('Barua pepe','Email address')}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>{t('Sarafu ya msingi ya taarifa','Default reporting currency')}<select value={currency} onChange={e=>setCurrency(e.target.value)}>{['TZS','USD','EUR','GBP','KES','UGX','ZAR'].map(c=><option key={c}>{c}</option>)}</select></label><button disabled={busy} className="primary-btn">{busy?t('Inahifadhi...','Saving...'):t('Hifadhi mabadiliko','Save changes')}</button></form><small>{t('Mwanachama tangu:','Member since:')} {user?.createdAt?new Date(user.createdAt).toLocaleDateString():t('Akaunti iko hai','Account active')}</small></section>
 <section className="settings-card"><h2>{t('Badilisha Nenosiri','Change Password')}</h2><form onSubmit={changePassword}><label>{t('Nenosiri la sasa','Current password')}<input type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} required/></label><label>{t('Nenosiri jipya','New password')}<input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} minLength={10} required/><small>{t('Angalau herufi 10, herufi kubwa na ndogo, namba na alama maalum.','At least 10 characters, including uppercase, lowercase, a number and a symbol.')}</small></label><button disabled={busy} className="primary-btn">{t('Sasisha nenosiri','Update password')}</button></form></section>
 <section className="settings-card danger-card"><h2>{t('Vipindi vya Kuingia na Kutoka','Sessions & Logout')}</h2><p>{t('Kutoka kunafunga kipindi cha kifaa hiki. Kutoka kwenye vifaa vyote kunafunga vipindi vyote.','Sign out closes this device session. Sign out from all devices closes every session.')}</p><div className="settings-actions"><button className="outline-btn" onClick={logoutAll}>{t('Toka kwenye vifaa vyote','Sign out from all devices')}</button><button className="danger-btn" onClick={()=>void signOut()}>{t('Toka','Sign out')}</button></div></section>
 </main>;
}
