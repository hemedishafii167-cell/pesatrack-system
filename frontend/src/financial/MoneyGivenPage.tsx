import {useEffect,useState,type FormEvent} from 'react';
import {useAuth} from '../auth/AuthContext';
import {useLanguage} from '../i18n/LanguageContext';
import {HandCoins,Download,Printer,RefreshCw} from 'lucide-react';
type Account={id:string;name:string;currency:string;balance:string};
type Receipt={id:string;receiptNumber:string;recipientName:string;purpose?:string|null;moneyGivenType:'LOAN'|'GIFT'|'DONATION'|'OTHER';amount:string;interestAmount?:string;totalAmount?:string;currency:string;occurredAt:string;description?:string;originatedDebt?:{direction:'I_OWE'|'OWED_TO_ME'}|null;ledger?:{account?:{name:string}}[]};
export default function MoneyGivenPage(){
 const {api,user}=useAuth();const {t}=useLanguage();
 const [accounts,setAccounts]=useState<Account[]>([]);const [rows,setRows]=useState<Receipt[]>([]);
 const [accountId,setAccountId]=useState('');const [recipient,setRecipient]=useState('');const [amount,setAmount]=useState('');const [interestAmount,setInterestAmount]=useState('0');const [type,setType]=useState<'LOAN'|'GIFT'|'DONATION'|'OTHER'>('LOAN');const [purpose,setPurpose]=useState('');const [dueDate,setDueDate]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [message,setMessage]=useState('');const [receipt,setReceipt]=useState<Receipt|null>(null);const [receiptSearch,setReceiptSearch]=useState('');
 async function load(){try{const [a,tx]=await Promise.all([api('/financial/accounts'),api('/financial/transactions?limit=200')]);setAccounts(a);setRows(tx.filter((x:Receipt)=>Boolean(x.receiptNumber)&&x.originatedDebt?.direction!=='I_OWE'&&!x.description?.startsWith('Loan received')));if(!accountId&&a.length)setAccountId(a[0].id);}catch(e:any){setError(e.message||'Failed to load data');}}
 useEffect(()=>{void load();},[]);
 const selected=accounts.find(a=>a.id===accountId);const visibleRows=rows.filter(r=>`${r.receiptNumber} ${r.recipientName} ${r.moneyGivenType}`.toLowerCase().includes(receiptSearch.toLowerCase()));
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError('');setMessage('');try{const tx=await api('/financial/money-given',{method:'POST',body:JSON.stringify({accountId,recipientName:recipient,amount,interestAmount:type==='LOAN'?interestAmount:'0',type,purpose:purpose||undefined,dueDate:dueDate||undefined,idempotencyKey:crypto.randomUUID()})});setReceipt(tx);setRecipient('');setAmount('');setInterestAmount('0');setPurpose('');setDueDate('');setMessage(t('Muamala umehifadhiwa na risiti imetengenezwa.','Payment recorded and receipt generated.'));await load();}catch(e:any){setError(e.message||'Unable to save');}finally{setBusy(false);}}
 function printReceipt(r:Receipt){setReceipt(r);setTimeout(()=>window.print(),150);}
 function receiptMessage(r:Receipt){
  const accountName=r.ledger?.[0]?.account?.name||'PesaTrack account';
  return `PesaTrack receipt: ${r.receiptNumber}\nRecipient: ${r.recipientName}\nAmount: ${fmt(r.amount,r.currency)}\nType: ${r.moneyGivenType}\nPurpose: ${r.purpose||'—'}\nAccount: ${accountName}\nDate: ${new Date(r.occurredAt).toLocaleString()}\n\nPlease attach the PDF saved from PesaTrack.`;
 }
 function shareWhatsApp(r:Receipt){window.open(`https://wa.me/?text=${encodeURIComponent(receiptMessage(r))}`,'_blank','noopener,noreferrer');}
 function shareEmail(r:Receipt){window.location.href=`mailto:?subject=${encodeURIComponent(`PesaTrack receipt ${r.receiptNumber}`)}&body=${encodeURIComponent(receiptMessage(r))}`;}

 const fmt=(v:string,c:string)=>new Intl.NumberFormat('en-TZ',{style:'currency',currency:c,maximumFractionDigits:2}).format(Number(v));
 return <div className="financial-page money-given-page">
  <div className="financial-head"><div><span className="settings-kicker">PESATRACK / PAYMENTS</span><h1>{t('Fedha nilizowapa watu','Money Given')}</h1><p>{t('Rekodi mikopo, zawadi na malipo; salio la akaunti litapunguzwa moja kwa moja.','Record loans, gifts and payments; your selected account is debited automatically.')}</p></div><button className="outline-btn" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button></div>
  {error&&<div className="settings-error">{error}</div>}{message&&<div className="settings-success">{message}</div>}
  <section className="mg-intro-grid">
   <div className="mg-intro-copy"><span className="settings-kicker">PESATRACK / OUTGOING PAYMENTS</span><h2>{t('Dhibiti fedha ulizowapa wengine','Manage money given to others')}</h2><p>{t('Rekodi mikopo, zawadi na michango. Mikopo utakayopokea itaonekana kwenye sehemu ya Debts.','Record loans, gifts and donations. Loans you receive are managed under Debts.')}</p></div>
   <div className="mg-stat"><span>{t('Risiti zilizotengenezwa','Generated receipts')}</span><strong>{rows.length}</strong><small>{t('Miamala ya fedha ulizotoa','Outgoing money records')}</small></div>
  </section>
  <section className="settings-card mg-form-card"><div className="mg-section-heading"><div><span className="mg-step">01 / NEW RECORD</span><h2>{t('Toa fedha','Give money')}</h2><p>{t('Jaza taarifa za mpokeaji na kiasi cha fedha.','Enter recipient and payment details.')}</p></div><HandCoins size={24}/></div><form className="finance-form mg-form" onSubmit={submit}>
   <label>{t('Jina la mpokeaji','Recipient name')}<input value={recipient} onChange={e=>setRecipient(e.target.value)} required minLength={2} maxLength={120} placeholder="Jina kamili"/></label>
   <label>{t('Akaunti ya kutoa fedha','Pay from account')}<select value={accountId} onChange={e=>setAccountId(e.target.value)} required>{accounts.map(a=><option key={a.id} value={a.id}>{a.name} · {a.currency} · Balance {fmt(a.balance,a.currency)}</option>)}</select></label>
   <label>{t('Kiasi','Amount')}<input type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required/></label>
   {type==='LOAN'&&<><label>{t('Riba (kiasi)','Interest amount')}<input type="number" min="0" step="0.01" value={interestAmount} onChange={e=>setInterestAmount(e.target.value)}/></label><div className="money-given-preview mg-total-preview"><small>{t('Jumla ya kurejeshewa','Total expected back')}</small><b>{fmt(String(Number(amount||0)+Number(interestAmount||0)),selected?.currency||'TZS')}</b></div></>}
   <label>{t('Aina ya kutoa fedha','Payment type')}<select value={type} onChange={e=>setType(e.target.value as any)}><option value="LOAN">Loan / Mkopo</option><option value="GIFT">Gift / Zawadi</option><option value="DONATION">Donation / Mchango</option><option value="OTHER">Other</option></select></label>
   <label>{t('Sababu / Maelezo','Purpose / Notes')}<input value={purpose} onChange={e=>setPurpose(e.target.value)} maxLength={500}/></label>
   {type==='LOAN'&&<label>{t('Tarehe ya kurejesha (hiari)','Due date (optional)')}<input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}/></label>}
   {selected&&<div className="money-given-preview mg-balance-preview"><div><small>Balance before</small><strong>{fmt(selected.balance,selected.currency)}</strong></div><div><small>Balance after this payment</small><b>{fmt(String(Number(selected.balance)-Number(amount||0)),selected.currency)}</b></div></div>}
   <button className="primary-btn mg-submit" disabled={busy||!accounts.length}>{busy?t('Inahifadhi...','Saving...'):t('Toa fedha na tengeneza risiti','Give money & generate receipt')}</button>
  </form></section>
  <section className="settings-card mg-receipts-card"><div className="mg-receipts-head"><div><span className="mg-step">02 / HISTORY</span><h2>{t('Risiti zilizotengenezwa','Generated receipts')}</h2><p>{t('Tafuta na fungua risiti za mikopo na fedha ulizotoa.','Search and manage receipts for money you have given.')}</p></div><label className="mg-search"><span>Search receipts</span><input value={receiptSearch} onChange={e=>setReceiptSearch(e.target.value)} placeholder="Receipt, recipient or type"/></label></div><div className="mg-receipt-list">{visibleRows.map(r=><article className="mg-receipt-row" key={r.id}><div className="mg-receipt-main"><span className="mg-receipt-icon"><HandCoins size={18}/></span><div><strong>{r.recipientName}</strong><small>{r.receiptNumber}</small></div></div><span className={`mg-type-badge mg-type-${r.moneyGivenType.toLowerCase()}`}>{r.moneyGivenType}</span><div className="mg-receipt-date"><small>DATE</small><strong>{new Date(r.occurredAt).toLocaleDateString()}</strong></div><div className="mg-receipt-amount"><small>AMOUNT</small><strong>{fmt(r.amount,r.currency)}</strong></div><div className="receipt-row-actions"><button className="outline-btn" onClick={()=>setReceipt(r)}>View</button><button className="outline-btn" onClick={()=>printReceipt(r)}><Printer size={14}/> PDF</button><button className="outline-btn" onClick={()=>shareWhatsApp(r)}>WhatsApp</button></div></article>)}{!visibleRows.length&&<div className="mg-empty">{rows.length?'No matching receipts.':'No receipts yet.'}</div>}</div></section>
  {receipt&&<div className="receipt-modal no-print">
   <div className="receipt-modal-card">
    <div className="receipt-modal-head"><div><b>Receipt preview</b><small>{receipt.receiptNumber}</small></div><button className="outline-btn" onClick={()=>setReceipt(null)}>Close</button></div>
    <div className="receipt-sheet">
     <div className="receipt-hero">
      <div className="receipt-brand"><img className="receipt-logo" src="/pesatrack-logo.png" alt="PesaTrack Personal Finance" /><span className="receipt-official">OFFICIAL RECEIPT</span></div>
      <h1>{receipt.description?.startsWith('Loan received')?'LOAN RECEIPT – FUNDS RECEIVED':'PAYMENT RECEIPT'}</h1>
      <p className="receipt-no">{receipt.receiptNumber}</p>
      <div className="receipt-amount">{fmt(receipt.amount,receipt.currency)}</div>
      <p className="receipt-status">TRANSACTION RECORDED</p>
     </div>
     <div className="receipt-parties">
      {receipt.description?.startsWith('Loan received')?<><div><small>RECEIVED FROM</small><b>{receipt.recipientName}</b></div><div><small>RECEIVED BY</small><b>{user?.fullName||'PesaTrack user'}</b></div></>:<><div><small>PAID BY</small><b>{user?.fullName||'PesaTrack user'}</b></div><div><small>PAID TO</small><b>{receipt.recipientName}</b></div></>}
     </div>
     <h2 className="receipt-section-title">PAYMENT DETAILS</h2>
     <div className="receipt-lines">
      <p><span>Payment type</span><b>{receipt.moneyGivenType}</b></p>{receipt.moneyGivenType==='LOAN'&&<><p><span>Principal</span><b>{fmt(receipt.amount,receipt.currency)}</b></p><p><span>Interest</span><b>{fmt(receipt.interestAmount||'0',receipt.currency)}</b></p><p><span>Total expected back</span><b>{fmt(receipt.totalAmount||String(Number(receipt.amount)+Number(receipt.interestAmount||0)),receipt.currency)}</b></p></>}<p><span>Purpose</span><b>{receipt.purpose||'—'}</b></p>
      <p><span>Account</span><b>{receipt.ledger?.[0]?.account?.name||'—'}</b></p><p><span>Date</span><b>{new Date(receipt.occurredAt).toLocaleString()}</b></p><p><span>Receipt number</span><b>{receipt.receiptNumber}</b></p>
     </div>
     <div className="receipt-note"><b>PAYMENT CONFIRMATION</b><span>This receipt confirms that the transaction was recorded in PesaTrack.</span></div>
     <div className="receipt-signatures"><span>Issuer signature</span><span>Recipient acknowledgement</span></div>
     <div className="receipt-footer">PesaTrack Personal Finance · Keep this receipt for your records</div>
    </div>
    <div className="receipt-modal-actions"><button className="primary-btn" onClick={()=>printReceipt(receipt)}><Printer size={15}/> Save / Print PDF</button><button className="outline-btn" onClick={()=>shareWhatsApp(receipt)}>Share on WhatsApp</button><button className="outline-btn" onClick={()=>shareEmail(receipt)}>Share by email</button></div>
    <p className="receipt-share-hint">To send the actual PDF file: save the PDF first, then attach it in WhatsApp or email. Share buttons prepare the receipt details and reference number.</p>
   </div>
  </div>}
  <div className="receipt-print">{receipt&&<div className="receipt-sheet">
   <div className="receipt-hero">
    <div className="receipt-brand"><img className="receipt-logo" src="/pesatrack-logo.png" alt="PesaTrack Personal Finance" /><span className="receipt-official">OFFICIAL RECEIPT</span></div>
    <h1>{receipt.description?.startsWith('Loan received')?'LOAN RECEIPT – FUNDS RECEIVED':'PAYMENT RECEIPT'}</h1><p className="receipt-no">{receipt.receiptNumber}</p>
    <div className="receipt-amount">{fmt(receipt.amount,receipt.currency)}</div><p className="receipt-status">TRANSACTION RECORDED</p>
   </div>
   <div className="receipt-parties">{receipt.description?.startsWith('Loan received')?<><div><small>RECEIVED FROM</small><b>{receipt.recipientName}</b></div><div><small>RECEIVED BY</small><b>{user?.fullName||'PesaTrack user'}</b></div></>:<><div><small>PAID BY</small><b>{user?.fullName||'PesaTrack user'}</b></div><div><small>PAID TO</small><b>{receipt.recipientName}</b></div></>}</div>
   <h2 className="receipt-section-title">PAYMENT DETAILS</h2>
   <div className="receipt-lines"><p><span>Payment type</span><b>{receipt.moneyGivenType}</b></p>{receipt.moneyGivenType==='LOAN'&&<><p><span>Principal</span><b>{fmt(receipt.amount,receipt.currency)}</b></p><p><span>Interest</span><b>{fmt(receipt.interestAmount||'0',receipt.currency)}</b></p><p><span>Total expected back</span><b>{fmt(receipt.totalAmount||String(Number(receipt.amount)+Number(receipt.interestAmount||0)),receipt.currency)}</b></p></>}<p><span>Purpose</span><b>{receipt.purpose||'—'}</b></p><p><span>Account</span><b>{receipt.ledger?.[0]?.account?.name||'—'}</b></p><p><span>Date</span><b>{new Date(receipt.occurredAt).toLocaleString()}</b></p><p><span>Receipt number</span><b>{receipt.receiptNumber}</b></p></div>
   <div className="receipt-note"><b>PAYMENT CONFIRMATION</b><span>This receipt confirms that the transaction was recorded in PesaTrack.</span></div>
   <div className="receipt-signatures"><span>Issuer signature</span><span>Recipient acknowledgement</span></div>
   <div className="receipt-footer">PesaTrack Personal Finance · Keep this receipt for your records</div>
  </div>}</div>
  <style>{`

.money-given-page{max-width:1440px}
.mg-intro-grid{display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:18px;margin:8px 0 22px}
.mg-intro-copy,.mg-stat{border:1px solid var(--border,#dce5df);border-radius:16px;background:var(--card,#fff);padding:22px 24px}
.mg-intro-copy h2{font-size:22px;margin:7px 0 6px;color:var(--text,#17352a)}
.mg-intro-copy p,.mg-section-heading p,.mg-receipts-head p{color:var(--muted,#718078);font-size:13px;line-height:1.55;margin:0}
.mg-stat{display:flex;flex-direction:column;justify-content:center;gap:5px;background:#f0f6f2}
.mg-stat span,.mg-stat small{font-size:12px;color:#63756b}.mg-stat strong{font-size:30px;color:#075d43}
.mg-form-card,.mg-receipts-card{padding:24px clamp(18px,2.5vw,30px);margin-bottom:18px}
.mg-section-heading{display:flex;justify-content:space-between;align-items:center;color:#087b58;margin-bottom:18px}
.mg-section-heading h2,.mg-receipts-head h2{font-size:19px;color:var(--text,#17352a);margin:5px 0}
.mg-step{font-size:10px;letter-spacing:1.2px;font-weight:800;color:#0b815e}
.mg-form{margin:20px 0 0;gap:17px 18px}
.mg-form label{font-size:12px;color:var(--text,#23372e)}
.mg-form input,.mg-form select{min-height:46px;border-radius:10px;background:var(--input,#fff)}
.mg-total-preview{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:16px 18px;background:#eff6f1;border:1px solid #e0ece4}
.mg-total-preview small{font-size:13px}.mg-total-preview b{font-size:21px;color:#075d43}
.mg-balance-preview{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px 18px}
.mg-balance-preview>div{display:flex;flex-direction:column;gap:5px}
.mg-balance-preview strong,.mg-balance-preview b{text-align:left;font-size:16px;color:#17352a}
.mg-submit{grid-column:1/-1;width:100%;min-height:48px;justify-content:center;margin-top:2px}
.mg-receipts-head{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:18px}
.mg-search{display:flex;flex-direction:column;gap:6px;font-size:11px;font-weight:700;color:#66756d;width:min(320px,100%)}
.mg-search input{border:1px solid #d8e0db;border-radius:10px;padding:11px 13px;font:inherit;font-weight:500;min-width:0}
.mg-receipt-list{display:flex;flex-direction:column}
.mg-receipt-row{display:grid;grid-template-columns:minmax(180px,1.5fr) 110px 115px 145px auto;align-items:center;gap:16px;padding:15px 2px;border-top:1px solid var(--border,#e5ebe7)}
.mg-receipt-main{display:flex;align-items:center;gap:11px;min-width:0}
.mg-receipt-icon{width:38px;height:38px;display:grid;place-items:center;flex:0 0 38px;border-radius:11px;background:#e9f4ed;color:#087b58}
.mg-receipt-main>div{display:flex;flex-direction:column;gap:4px;min-width:0}
.mg-receipt-main strong{font-size:14px;color:var(--text,#17352a)}
.mg-receipt-main small{font-size:11px;color:#78877e;overflow-wrap:anywhere}
.mg-type-badge{font-size:10px;font-weight:800;letter-spacing:.4px;border-radius:20px;padding:6px 9px;background:#eef3ef;color:#53645a;width:max-content}
.mg-type-loan{background:#e8f3ed;color:#08734f}.mg-type-gift{background:#f4effb;color:#7251a1}.mg-type-donation{background:#fff5e6;color:#98651c}
.mg-receipt-date,.mg-receipt-amount{display:flex;flex-direction:column;gap:4px}
.mg-receipt-date small,.mg-receipt-amount small{font-size:9px;letter-spacing:.7px;color:#829087;font-weight:800}
.mg-receipt-date strong{font-size:12px}.mg-receipt-amount strong{font-size:13px;color:#075d43;white-space:nowrap}
.mg-receipt-row .receipt-row-actions{justify-content:flex-end}
.mg-receipt-row .outline-btn{padding:8px 10px;font-size:11px;white-space:nowrap}
.mg-empty{padding:30px;text-align:center;color:#7b8981;font-size:13px}
@media(max-width:1050px){.mg-receipt-row{grid-template-columns:minmax(180px,1fr) 100px 110px 130px}.mg-receipt-row .receipt-row-actions{grid-column:1/-1;justify-content:flex-start}}
@media(max-width:680px){.mg-intro-grid{grid-template-columns:1fr}.mg-stat{padding:16px 20px}.mg-receipts-head{align-items:stretch;flex-direction:column}.mg-search{width:100%}.mg-receipt-row{grid-template-columns:1fr 1fr;gap:12px;padding:16px 0}.mg-receipt-main{grid-column:1/-1}.mg-receipt-row .receipt-row-actions{grid-column:1/-1;justify-content:flex-start}.mg-balance-preview{grid-template-columns:1fr}.mg-form{grid-template-columns:1fr}.mg-total-preview,.mg-submit{grid-column:1}.mg-receipt-amount{align-items:flex-end}}
/* Light theme: keep all receipt information readable regardless of OS color preference. */
.money-given-page .mg-stat span,
.money-given-page .mg-stat small,
.money-given-page .mg-intro-copy p,
.money-given-page .mg-section-heading p,
.money-given-page .mg-receipts-head p,
.money-given-page .mg-receipt-main small,
.money-given-page .mg-receipt-date small,
.money-given-page .mg-receipt-date strong,
.money-given-page .mg-empty,
.money-given-page .mg-search {color:#52645a}
.money-given-page .mg-receipt-main strong,
.money-given-page .mg-receipt-amount strong,
.money-given-page .mg-balance-preview strong,
.money-given-page .mg-balance-preview b,
.money-given-page .money-given-preview strong,
.money-given-page .money-given-preview b {color:#123f31}
.money-given-page .mg-search input {background:#fff;color:#14231d;border:1px solid #cbd8cf}
.money-given-page .mg-search input::placeholder {color:#718178;opacity:1}
.money-given-page .mg-receipt-row .outline-btn {background:#fff;color:#123f31;border:1px solid #aebfb4;opacity:1}
.money-given-page .mg-receipt-row .outline-btn:hover {background:#edf5ef;border-color:#087b58;color:#075d43}
.money-given-page .mg-total-preview,
.money-given-page .mg-balance-preview {background:#edf5ef;color:#17352a;border:1px solid #d8e8dd}
.money-given-page .mg-type-badge {opacity:1}
.app.dark .money-given-page .mg-intro-copy,
.app.dark .money-given-page .mg-form-card,
.app.dark .money-given-page .mg-receipts-card {color:#e8f0eb}
.app.dark .money-given-page .mg-stat,
.app.dark .money-given-page .mg-total-preview,
.app.dark .money-given-page .mg-balance-preview {background:#173b2e;border-color:#315747;color:#e8f0eb}
.app.dark .money-given-page .mg-receipt-main strong,
.app.dark .money-given-page .mg-receipt-date strong,
.app.dark .money-given-page .mg-receipt-amount strong,
.app.dark .money-given-page .mg-balance-preview strong,
.app.dark .money-given-page .mg-balance-preview b,
.app.dark .money-given-page .money-given-preview strong,
.app.dark .money-given-page .money-given-preview b {color:#f0f7f2}
.app.dark .money-given-page .mg-receipt-main small,
.app.dark .money-given-page .mg-receipt-date small,
.app.dark .money-given-page .mg-search {color:#c1d2c8}
.app.dark .money-given-page .mg-search input {background:#102a22;color:#f0f7f2;border-color:#466454}
.app.dark .money-given-page .mg-search input::placeholder {color:#b5c7bd}
.app.dark .money-given-page .mg-receipt-row .outline-btn {background:#173b2e;color:#f0f7f2;border-color:#527261}
.app.dark .money-given-page .mg-receipt-row .outline-btn:hover {background:#245440;border-color:#d4af37}
\n.money-given-preview{grid-column:1/-1;background:#f1f6f2;border-radius:12px;padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:6px}
.money-given-preview small{color:#66756d}.money-given-preview strong,.money-given-preview b{text-align:right}
.receipt-row-actions{display:flex;flex-wrap:wrap;gap:6px}
.receipt-modal{position:fixed;z-index:2000;inset:0;background:rgba(8,25,18,.58);display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto}
.receipt-modal-card{background:#fff;border-radius:18px;width:min(820px,100%);max-height:92vh;overflow:auto;padding:22px;color:#17251f;box-shadow:0 24px 70px rgba(0,0,0,.22)}
.receipt-modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
.receipt-modal-head small{display:block;color:#66756d;margin-top:4px}
.receipt-sheet{position:relative;isolation:isolate;overflow:hidden;max-width:760px;margin:0 auto;padding:30px;border:1px solid #dfd1ad;border-radius:10px;color:#20352b;background:#f5ebd2;font-family:Arial,sans-serif}
.receipt-sheet:before{content:"PESATRACK";position:absolute;z-index:0;top:48%;left:50%;transform:translate(-50%,-50%) rotate(-28deg);font-size:clamp(42px,9vw,82px);font-weight:800;letter-spacing:5px;white-space:nowrap;color:rgba(6,78,59,.055);pointer-events:none}
.receipt-sheet:after{content:"PERSONAL FINANCE";position:absolute;z-index:0;top:57%;left:50%;transform:translate(-50%,-50%) rotate(-28deg);font-size:14px;font-weight:700;letter-spacing:7px;color:rgba(6,78,59,.07);white-space:nowrap;pointer-events:none}
.receipt-sheet>*{position:relative;z-index:1}
.receipt-hero{background:transparent;color:#20352b;margin:-30px -30px 20px;padding:24px 30px 18px;border-radius:9px 9px 0 0;border-bottom:1px solid #d9c79d}
.receipt-brand{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:18px}
.receipt-logo{display:block;width:190px;max-width:55%;height:auto;object-fit:contain;background:transparent;border-radius:0;padding:0}
.receipt-official{font-size:9px;font-weight:800;letter-spacing:1.2px;color:#064e3b;border:1px solid #c9ad69;padding:7px 9px;border-radius:4px}
.receipt-sheet h1{color:#064e3b;text-align:center;margin:10px 0 5px;font-size:20px;letter-spacing:1px}
.receipt-no{text-align:center;color:#74633d;font-size:11px;margin:0}
.receipt-amount{text-align:center;font-size:32px;font-weight:800;color:#064e3b;padding:15px 0 3px}
.receipt-status{text-align:center;color:#74633d;font-size:8px;font-weight:700;letter-spacing:1.6px;margin:0}
.receipt-parties{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:18px 0 22px}
.receipt-parties>div{background:rgba(255,255,255,.42);border:1px solid #e2d5b8;border-left:3px solid #c9ad69;border-radius:6px;padding:12px 14px;min-width:0}
.receipt-parties small{display:block;color:#74633d;font-size:9px;font-weight:800;letter-spacing:1px;margin-bottom:7px}
.receipt-parties b{display:block;color:#064e3b;font-size:13px;overflow-wrap:anywhere}
.receipt-section-title{font-size:10px;letter-spacing:1.1px;color:#064e3b;margin:0 0 8px}
.receipt-lines{border:1px solid #dfd1ad;border-radius:6px;overflow:hidden;background:rgba(255,255,255,.26)}
.receipt-lines p{margin:0;padding:9px 12px;display:flex;justify-content:space-between;gap:18px;border-bottom:1px solid rgba(160,137,87,.18);font-size:11px}
.receipt-lines p:last-child{border-bottom:0}
.receipt-lines p:nth-child(odd){background:rgba(255,255,255,.28)}
.receipt-lines p span{color:#74633d}.receipt-lines p b{text-align:right;color:#20352b;overflow-wrap:anywhere}
.receipt-note{display:flex;flex-direction:column;gap:6px;margin-top:14px;padding:12px 14px;background:rgba(255,255,255,.38);border-left:3px solid #c9ad69;border-radius:4px;color:#064e3b;font-size:10px}
.receipt-note b{font-size:9px;letter-spacing:1px}.receipt-note span{line-height:1.5}
.receipt-signatures{display:flex;justify-content:space-between;gap:24px;margin-top:44px}
.receipt-signatures span{border-top:1px solid #8f846b;padding-top:8px;width:42%;font-size:9px;color:#5e604f}
.receipt-footer{text-align:center;color:#746b56;font-size:8px;margin-top:20px;padding-top:9px;border-top:1px solid #dfd1ad}
.receipt-modal-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.receipt-share-hint{font-size:12px;color:#66756d;margin:12px 0 0}
.receipt-print{display:none}
@media(max-width:600px){.receipt-modal{padding:8px}.receipt-modal-card{padding:12px}.receipt-sheet{padding:18px}.receipt-hero{margin:-18px -18px 16px;padding:18px}.receipt-amount{font-size:27px}.receipt-parties{gap:7px}.receipt-parties>div{padding:10px}.receipt-parties b{font-size:12px}.receipt-lines p{font-size:11px;padding:9px}.receipt-signatures{margin-top:38px}}
@media print{
 @page{size:A4;margin:14mm}
 body *{visibility:hidden!important}
 .receipt-print,.receipt-print *{visibility:visible!important}
 .receipt-print{display:block!important;position:absolute;inset:0;background:#f5ebd2!important;padding:0}
 .receipt-print .receipt-sheet{position:relative;isolation:isolate;overflow:hidden;max-width:none;margin:0;padding:26px;border:1px solid #dfd1ad;border-radius:0;color:#20352b;background:#f5ebd2!important;font-family:Arial,sans-serif;print-color-adjust:exact;-webkit-print-color-adjust:exact}
 .receipt-print .receipt-sheet:before{content:"PESATRACK";position:absolute;z-index:0;top:48%;left:50%;transform:translate(-50%,-50%) rotate(-28deg);font-size:76px;font-weight:800;letter-spacing:5px;white-space:nowrap;color:rgba(6,78,59,.055);pointer-events:none}
 .receipt-print .receipt-sheet:after{content:"PERSONAL FINANCE";position:absolute;z-index:0;top:57%;left:50%;transform:translate(-50%,-50%) rotate(-28deg);font-size:14px;font-weight:700;letter-spacing:7px;color:rgba(6,78,59,.07);white-space:nowrap;pointer-events:none}
 .receipt-print .receipt-sheet>*{position:relative;z-index:1}
 .receipt-print .receipt-hero{margin:-26px -26px 20px;padding:22px 26px 18px;background:transparent!important;color:#20352b!important;border-bottom:1px solid #d9c79d}
 .receipt-print .receipt-brand{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
 .receipt-print .receipt-logo{display:block;width:190px;max-width:55%;height:auto;object-fit:contain;background:transparent;padding:0}
 .receipt-print .receipt-sheet h1{color:#064e3b;text-align:center;margin:10px 0 5px}
 .receipt-print .receipt-no,.receipt-print .receipt-status{color:#74633d}
 .receipt-print .receipt-amount{color:#064e3b;font-size:32px;text-align:center}
 .receipt-print .receipt-parties{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:18px 0 22px}
 .receipt-print .receipt-parties>div{background:rgba(255,255,255,.42)!important;border-left:3px solid #c9ad69;padding:12px}
 .receipt-print .receipt-lines{border:1px solid #dfd1ad;background:rgba(255,255,255,.26)}
 .receipt-print .receipt-lines p{display:flex;justify-content:space-between;padding:9px 12px}
 .receipt-print .receipt-note{background:rgba(255,255,255,.38)!important;border-left:3px solid #c9ad69;padding:12px}
 .receipt-print .receipt-signatures{display:flex;justify-content:space-between;margin-top:44px}
 .receipt-print .receipt-footer{text-align:center;margin-top:20px}
 .receipt-modal{display:none!important}
}
`}</style>
 </div>;
}
