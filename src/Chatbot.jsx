import { useCopy, useLocale } from './i18n.js';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CircleAlert, Send, X } from 'lucide-react';
import { chatContext, chatPrompts, chatReply } from '../lib/chat.js';
import './chatbot.css';

const avatar = '/maviq-maskot.webp';
const bubbleDuration = 6500;
const idleDelay = (minimum, maximum) => 1000 * (minimum + Math.random() * (maximum - minimum));
const suggestions = [
  ['stock', 'Which ingredients are low in stock?'],
  ['summary', 'How are sales today?'],
  ['market', 'Where can I see market prices?']
];
const actions = { stock: 'Open inventory', dashboard: 'Open dashboard', cash: 'Open finances', market: 'Open market prices' };

function TypingBubble({ prompt }) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(prompt.text);
      return;
    }
    const letters = Array.from(prompt.text);
    let index = 0;
    const timer = window.setInterval(() => {
      index += 2;
      setShown(letters.slice(0, index).join(''));
      if (index >= letters.length) clearInterval(timer);
    }, 26);
    return () => clearInterval(timer);
  }, [prompt]);
  return <div className={'mascot-bubble ' + (prompt.kind === 'stock' ? 'stock-alert' : '')}>
    {prompt.kind === 'stock' && <CircleAlert size={16} aria-hidden="true" />}
    <span aria-hidden="true">{shown}<i className={shown === prompt.text ? 'typed' : ''} /></span>
    <span id="mascot-preview-text" className="chat-sr">{prompt.text}</span>
  </div>;
}

export default function Chatbot({ ledger, ask, go, blocked }) {
  const t = useCopy();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState(null);
  const [hovering, setHovering] = useState(false);
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState('');
  const launcher = useRef(null);
  const closeButton = useRef(null);
  const transcript = useRef(null);
  const nextPrompt = useRef(0);
  const sending = useRef(false);
  const lowCount = ledger.ingredients.filter(item => Number(item.quantity) <= Number(item.minimum)).length;

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages, pending, open]);

  useEffect(() => {
    setPrompt(null);
    if (open || blocked) return;

    const showPrompt = trigger => {
      const scenarios = chatPrompts(chatContext(ledger), new Date(), locale);
      const key = nextPrompt.current++;
      setPrompt({ ...scenarios[key % scenarios.length], key, trigger });
    };

    if (hovering) {
      showPrompt('hover');
      return;
    }

    let timer;
    const activity = ['pointermove', 'pointerdown', 'keydown', 'scroll'];
    const schedule = (afterBubble = false) => {
      if (document.hidden || !document.hasFocus()) return;
      timer = window.setTimeout(() => {
        if (document.hidden || !document.hasFocus()) return;
        showPrompt('idle');
        timer = window.setTimeout(() => {
          setPrompt(null);
          schedule(true);
        }, bubbleDuration);
      }, afterBubble ? idleDelay(40, 85) : idleDelay(15, 45));
    };
    const restart = () => {
      window.clearTimeout(timer);
      setPrompt(null);
      schedule();
    };
    const listenerOptions = { capture: true, passive: true };
    for (const event of activity) window.addEventListener(event, restart, listenerOptions);
    document.addEventListener('visibilitychange', restart);
    window.addEventListener('blur', restart);
    window.addEventListener('focus', restart);
    schedule();
    return () => {
      window.clearTimeout(timer);
      for (const event of activity) window.removeEventListener(event, restart, listenerOptions);
      document.removeEventListener('visibilitychange', restart);
      window.removeEventListener('blur', restart);
      window.removeEventListener('focus', restart);
    };
  }, [open, hovering, blocked, ledger, locale]);

  const close = () => {
    setOpen(false);
    launcher.current?.focus({ preventScroll: true });
  };
  const send = async (input, suggestedTopic) => {
    const question = input.trim();
    if (!question || sending.current) return;
    sending.current = true;
    setDraft('');
    setPending(true);
    const previous = messages.slice(-6).map(item => ({ role: item.role, text: item.text }));
    setMessages(current => [...current, { id: crypto.randomUUID(), role: 'user', text: question }]);
    let answer;
    try {
      answer = suggestedTopic ? chatReply(suggestedTopic, chatContext(ledger), locale) : await ask(question, previous);
    } catch {
      answer = { text: t('Chat is temporarily unavailable. Try again or choose a suggested question.') };
    }
    setMessages(current => [...current, { id: crypto.randomUUID(), role: 'model', ...answer }]);
    setPending(false);
    sending.current = false;
  };

  const activeTrigger = hovering ? 'hover' : 'idle';
  const visiblePrompt = !open && !blocked && prompt?.trigger === activeTrigger ? prompt : null;
  return <div className="maviq-chat" onKeyDown={event => {
    if (event.key !== 'Escape') return;
    if (open) {
      event.stopPropagation();
      close();
    } else setPrompt(null);
  }}>
    {visiblePrompt && <TypingBubble key={visiblePrompt.key} prompt={visiblePrompt} />}
    {open && <section id="maviq-chat-panel" className="chat-panel" role="dialog" aria-label={t('MAVIQ chat')}>
      <header className="chat-header">
        <span className="chat-header-avatar"><img src={avatar} alt="" width="44" height="44" /></span>
        <div><h2>{t('MAVIQ Assistant')}</h2><p>{t('Inventory, cash flow, and sales')}</p></div>
        <button ref={closeButton} type="button" className="chat-icon-button" aria-label={t('Close chat')} onClick={() => close()}><X size={20} /></button>
      </header>
      <div className="chat-transcript" ref={transcript} role="log" aria-label={t('Conversation')} aria-live="polite">
        <div className="chat-intro"><img src={avatar} alt="" width="92" height="74" /><strong>{t('Hi, I’m MAVIQ.')}</strong>
          <p>{t('Want to check inventory, today’s sales, or market prices?')}</p></div>
        {messages.map(message => <div key={message.id} className={'chat-message ' + message.role}>
          <span className="chat-sr">{message.role === 'user' ? t('You: ') : 'MAVIQ: '}</span>
          {message.text}
          {actions[message.action] && <button type="button" className="chat-action" onClick={() => { go(message.action); close(); }}>{t(actions[message.action])} <ArrowRight size={14} /></button>}
        </div>)}
        {pending && <div className="chat-message model chat-pending" role="status"><span className="chat-sr">{t('MAVIQ is typing')}</span><i /><i /><i /></div>}
      </div>
      <div className="chat-suggestions" aria-label={t('Suggested questions')}>{suggestions.map(([topic, label]) =>
        <button key={topic} type="button" disabled={pending} onClick={() => void send(t(label), topic)}>{t(label)}</button>)}
      </div>
      <form className="chat-compose" onSubmit={event => { event.preventDefault(); void send(draft); }}>
        <input type="text" aria-label={t('Message MAVIQ')} placeholder={t('Type a message…')} maxLength={600} value={draft} onChange={event => setDraft(event.target.value)} />
        <button type="submit" className="chat-icon-button" aria-label={t('Send message')} disabled={pending || !draft.trim()}><Send size={17} /></button>
      </form>
    </section>}
    <button ref={launcher} type="button" className="mascot-launcher" aria-label={t('Chat with MAVIQ')} aria-expanded={open} aria-describedby={visiblePrompt ? 'mascot-preview-text' : undefined} aria-controls={open ? 'maviq-chat-panel' : undefined}
      onPointerEnter={event => { if (event.pointerType !== 'touch') setHovering(true); }}
      onPointerLeave={() => setHovering(false)}
      onClick={() => {
        setPrompt(null);
        if (open) close();
        else setOpen(true);
      }}>
      <img src={avatar} alt="" width="114" height="94" />
      {lowCount > 0 && !open && <span className="mascot-notification" aria-hidden="true">{lowCount > 9 ? '9+' : lowCount}</span>}
    </button>
  </div>;
}
