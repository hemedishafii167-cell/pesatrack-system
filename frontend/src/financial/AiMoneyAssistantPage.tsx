import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Send, Sparkles, UserRound, Plus, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import './AiMoneyAssistantPage.css';

type Message = { role: 'user' | 'assistant'; content: string };
type Status = { configured: boolean; provider: string; model: string | null; note?: string };

export default function AiMoneyAssistantPage() {
  const { api } = useAuth();
  const { language } = useLanguage();
  const isSw = language === 'sw';
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status | null>(null);
  const [statusError, setStatusError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const suggestions = useMemo(() => isSw ? [
    'Nisaidie kupanga bajeti ya mwezi huu',
    'Ninawezaje kupunguza matumizi yangu?',
    'Nipangie mkakati wa kulipa madeni',
    'Nianzie wapi kujenga akiba?'
  ] : [
    'Help me plan this month’s budget',
    'How can I reduce my spending?',
    'Help me create a debt repayment plan',
    'How should I start saving?'
  ], [isSw]);

  useEffect(() => {
    api('/ai/status').then(setStatus).catch((e: Error) => setStatusError(e.message || 'Could not check AI status.'));
  }, [api]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);

  async function send(text = draft) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Message[] = [...messages, { role: 'user', content }];
    setMessages(next); setDraft(''); setBusy(true); setError('');
    try {
      const result = await api('/ai/chat', { method: 'POST', body: JSON.stringify({ language: isSw ? 'sw' : 'en', messages: next.slice(-12) }) });
      setMessages([...next, { role: 'assistant', content: result.reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'AI request failed.');
    } finally { setBusy(false); }
  }

  return <main className="ai-assistant-page">
    <header className="ai-assistant-header">
      <div className="ai-assistant-brand"><span className="ai-assistant-mark"><Sparkles size={22}/></span><div><h1>AI Money Assistant</h1><p>{isSw ? 'Msaidizi wako binafsi wa masuala ya fedha' : 'Your personal financial command centre'}</p></div></div>
      <button className="ai-new-chat" onClick={() => { setMessages([]); setError(''); }}><Plus size={16}/>{isSw ? 'Mazungumzo mapya' : 'New chat'}</button>
    </header>
    <div className="ai-status-strip">
      <span className={status?.configured ? 'ai-status-dot online' : 'ai-status-dot'} />
      <span>{statusError || (status?.configured ? `${status.provider} · ${status.model || 'model configured'}` : isSw ? 'AI provider haijaunganishwa bado' : 'AI provider is not configured yet')}</span>
      <span className="ai-private-note"><ShieldCheck size={14}/>{isSw ? 'Mazungumzo yanahitaji kuingia kwenye akaunti' : 'Protected by your account session'}</span>
    </div>
    <section className="ai-chat-shell">
      {messages.length === 0 ? <div className="ai-welcome">
        <span className="ai-welcome-icon"><Bot size={30}/></span>
        <h2>{isSw ? 'Karibu! Nikusaidie nini kuhusu fedha zako?' : 'Hello! How can I help with your money today?'}</h2>
        <p>{isSw ? 'Uliza swali kuhusu bajeti, madeni, matumizi au akiba. Kwa sasa, nitahitaji unipe takwimu unazotaka nichambue.' : 'Ask about budgeting, debt, spending or savings. For now, share the figures you want me to analyze.'}</p>
        <div className="ai-suggestions">{suggestions.map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>
      </div> : <div className="ai-message-list">{messages.map((m, i) => <div className={`ai-message ${m.role}`} key={i}><span className="ai-message-avatar">{m.role === 'assistant' ? <Bot size={17}/> : <UserRound size={17}/>}</span><div className="ai-message-bubble"><b>{m.role === 'assistant' ? 'PesaTrack AI' : (isSw ? 'Wewe' : 'You')}</b><p>{m.content}</p></div></div>)}{busy && <div className="ai-message assistant"><span className="ai-message-avatar"><Bot size={17}/></span><div className="ai-message-bubble"><b>PesaTrack AI</b><p className="ai-typing">{isSw ? 'Nafikiri...' : 'Thinking...'}</p></div></div>}<div ref={endRef}/></div>}
      {error && <div className="ai-error"><AlertCircle size={16}/>{error}</div>}
      <form className="ai-composer" onSubmit={e => { e.preventDefault(); void send(); }}><textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }} placeholder={isSw ? 'Andika swali lako kuhusu fedha...' : 'Ask anything about your finances...'} maxLength={4000} rows={2}/><button type="submit" disabled={!draft.trim() || busy}><Send size={18}/></button></form>
      <p className="ai-disclaimer">{isSw ? 'AI inaweza kukosea. Hakiki mapendekezo kabla ya kufanya maamuzi ya kifedha. Hakuna muamala unaotekelezwa hapa.' : 'AI can make mistakes. Review guidance before making financial decisions. No transactions are executed here.'}</p>
    </section>
  </main>;
}
