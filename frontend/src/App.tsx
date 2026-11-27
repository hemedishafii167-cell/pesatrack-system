import { useEffect, useMemo, useState } from 'react';
import { useAuth } from './auth/AuthContext';
import AccountSettings from './auth/AccountSettings';
import FinancialWorkspace from './financial/FinancialWorkspace';
import ReportsPage from './reports/ReportsPage';
import MoneyGivenPage from './financial/MoneyGivenPage';
import BudgetPage from './financial/BudgetPage';
import SavingsGoalsPage from './financial/SavingsGoalsPage';
import RecurringBillsPage from './financial/RecurringBillsPage';
import FinancialCalendarPage from './financial/FinancialCalendarPage';
import NetWorthPage from './financial/NetWorthPage';
import FinancialIntelligencePage from './financial/FinancialIntelligencePage';
import AiMoneyAssistantPage from './financial/AiMoneyAssistantPage';
import {useLanguage} from './i18n/LanguageContext';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import {
  ArrowDownLeft, ArrowUpRight, Bell, CalendarClock, CalendarDays, CircleHelp, CreditCard, HandCoins,
  CheckCheck,
  LayoutDashboard, LogOut, Menu, Plus, Search, Settings, ShieldCheck, FileText,
  Sparkles, Target, Wallet, X, TrendingUp, MoreHorizontal, Tags, RefreshCw,
} from 'lucide-react';

const money = (n: number) => new Intl.NumberFormat('en-TZ', {
  style: 'currency', currency: 'TZS', maximumFractionDigits: 0,
}).format(n);

const nav = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'Transactions', icon: ArrowUpRight },
  { label: 'Accounts', icon: Wallet },
  { label: 'Income', icon: ArrowDownLeft },
  { label: 'Expenses', icon: ArrowUpRight },
  { label: 'Budgets', icon: Target },
  { label: 'Categories', icon: Tags },
  { label: 'Debts', icon: CreditCard },
  { label: 'Money Given', icon: HandCoins },
  { label: 'Reports', icon: FileText },
  { label: 'Savings goals', icon: Target },
  { label: 'Recurring bills', icon: CalendarClock },
  { label: 'Financial calendar', icon: CalendarDays },
  { label: 'Net Worth', icon: TrendingUp },
  { label: 'Financial intelligence', icon: Sparkles },
  { label: 'AI Money Assistant', icon: Sparkles },
];

type DashAccount={id:string;name:string;type:string;currency:string;balance:string};
type DashTx={id:string;type:string;description?:string;amount:string;currency:string;occurredAt:string;category?:{name:string}|null;ledger?:{account:{name:string}}[]};
type DashDebt={id:string;direction:'I_OWE'|'OWED_TO_ME';currency:string;amount:string;outstandingAmount?:string;status:string};
type DashGoal={id:string;name:string;currency:string;percentage:number;savedAmount:string;targetAmount:string};
type ForecastData={currency:string;horizonMonths:number;startingBalance:number;averageMonthlyIncome:number;averageMonthlyExpenses:number;averageMonthlyNet:number;history:{month:string;income:number;expenses:number;net:number;hasActivity:boolean}[];projection:{month:string;income:number;expenses:number;net:number;projectedBalance:number}[];monthsWithActivity:number;hasData:boolean;method:string;limitations:string};

function App() {
  const { user, signOut, api } = useAuth();
  const {t}=useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{id:string;type:string;title:string;message:string;createdAt:string;dueAt?:string|null;readAt?:string|null}>>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState('');
  const [section, setSection] = useState<'Overview'|'Accounts'|'Transactions'|'Income'|'Expenses'|'Categories'|'Debts'|'Reports'|'Money Given'|'Budgets'|'Savings goals'|'Recurring bills'|'Financial calendar'|'Net Worth'|'Financial intelligence'|'AI Money Assistant'>('Overview');
  useEffect(() => {
    const workspace = document.querySelector('.main');
    if (workspace instanceof HTMLElement) workspace.scrollTop = 0;
  }, [section, showSettings]);
  const [dark, setDark] = useState(false);
  const [dashAccounts,setDashAccounts]=useState<DashAccount[]>([]);
  const [dashTransactions,setDashTransactions]=useState<DashTx[]>([]);
  const [dashDebts,setDashDebts]=useState<DashDebt[]>([]);
  const [dashSavingsGoals,setDashSavingsGoals]=useState<DashGoal[]>([]);
  const [dashLoading,setDashLoading]=useState(true);
  const [dashError,setDashError]=useState('');
  const [dashPeriod,setDashPeriod]=useState('month');
  const [dashFrom,setDashFrom]=useState('');
  const [dashTo,setDashTo]=useState('');
  const [dashLastRefreshed,setDashLastRefreshed]=useState<Date|null>(null);
  const [chartCurrency,setChartCurrency]=useState('TZS');
  const [cashChartMode,setCashChartMode]=useState<'line'|'bar'>('line');
  const [selectedCategory,setSelectedCategory]=useState<string>('');
  const [forecastData,setForecastData]=useState<ForecastData|null>(null);
  const [forecastLoading,setForecastLoading]=useState(false);
  const [forecastError,setForecastError]=useState('');
  const [forecastMonths,setForecastMonths]=useState(6);
  const [forecastScenario,setForecastScenario]=useState<'BASE'|'REDUCE_EXPENSES'|'INCREASE_INCOME'|'COMBINED'>('BASE');
  const [forecastRefreshKey,setForecastRefreshKey]=useState(0);
  async function loadNotifications() {
    setNotificationsLoading(true);
    setNotificationsError('');
    try {
      const items = await api('/notifications', { cache: 'no-store' });
      setNotifications(items);
      setUnreadNotifications(items.filter((item: any) => !item.readAt).length);
    } catch (e: any) {
      setNotificationsError(e.message || 'Unable to load notifications.');
    } finally {
      setNotificationsLoading(false);
    }
  }
  async function markNotificationRead(id: string) {
    try {
      await api(`/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications(rows => rows.map(row => row.id === id ? { ...row, readAt: new Date().toISOString() } : row));
      setUnreadNotifications(value => Math.max(0, value - 1));
    } catch (e: any) { setNotificationsError(e.message || 'Unable to update notification.'); }
  }
  async function markAllNotificationsRead() {
    try {
      await api('/notifications/read-all', { method: 'PATCH' });
      setNotifications(rows => rows.map(row => ({ ...row, readAt: row.readAt || new Date().toISOString() })));
      setUnreadNotifications(0);
    } catch (e: any) { setNotificationsError(e.message || 'Unable to update notifications.'); }
  }
  useEffect(() => {
    void loadNotifications();
    const timer = window.setInterval(() => { void loadNotifications(); }, 60000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => { if (notificationsOpen) void loadNotifications(); }, [notificationsOpen]);

  async function loadDashboard(){setDashLoading(true);setDashError('');try{const [a,tx,d,g]=await Promise.all([api('/financial/accounts',{cache:'no-store'}),api('/financial/transactions?limit=200',{cache:'no-store'}),api('/financial/debts',{cache:'no-store'}),api('/financial/savings-goals',{cache:'no-store'})]);setDashAccounts(a);setDashTransactions(tx);setDashDebts(d);setDashSavingsGoals(g);setDashLastRefreshed(new Date());}catch(e:any){setDashError(e.message||'Unable to load financial overview');}finally{setDashLoading(false);}}
  useEffect(()=>{if(section==='Overview')void loadDashboard();},[section]);
  useEffect(()=>{if(section!=='Overview')return;let active=true;setForecastLoading(true);setForecastError('');api(`/financial/forecast?currency=${encodeURIComponent(chartCurrency)}&months=${forecastMonths}`,{cache:'no-store'}).then((data:any)=>{if(active)setForecastData(data);}).catch((e:any)=>{if(active)setForecastError(e.message||'Unable to load cash flow forecast');}).finally(()=>{if(active)setForecastLoading(false);});return()=>{active=false;};},[section,chartCurrency,forecastMonths,forecastRefreshKey]);
  const periodBounds=useMemo(()=>{const now=new Date();const startOf=(d:Date)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,0,0,0);const endOf=(d:Date)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),23,59,59,999);let start=new Date(now.getFullYear(),now.getMonth(),1);let end=endOf(now);if(dashPeriod==='week'){start=new Date(now);start.setDate(now.getDate()-6);start=startOf(start);}else if(dashPeriod==='lastMonth'){start=new Date(now.getFullYear(),now.getMonth()-1,1);end=new Date(now.getFullYear(),now.getMonth(),0,23,59,59,999);}else if(dashPeriod==='quarter'){start=new Date(now.getFullYear(),now.getMonth()-2,1);}else if(dashPeriod==='sixMonths'){start=new Date(now.getFullYear(),now.getMonth()-5,1);}else if(dashPeriod==='year'){start=new Date(now.getFullYear(),0,1);}else if(dashPeriod==='lastYear'){start=new Date(now.getFullYear()-1,0,1);end=new Date(now.getFullYear()-1,11,31,23,59,59,999);}else if(dashPeriod==='custom'){start=dashFrom?startOf(new Date(`${dashFrom}T00:00:00`)):new Date(now.getFullYear(),now.getMonth(),1);end=dashTo?endOf(new Date(`${dashTo}T00:00:00`)):end;}return {start,end};},[dashPeriod,dashFrom,dashTo]);
  const periodTransactions=useMemo(()=>dashTransactions.filter(x=>{const date=new Date(x.occurredAt);return date>=periodBounds.start&&date<=periodBounds.end;}),[dashTransactions,periodBounds]);
  const currencyTotals=useMemo(()=>{const map=new Map<string,{income:number;expense:number;balance:number}>();const get=(c:string)=>map.get(c)||{income:0,expense:0,balance:0};for(const a of dashAccounts){const x=get(a.currency);x.balance+=Number(a.balance||0);map.set(a.currency,x);}for(const tx of periodTransactions){const x=get(tx.currency);if(tx.type==='INCOME')x.income+=Number(tx.amount||0);if(tx.type==='EXPENSE')x.expense+=Number(tx.amount||0);map.set(tx.currency,x);}return [...map.entries()].map(([currency,v])=>({currency,...v,net:v.income-v.expense}));},[dashAccounts,periodTransactions]);
  const expenseCategories=useMemo(()=>{const m=new Map<string,{amount:number;currency:string}>();for(const tx of periodTransactions.filter(x=>x.type==='EXPENSE')){const key=`${tx.currency}::${tx.category?.name||'Uncategorized'}`;const v=m.get(key)||{amount:0,currency:tx.currency};v.amount+=Number(tx.amount||0);m.set(key,v);}return [...m.entries()].map(([key,v])=>({name:key.split('::')[1],...v})).sort((a,b)=>b.amount-a.amount);},[periodTransactions]);
  const recentTransactions=useMemo(()=>[...periodTransactions].sort((a,b)=>new Date(b.occurredAt).getTime()-new Date(a.occurredAt).getTime()).slice(0,6),[periodTransactions]);
  const chartCurrencies=useMemo(()=>[...new Set([...dashAccounts.map(a=>a.currency),...dashTransactions.map(x=>x.currency)])].sort(),[dashAccounts,dashTransactions]);
  useEffect(()=>{if(chartCurrencies.length&&!chartCurrencies.includes(chartCurrency))setChartCurrency(chartCurrencies[0]);},[chartCurrencies,chartCurrency]);
  const monthlyChartData=useMemo(()=>{const start=new Date(periodBounds.start.getFullYear(),periodBounds.start.getMonth(),1);const end=new Date(periodBounds.end.getFullYear(),periodBounds.end.getMonth(),1);const months:number[]=[];for(let d=new Date(start);d<=end&&months.length<24;d.setMonth(d.getMonth()+1))months.push(d.getTime());return months.map(ts=>{const d=new Date(ts);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;const rows=periodTransactions.filter(x=>x.currency===chartCurrency&&new Date(x.occurredAt).getFullYear()===d.getFullYear()&&new Date(x.occurredAt).getMonth()===d.getMonth());return {month:d.toLocaleDateString('en',{month:'short',year:months.length>12?'2-digit':undefined}),income:rows.filter(x=>x.type==='INCOME').reduce((n,x)=>n+Number(x.amount||0),0),expenses:rows.filter(x=>x.type==='EXPENSE').reduce((n,x)=>n+Number(x.amount||0),0),key};});},[periodTransactions,periodBounds,chartCurrency]);
  const categoryChartData=useMemo(()=>expenseCategories.filter(x=>x.currency===chartCurrency).map(x=>({name:x.name,value:x.amount})),[expenseCategories,chartCurrency]);
  const accountChartData=useMemo(()=>dashAccounts.filter(x=>x.currency===chartCurrency).map(x=>({name:x.name,balance:Number(x.balance||0),id:x.id})).sort((a,b)=>b.balance-a.balance),[dashAccounts,chartCurrency]);
  const debtTotals=useMemo(()=>{const m=new Map<string,{iOwe:number;owed:number}>();for(const d of dashDebts){const v=m.get(d.currency)||{iOwe:0,owed:0};if(d.direction==='I_OWE')v.iOwe+=Number(d.outstandingAmount??d.amount);else v.owed+=Number(d.outstandingAmount??d.amount);m.set(d.currency,v);}return [...m.entries()].map(([currency,v])=>({currency,...v}));},[dashDebts]);
  const debtChartData=useMemo(()=>debtTotals.filter(x=>x.currency===chartCurrency).map(x=>({name:x.currency,owedToMe:x.owed,iOwe:x.iOwe})),[debtTotals,chartCurrency]);
  const forecastScenarioData=useMemo(()=>{if(!forecastData)return [];const incomeFactor=forecastScenario==='INCREASE_INCOME'||forecastScenario==='COMBINED'?1.2:1;const expenseFactor=(forecastScenario==='REDUCE_EXPENSES'||forecastScenario==='COMBINED')?0.8:1;let balance=forecastData.startingBalance;return forecastData.projection.map(row=>{const income=row.income*incomeFactor;const expenses=row.expenses*expenseFactor;const net=income-expenses;balance+=net;return {...row,income,expenses,net,projectedBalance:balance};});},[forecastData,forecastScenario]);
  const categoryColors=['#0b6b4d','#d4af37','#7aa895','#c47b52','#607d8b','#9b8ac4','#c1a45c'];
  const filteredRecentTransactions=useMemo(()=>selectedCategory?recentTransactions.filter(x=>x.type==='EXPENSE'&&(x.category?.name||'Uncategorized')===selectedCategory):recentTransactions,[recentTransactions,selectedCategory]);
  const fmtMoney=(v:number,c:string)=>new Intl.NumberFormat('en-TZ',{style:'currency',currency:c,maximumFractionDigits:0}).format(v);
  const healthMetrics=useMemo(()=>{
    const totals=currencyTotals.find(x=>x.currency===chartCurrency)||{income:0,expense:0,balance:0,net:0};
    const debts=debtTotals.find(x=>x.currency===chartCurrency)||{iOwe:0,owed:0};
    const goals=dashSavingsGoals.filter(g=>g.currency===chartCurrency);
    // A negative net cash flow is a cash-flow deficit, not a negative amount saved.
    // Keep savings rate at zero in that case and explain the deficit separately.
    const rawNetRate=totals.income>0?(totals.net/totals.income)*100:null;
    const savingsRate=rawNetRate===null?0:Math.max(0,rawNetRate);
    const cashflowScore=totals.income>0?(totals.net>=0?Math.max(0,Math.min(30,15+(savingsRate/100)*75)):0):0;
    const savingsScore=totals.income>0?Math.max(0,Math.min(25,(savingsRate/20)*25)):0;
    const debtRatio=(debts.iOwe/Math.max(totals.balance+debts.iOwe,1))*100;
    const debtScore=debts.iOwe<=0?25:debtRatio<10?25:debtRatio<25?20:debtRatio<50?12:debtRatio<75?6:0;
    const goalProgress=goals.length?goals.reduce((sum,g)=>sum+Math.max(0,Math.min(100,Number(g.percentage)||0)),0)/goals.length:50;
    const goalScore=goalProgress*.2;
    const score=Math.round(cashflowScore+savingsScore+debtScore+goalScore);
    const label=score>=80?'Strong':score>=60?'Stable':score>=40?'Needs attention':'At risk';
    const cashflowMessage=totals.income<=0?'No income recorded in this period.':totals.net<0?`Expenses exceed income by ${new Intl.NumberFormat('en-TZ',{style:'currency',currency:chartCurrency,maximumFractionDigits:0}).format(Math.abs(totals.net))}.`:'Income covers expenses for this period.';
    const savingsMessage=totals.income<=0?'Insufficient income data to calculate a savings rate.':totals.net<=0?'No positive savings this period; savings rate is 0%.':`You retained ${savingsRate.toFixed(1)}% of recorded income after expenses.`;
    const debtMessage=debts.iOwe<=0?'No outstanding debt owed by you in this currency.':`Outstanding debt owed by you is ${debtRatio.toFixed(1)}% of account balances plus debt.`;
    const goalMessage=goals.length?`Average completion across ${goals.length} active goal(s).`:'No active savings goals; a neutral score is applied.';
    return {score,label,savingsRate,rawNetRate,debtRatio,goalProgress,cashflowScore,savingsScore,debtScore,goalScore,cashflowMessage,savingsMessage,debtMessage,goalMessage,hasData:totals.income>0,goalsCount:goals.length,net:totals.net,income:totals.income,expense:totals.expense};
  },[currencyTotals,debtTotals,dashSavingsGoals,chartCurrency]);
  return (
    <div className={dark ? 'app dark' : 'app'}>
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
          <img src="/pesatrack-logo.png" alt="PesaTrack — Personal Finance" />
          <button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <p className="nav-caption">{t('ENEO KUU','WORKSPACE')}</p>
        <nav>{nav.map((item) => <a key={item.label} className={section===item.label ? 'nav-item active' : 'nav-item'} href="#" onClick={e=>{e.preventDefault();if(['Overview','Accounts','Transactions','Income','Expenses','Categories','Debts','Money Given','Reports','Budgets','Savings goals','Recurring bills','Financial calendar','Net Worth','Financial intelligence','AI Money Assistant'].includes(item.label))setSection(item.label as typeof section);setShowSettings(false);}}><item.icon size={18}/><span>{({'Overview':t('Muhtasari','Overview'),'Transactions':t('Miamala','Transactions'),'Accounts':t('Akaunti','Accounts'),'Income':t('Mapato','Income'),'Expenses':t('Matumizi','Expenses'),'Categories':t('Makundi','Categories'),'Debts':t('Madeni','Debts'),'Money Given':t('Fedha nilizowapa','Money Given'),'Reports':t('Ripoti','Reports'),'Budgets':t('Bajeti','Budgets'),'Savings goals':t('Malengo ya akiba','Savings goals'),'Recurring bills':t('Malipo yanayojirudia','Recurring bills'),'Financial calendar':t('Kalenda ya fedha','Financial calendar'),'Net Worth':t('Thamani halisi','Net Worth'),'Financial intelligence':t('Akili ya kifedha','Financial intelligence'),'AI Money Assistant':'AI Money Assistant'} as Record<string,string>)[item.label]}</span></a>)}</nav>
        <p className="nav-caption tools-caption">{t('MAPENDELEO','PREFERENCES')}</p>
        <button className="nav-item" onClick={() => setShowSettings(true)}><Settings size={18}/><span>{t("Mipangilio","Settings")}</span></button>
        <div className="sidebar-bottom"><div className="security"><ShieldCheck size={18}/><div><b>{t('Taarifa zako ni siri','Your data is private')}</b><small>{t('Eneo lililolindwa','Protected workspace')}</small></div></div><a className="nav-item" href="#"><CircleHelp size={18}/><span>{t('Msaada na huduma','Help & support')}</span></a><button className="nav-item" onClick={() => void signOut()}><LogOut size={18}/><span>{t("Toka","Sign out")}</span></button></div>
      </aside>
      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close menu"/>}
      <main className="main">
        <header className="topbar"><button className="menu-button" onClick={() => setMenuOpen(true)}><Menu/></button><div className="breadcrumb">{t('Eneo la kazi','Workspace')} <span>/</span> <b>{t('Muhtasari','Overview')}</b></div><div className="top-actions"><button className="icon-button" onClick={() => setDark(!dark)} title="Toggle theme">◐</button><div className="notification-wrap">
            <button className={`icon-button notification ${notificationsOpen ? 'active' : ''}`} onClick={() => setNotificationsOpen(value => !value)} aria-label="Open notifications" aria-expanded={notificationsOpen}><Bell size={19}/>{unreadNotifications>0&&<i/>}</button>
            {notificationsOpen&&<section className="notification-popover">
              <div className="notification-popover-head"><div><b>Notifications</b><small>{unreadNotifications} unread</small></div><button onClick={()=>setNotificationsOpen(false)} aria-label="Close notifications"><X size={17}/></button></div>
              {notificationsError&&<div className="notification-error">{notificationsError}</div>}
              {unreadNotifications>0&&<button className="notification-mark-all" onClick={()=>void markAllNotificationsRead()}><CheckCheck size={14}/> Mark all as read</button>}
              <div className="notification-list">
                {notificationsLoading&&notifications.length===0?<div className="notification-empty">Loading notifications…</div>:notifications.length===0?<div className="notification-empty"><Bell size={24}/><b>You’re all caught up</b><span>Bill, debt and budget reminders will appear here.</span></div>:notifications.map(item=><button key={item.id} className={`notification-item ${item.readAt?'read':''}`} onClick={()=>{if(!item.readAt)void markNotificationRead(item.id);}}>
                  <span className={`notification-item-icon ${item.type.toLowerCase()}`}>{item.type==='BILL'?<CalendarClock size={17}/>:item.type==='DEBT'?<HandCoins size={17}/>:<Target size={17}/>}</span>
                  <span className="notification-item-copy"><b>{item.title}</b><span>{item.message}</span><small>{new Date(item.createdAt).toLocaleString()}</small></span>
                  {!item.readAt&&<i/>}
                </button>)}
              </div>
            </section>}
          </div><div className="profile-menu-wrap">
            <button className="top-avatar profile-button" title="Account menu" aria-label="Account menu" aria-expanded={profileOpen} onClick={() => setProfileOpen(!profileOpen)}>{user?.fullName?.charAt(0).toUpperCase() ?? "P"}</button>
            {profileOpen && <div className="profile-dropdown">
              <div className="profile-dropdown-user"><b>{user?.fullName}</b><small>{user?.email}</small></div>
              <button onClick={() => {setShowSettings(true);setProfileOpen(false);}}><Settings size={16}/> Account settings</button>
              <button className="profile-logout" onClick={() => void signOut()}><LogOut size={16}/> Sign out</button>
            </div>}
          </div></div></header>
        {showSettings ? <AccountSettings onBack={() => setShowSettings(false)} /> : section==='Reports' ? <ReportsPage /> : section==='Money Given' ? <MoneyGivenPage /> : section==='Budgets' ? <BudgetPage /> : section==='Savings goals' ? <SavingsGoalsPage /> : section==='Recurring bills' ? <RecurringBillsPage /> : section==='Financial calendar' ? <FinancialCalendarPage /> : section==='Net Worth' ? <NetWorthPage /> : section==='Financial intelligence' ? <FinancialIntelligencePage /> : section==='AI Money Assistant' ? <AiMoneyAssistantPage /> : section!=='Overview' ? <FinancialWorkspace section={section as 'Accounts'|'Transactions'|'Income'|'Expenses'|'Categories'|'Debts'} onBack={()=>setSection('Overview')} /> : <section className="content dashboard-v2">
          <div className="welcome-row"><div><p className="eyebrow">PESATRACK / FINANCIAL OVERVIEW</p><h1>{t('Habari','Hello')}, {user?.fullName?.split(' ')[0] ?? 'there'} <span>✦</span></h1><p className="muted">{t('Huu hapa muhtasari wa hali yako ya kifedha.','Here’s your financial picture at a glance.')}</p></div><div className="dash-actions"><select aria-label="Dashboard period" value={dashPeriod} onChange={e=>setDashPeriod(e.target.value)}><option value="week">Last 7 days</option><option value="month">This month</option><option value="lastMonth">Last month</option><option value="quarter">Last 3 months</option><option value="sixMonths">Last 6 months</option><option value="year">This year</option><option value="lastYear">Last year</option><option value="custom">Custom range</option></select><button type="button" className="outline-button" disabled={dashLoading} onClick={()=>{void loadDashboard();setForecastRefreshKey(v=>v+1);}}><RefreshCw size={15} className={dashLoading?'spin':''}/> {dashLoading?'Refreshing…':'Refresh'}</button></div></div>
          {dashPeriod==='custom'&&<div className="dash-date-range"><label>From <input type="date" value={dashFrom} max={dashTo||undefined} onChange={e=>setDashFrom(e.target.value)}/></label><label>To <input type="date" value={dashTo} min={dashFrom||undefined} onChange={e=>setDashTo(e.target.value)}/></label><span>All dashboard transaction charts and summaries use this date range.</span></div>}
          {dashLastRefreshed&&<div className="dash-refreshed">Last refreshed: {dashLastRefreshed.toLocaleTimeString()}</div>}
          {dashError&&<div className="dash-error">{dashError}</div>}
          {dashLoading?<div className="panel dash-loading">Loading your financial overview…</div>:<>
          <div className="section-heading"><div><h2>{t('Muhtasari wa fedha','Financial overview')}</h2><p className="muted">{t('Takwimu zimegawanywa kwa sarafu husika.','Figures are kept separate by currency.')}</p></div></div>
          <div className="stats-grid">
            <article className="stat-card net-worth"><div className="stat-top"><span>{t('Salio la akaunti','Account balances')}</span><span className="stat-icon"><Wallet size={18}/></span></div><div className="dash-currency-values">{currencyTotals.length?currencyTotals.map(x=><strong key={x.currency}>{fmtMoney(x.balance,x.currency)}</strong>):<strong>—</strong>}</div><small className="subtle">Across active accounts</small></article>
            <article className="stat-card"><div className="stat-top"><span>{t('Jumla ya mapato','Total income')}</span><span className="stat-icon income"><ArrowDownLeft size={18}/></span></div><div className="dash-currency-values">{currencyTotals.length?currencyTotals.map(x=><strong key={x.currency}>{fmtMoney(x.income,x.currency)}</strong>):<strong>—</strong>}</div><small className="subtle">Selected period</small></article>
            <article className="stat-card"><div className="stat-top"><span>{t('Jumla ya matumizi','Total expenses')}</span><span className="stat-icon expense"><ArrowUpRight size={18}/></span></div><div className="dash-currency-values">{currencyTotals.length?currencyTotals.map(x=><strong key={x.currency}>{fmtMoney(x.expense,x.currency)}</strong>):<strong>—</strong>}</div><small className="subtle">Selected period</small></article>
            <article className="stat-card"><div className="stat-top"><span>{t('Net cash flow','Net cash flow')}</span><span className="stat-icon balance"><TrendingUp size={18}/></span></div><div className="dash-currency-values">{currencyTotals.length?currencyTotals.map(x=><strong className={x.net>=0?'positive':'negative'} key={x.currency}>{fmtMoney(x.net,x.currency)}</strong>):<strong>—</strong>}</div><small className="subtle">Income minus expenses</small></article>
          </div>
          <section className="panel health-score-panel">
            <div className="health-score-head"><div><p className="eyebrow">PESATRACK / FINANCIAL WELLNESS</p><h3>Financial health score</h3><p className="muted">An indicative snapshot for {chartCurrency}, based on the selected period and your current balances.</p></div><div className={`health-score-ring ${healthMetrics.score>=80?'high':healthMetrics.score>=60?'mid':healthMetrics.score>=40?'low':'risk'}`}><strong>{healthMetrics.hasData?healthMetrics.score:'—'}</strong><small>/ 100</small></div></div>
            {healthMetrics.hasData?<><div className="health-score-status"><b>{healthMetrics.label}</b><span>Selected currency: {chartCurrency}</span></div><div className="health-score-grid">
              <div className="health-metric"><div><span>Cash flow</span><b>{Math.round(healthMetrics.cashflowScore)}/30</b></div><i><em style={{width:`${healthMetrics.cashflowScore/30*100}%`}}/></i><small>{healthMetrics.cashflowMessage}</small></div>
              <div className="health-metric"><div><span>Savings rate</span><b>{healthMetrics.savingsRate.toFixed(1)}%</b></div><i><em style={{width:`${healthMetrics.savingsScore/25*100}%`}}/></i><small>{healthMetrics.savingsMessage}</small></div>
              <div className="health-metric"><div><span>Debt exposure</span><b>{healthMetrics.debtRatio.toFixed(1)}%</b></div><i><em style={{width:`${healthMetrics.debtScore/25*100}%`}}/></i><small>{healthMetrics.debtMessage}</small></div>
              <div className="health-metric"><div><span>Savings goals</span><b>{healthMetrics.goalsCount?`${healthMetrics.goalProgress.toFixed(0)}% average`:'No goals yet'}</b></div><i><em style={{width:`${healthMetrics.goalProgress}%`}}/></i><small>{healthMetrics.goalMessage}</small></div>
            </div></>:<div className="dash-empty">Add income, expenses, accounts, debts or savings goals to calculate your indicative score.</div>}
            <p className="health-score-note">This is a guidance indicator, not a credit score or formal financial assessment. It uses up to the latest 200 transactions loaded by the dashboard; older activity may not be included. Savings rate is floored at 0% when expenses meet or exceed income; the cash-flow card explains any deficit separately.</p>
          </section>
          <section className="panel forecast-panel">
            <div className="panel-heading forecast-heading"><div><p className="eyebrow">PESATRACK / FUTURE OUTLOOK</p><h3>Financial forecast & cash flow prediction</h3><p className="muted">Projection based on up to 3 recent active months · {chartCurrency}</p></div><div className="forecast-controls"><select aria-label="Forecast horizon" value={forecastMonths} onChange={e=>setForecastMonths(Number(e.target.value))}><option value={3}>Next 3 months</option><option value={6}>Next 6 months</option><option value={12}>Next 12 months</option></select><select aria-label="Forecast scenario" value={forecastScenario} onChange={e=>setForecastScenario(e.target.value as typeof forecastScenario)}><option value="BASE">Current trend</option><option value="REDUCE_EXPENSES">Reduce expenses by 20%</option><option value="INCREASE_INCOME">Increase income by 20%</option><option value="COMBINED">Income +20%, expenses -20%</option></select></div></div>
            {forecastLoading?<div className="dash-loading">Calculating forecast…</div>:forecastError?<div className="dash-error">{forecastError}</div>:forecastData&&!forecastData.hasData?<div className="forecast-empty"><b>Not enough data to forecast reliably.</b><span>Record income or expenses, then refresh. Transfers, opening balances and loan disbursements are excluded from the cash-flow average.</span></div>:forecastData? <>
              <div className="forecast-summary-grid"><div><span>Current account balance</span><strong>{fmtMoney(forecastData.startingBalance,chartCurrency)}</strong></div><div><span>Average monthly income</span><strong>{fmtMoney(forecastData.averageMonthlyIncome*(forecastScenario==='INCREASE_INCOME'||forecastScenario==='COMBINED'?1.2:1),chartCurrency)}</strong></div><div><span>Average monthly expenses</span><strong>{fmtMoney(forecastData.averageMonthlyExpenses*((forecastScenario==='REDUCE_EXPENSES'||forecastScenario==='COMBINED')?0.8:1),chartCurrency)}</strong></div><div><span>Projected balance after {forecastMonths} months</span><strong className={(forecastScenarioData[forecastScenarioData.length-1]?.projectedBalance??forecastData.startingBalance)>=0?'positive':'negative'}>{fmtMoney(forecastScenarioData[forecastScenarioData.length-1]?.projectedBalance??forecastData.startingBalance,chartCurrency)}</strong></div></div>
              <div className="forecast-chart-grid"><div><h4>Projected account balance</h4><div className="forecast-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={forecastScenarioData} margin={{top:10,right:12,left:4,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month" tickLine={false}/><YAxis tickLine={false} axisLine={false} tickFormatter={v=>new Intl.NumberFormat('en',{notation:'compact'}).format(v)}/><Tooltip formatter={(v:any)=>fmtMoney(Number(v),chartCurrency)}/><Line type="monotone" dataKey="projectedBalance" name="Projected balance" stroke="#0b8f68" strokeWidth={3} dot={{r:3}} activeDot={{r:6}}/></LineChart></ResponsiveContainer></div></div><div><h4>Expected monthly income vs expenses</h4><div className="forecast-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={forecastScenarioData} margin={{top:10,right:8,left:0,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month" tickLine={false}/><YAxis tickLine={false} axisLine={false} tickFormatter={v=>new Intl.NumberFormat('en',{notation:'compact'}).format(v)}/><Tooltip formatter={(v:any)=>fmtMoney(Number(v),chartCurrency)}/><Legend/><Bar dataKey="income" name="Income" fill="#0b8f68" radius={[4,4,0,0]}/><Bar dataKey="expenses" name="Expenses" fill="#d4a72c" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></div></div>
              <div className="forecast-method"><b>Method:</b> {forecastData.method} <span>{forecastData.monthsWithActivity} active month(s) contributed to the estimate.</span><p>{forecastData.limitations} Scenario changes are simulations, not guaranteed outcomes. Known future bills and debt due dates are not yet deducted.</p></div>
            </>:<div className="dash-empty">Forecast is unavailable.</div>}
          </section>
          <div className="dashboard-chart-grid">
            <article className="panel chart-panel"><div className="panel-heading"><div><h3>Income vs expenses trend</h3><p className="muted">Monthly comparison · selected date range</p></div><div className="chart-controls"><select aria-label="Chart currency" value={chartCurrency} onChange={e=>setChartCurrency(e.target.value)}>{chartCurrencies.map(c=><option key={c} value={c}>{c}</option>)}</select><div className="chart-toggle"><button className={cashChartMode==='line'?'active':''} onClick={()=>setCashChartMode('line')}>Line</button><button className={cashChartMode==='bar'?'active':''} onClick={()=>setCashChartMode('bar')}>Bar</button></div></div></div><div className="chart-canvas">{monthlyChartData.some(x=>x.income||x.expenses)?<ResponsiveContainer width="100%" height="100%">{cashChartMode==='line'?<LineChart data={monthlyChartData} margin={{top:12,right:12,left:4,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month" tickLine={false}/><YAxis tickLine={false} axisLine={false} tickFormatter={v=>new Intl.NumberFormat('en',{notation:'compact'}).format(v)}/><Tooltip formatter={(v:any)=>fmtMoney(Number(v),chartCurrency)}/><Legend/><Line type="monotone" dataKey="income" name="Income" stroke="#0b8f68" strokeWidth={3} dot={{r:3}} activeDot={{r:6}}/><Line type="monotone" dataKey="expenses" name="Expenses" stroke="#d4a72c" strokeWidth={3} dot={{r:3}} activeDot={{r:6}}/></LineChart>:<BarChart data={monthlyChartData} margin={{top:12,right:12,left:4,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month" tickLine={false}/><YAxis tickLine={false} axisLine={false} tickFormatter={v=>new Intl.NumberFormat('en',{notation:'compact'}).format(v)}/><Tooltip formatter={(v:any)=>fmtMoney(Number(v),chartCurrency)}/><Legend/><Bar dataKey="income" name="Income" fill="#0b8f68" radius={[5,5,0,0]}/><Bar dataKey="expenses" name="Expenses" fill="#d4a72c" radius={[5,5,0,0]}/></BarChart>}</ResponsiveContainer>:<div className="dash-empty">No income or expense data for {chartCurrency} in the selected period.</div>}</div></article>
            <article className="panel chart-panel"><div className="panel-heading"><div><h3>Spending by category</h3><p className="muted">Select a segment to filter recent expenses</p></div></div><div className="pie-layout">{categoryChartData.length?<><div className="pie-canvas"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryChartData} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="82%" paddingAngle={3} onClick={(entry:any)=>setSelectedCategory(entry.name===selectedCategory?'':entry.name)}>{categoryChartData.map((entry,i)=><Cell key={entry.name} fill={categoryColors[i%categoryColors.length]} stroke={entry.name===selectedCategory?'#14231d':'#fff'} strokeWidth={entry.name===selectedCategory?3:1}/>)}</Pie><Tooltip formatter={(v:any)=>fmtMoney(Number(v),chartCurrency)}/></PieChart></ResponsiveContainer></div><div className="pie-legend">{categoryChartData.map((x,i)=><button key={x.name} className={selectedCategory===x.name?'selected':''} onClick={()=>setSelectedCategory(selectedCategory===x.name?'':x.name)}><i style={{background:categoryColors[i%categoryColors.length]}}/><span>{x.name}</span><b>{fmtMoney(x.value,chartCurrency)}</b></button>)}</div></>:<div className="dash-empty">No expenses recorded for {chartCurrency} in this period.</div>}</div></article>
          </div>
          <div className="dashboard-chart-grid dashboard-chart-grid-secondary">
            <article className="panel chart-panel"><div className="panel-heading"><div><h3>Expense ranking by category</h3><p className="muted">Horizontal bar comparison · select a bar to filter transactions</p></div></div><div className="chart-canvas">{categoryChartData.length?<ResponsiveContainer width="100%" height="100%"><BarChart data={categoryChartData} layout="vertical" margin={{top:8,right:18,left:12,bottom:4}} onClick={(state:any)=>{const name=state?.activePayload?.[0]?.payload?.name;if(name)setSelectedCategory(selectedCategory===name?'':name);}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tickFormatter={v=>new Intl.NumberFormat('en',{notation:'compact'}).format(v)}/><YAxis type="category" dataKey="name" width={105} tick={{fontSize:10}}/><Tooltip formatter={(v:any)=>fmtMoney(Number(v),chartCurrency)}/><Bar dataKey="value" name="Expenses" fill="#0b8f68" radius={[0,6,6,0]} cursor="pointer">{categoryChartData.map((x,i)=><Cell key={x.name} fill={selectedCategory===x.name?'#d4af37':categoryColors[i%categoryColors.length]}/>)}</Bar></BarChart></ResponsiveContainer>:<div className="dash-empty">No category spending data for {chartCurrency}.</div>}</div></article>
            <article className="panel chart-panel"><div className="panel-heading"><div><h3>Account balance comparison</h3><p className="muted">Balances by account · {chartCurrency}</p></div></div><div className="chart-canvas">{accountChartData.length?<ResponsiveContainer width="100%" height="100%"><BarChart data={accountChartData} margin={{top:8,right:12,left:4,bottom:4}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" tick={{fontSize:10}}/><YAxis tickFormatter={v=>new Intl.NumberFormat('en',{notation:'compact'}).format(v)} tick={{fontSize:10}}/><Tooltip formatter={(v:any)=>fmtMoney(Number(v),chartCurrency)}/><Bar dataKey="balance" name="Current balance" fill="#d4af37" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<div className="dash-empty">No accounts in {chartCurrency}.</div>}</div></article>
            <article className="panel chart-panel"><div className="panel-heading"><div><h3>Debt position</h3><p className="muted">Amounts owed to you versus amounts you owe · {chartCurrency}</p></div></div><div className="chart-canvas">{debtChartData.some(x=>x.owedToMe||x.iOwe)?<ResponsiveContainer width="100%" height="100%"><BarChart data={debtChartData} margin={{top:8,right:12,left:4,bottom:4}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name"/><YAxis tickFormatter={v=>new Intl.NumberFormat('en',{notation:'compact'}).format(v)}/><Tooltip formatter={(v:any)=>fmtMoney(Number(v),chartCurrency)}/><Legend/><Bar dataKey="owedToMe" name="Owed to me" fill="#0b8f68" radius={[5,5,0,0]}/><Bar dataKey="iOwe" name="I owe" fill="#c47b52" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<div className="dash-empty">No outstanding debt data for {chartCurrency}.</div>}</div></article>
          </div>
          <div className="middle-grid"><article className="panel cashflow"><div className="panel-heading"><div><h3>{t('Mtiririko wa fedha','Period cash flow')}</h3><p className="muted">Income versus expenses for selected period</p></div></div>{currencyTotals.length?currencyTotals.map(x=><div className="dash-cash-row" key={x.currency}><b>{x.currency}</b><div className="dash-bars"><span style={{width:`${Math.max(2,x.income/(Math.max(x.income,x.expense,1))*100)}%`}}/><i style={{width:`${Math.max(2,x.expense/(Math.max(x.income,x.expense,1))*100)}%`}}/></div><small>Income {fmtMoney(x.income,x.currency)} · Expenses {fmtMoney(x.expense,x.currency)}</small></div>):<div className="dash-empty">No income or expenses recorded yet.</div>}</article><article className="panel breakdown"><div className="panel-heading"><div><h3>Category spending details</h3><p className="muted">By category and currency</p></div></div>{expenseCategories.length?expenseCategories.slice(0,6).map(x=>{const total=expenseCategories.filter(y=>y.currency===x.currency).reduce((a,y)=>a+y.amount,0);return <button className="dash-category dash-category-button" key={`${x.currency}-${x.name}`} onClick={()=>{setSelectedCategory(selectedCategory===x.name?'':x.name);setChartCurrency(x.currency);}}><div><b>{x.name}</b><small>{x.currency}</small></div><strong>{fmtMoney(x.amount,x.currency)}</strong><div className="dash-track"><i style={{width:`${total?x.amount/total*100:0}%`}}/></div></button>}):<div className="dash-empty">Your spending categories will appear here when expenses are recorded.</div>}</article></div>
          <div className="bottom-grid">
            <article className="panel transactions"><div className="panel-heading"><div><h3>{t('Miamala ya hivi karibuni','Recent transactions')}</h3><p className="muted">{selectedCategory?`Filtered: ${selectedCategory}`:'Latest recorded money activity'}</p></div><div className="recent-actions">{selectedCategory&&<button className="text-button" onClick={()=>setSelectedCategory('')}>Clear filter</button>}<button className="text-button" onClick={()=>setSection('Transactions')}>View all →</button></div></div>{filteredRecentTransactions.length?filteredRecentTransactions.map(tx=>{const isIncome=tx.type==='INCOME';const isOpening=tx.type==='OPENING_BALANCE';const isExpense=tx.type==='EXPENSE';const amount=fmtMoney(Math.abs(Number(tx.amount)),tx.currency);return <div className="dash-recent" key={tx.id}><span className={isIncome?'income-dot':isOpening?'opening-dot':'expense-dot'}>{isIncome?<ArrowDownLeft size={15}/>:isOpening?<Wallet size={15}/>:<ArrowUpRight size={15}/>}</span><div><b>{tx.description|| (isOpening?'Opening balance':tx.type)}</b><small>{tx.category?.name|| (isOpening?'Opening balance':tx.type)} · {new Date(tx.occurredAt).toLocaleDateString()}</small></div><strong className={isIncome?'positive':isOpening?'neutral-amount':isExpense?'negative':'neutral-amount'}>{isIncome?'+':isExpense?'−':''}{amount}</strong></div>}):<div className="dash-empty">No transactions recorded yet.</div>}</article>
            <article className="panel goals"><div className="panel-heading"><div><h3>{t('Muhtasari wa madeni','Debt overview')}</h3><p className="muted">Outstanding balances by currency</p></div><button className="text-button" onClick={()=>setSection('Debts')}>View debts →</button></div>{debtTotals.length?debtTotals.map(d=><div className="dash-debt-row" key={d.currency}><b>{d.currency}</b><span>Unalodaiwa: {fmtMoney(d.owed,d.currency)}</span><span>Unachodaiwa: {fmtMoney(d.iOwe,d.currency)}</span></div>):<div className="dash-empty">No debt records yet.</div>}<div className="dash-account-list"><b>Accounts</b>{dashAccounts.slice(0,5).map(a=><div key={a.id}><span>{a.name} <small>{a.type}</small></span><strong>{fmtMoney(Number(a.balance),a.currency)}</strong></div>)}</div></article>
          </div>
          </>}
          <footer>© 2026 PesaTrack <span>Built for better financial habits in Tanzania.</span></footer>
        </section>}
      </main>
    </div>
  );
}
export default App;
