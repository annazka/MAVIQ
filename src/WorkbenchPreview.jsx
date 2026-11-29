import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CornerDownLeft, MessageCircle } from 'lucide-react';
import { demoScenarios } from './demo-scenarios.js';

const copy = {
  en: {
    title: 'Chat with MAVIQ',
    sample: 'Fictional data',
    choose: 'Choose a situation',
    progress: 'Conversation',
    yourTurn: 'Choose what to ask',
    typing: 'MAVIQ is typing',
    greeting:
      'Hi, I’m MAVIQ. Pick a question and let’s work through it together.',
    you: 'You',
    finished: 'Ready to ask about your own business?',
    signup: 'Sign up to try MAVIQ with your data',
    another: 'Choose another situation',
  },
  id: {
    title: 'Ngobrol dengan MAVIQ',
    sample: 'Data fiktif',
    choose: 'Pilih situasi usaha',
    progress: 'Percakapan',
    yourTurn: 'Pilih pertanyaan',
    typing: 'MAVIQ sedang mengetik',
    greeting: 'Hai, aku MAVIQ. Pilih pertanyaan, lalu kita bahas sama-sama.',
    you: 'Kamu',
    finished: 'Siap bertanya tentang usahamu sendiri?',
    signup: 'Daftar untuk coba dengan data usahamu',
    another: 'Pilih situasi lain',
  },
};

function Reply({ text, sequence, animate, onFinish }) {
  const [length, setLength] = useState(0);
  useEffect(() => {
    if (!animate) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onFinish(sequence);
      return;
    }

    let count = 0;
    const step = Math.max(1, Math.ceil(text.length / 75));
    const timer = window.setInterval(() => {
      count = Math.min(text.length, count + step);
      setLength(count);
      if (count === text.length) {
        window.clearInterval(timer);
        onFinish(sequence);
      }
    }, 22);
    return () => window.clearInterval(timer);
  }, [animate, onFinish, sequence, text]);

  return (
    <p className="chat-reply">
      {animate ? (
        <>
          <span aria-hidden="true" className="chat-reply-size">
            {text}
          </span>
          <span aria-hidden="true" className="chat-writing">
            {text.slice(0, length)}
          </span>
        </>
      ) : (
        text
      )}
    </p>
  );
}

function Conversation({ lang, scenario, signUp, onChooseAnother }) {
  const t = copy[lang];
  const [asked, setAsked] = useState(false);
  const [choice, setChoice] = useState(null);
  const [replies, setReplies] = useState(0);
  const log = useRef(null);
  const nextControl = useRef(null);
  const phase = choice !== null ? 2 : asked ? 1 : 0;
  const waiting = replies < phase;
  const finished = phase === 2 && !waiting;
  const followUp = choice === null ? null : scenario.followUps[choice];

  useLayoutEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [phase, lang]);

  useEffect(() => {
    if (phase !== 0 && phase === replies) {
      nextControl.current?.focus({ preventScroll: true });
    }
  }, [phase, replies]);

  function assistant(text, sequence) {
    return (
      <div className="chat-message assistant-message">
        <img src="/maviq.svg" alt="" width="32" height="32" />
        <div>
          <strong>MAVIQ</strong>
          <Reply
            key={lang}
            text={text}
            sequence={sequence}
            animate={sequence > replies}
            onFinish={setReplies}
          />
        </div>
      </div>
    );
  }

  function visitor(message) {
    return (
      <div className="chat-message visitor-message">
        <div>
          <strong>{t.you}</strong>
          <p>{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-main">
      <div className="chat-topic-heading">
        <h3>{scenario.title}</h3>
        <p>{scenario.business}</p>
      </div>
      <div
        ref={log}
        className="chat-log"
        aria-label={t.progress}
        role="region"
        tabIndex={0}
      >
        {assistant(t.greeting, 0)}
        {!asked && <img className="chat-welcome-mascot" src="/maviq-maskot-hd.webp"
          alt="" width="1260" height="1236" loading="lazy" />}
        {asked && (
          <>
            {visitor(scenario.question)}
            {assistant(scenario.answer, 1)}
          </>
        )}
        {followUp && (
          <>
            {visitor(followUp[0])}
            {assistant(followUp[1], 2)}
          </>
        )}
      </div>
      <span className="chat-announcement" role="status">
        {waiting
          ? t.typing
          : replies === 2
            ? followUp[1]
            : replies === 1
              ? scenario.answer
              : ''}
      </span>
      <div className="chat-actions">
        {finished ? (
          <div className="chat-finish">
            <div>
              <Check size={18} aria-hidden="true" />
              <strong>{t.finished}</strong>
            </div>
            <a ref={nextControl} href={signUp} className="go">
              {t.signup}
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="chat-restart"
              onClick={onChooseAnother}
            >
              {t.another}
            </button>
          </div>
        ) : waiting ? (
          <p className="chat-typing-status" aria-hidden="true">
            {t.typing}…
          </p>
        ) : (
          <>
            <p className="chat-action-label">{t.yourTurn}</p>
            <div className="chat-prompts">
              {phase === 0 ? (
                <button type="button" onClick={() => setAsked(true)}>
                  {scenario.question}
                  <CornerDownLeft size={16} aria-hidden="true" />
                </button>
              ) : (
                scenario.followUps.map(([question], index) => (
                  <button
                    key={index}
                    ref={index === 0 ? nextControl : undefined}
                    type="button"
                    onClick={() => setChoice(index)}
                  >
                    {question}
                    <CornerDownLeft size={16} aria-hidden="true" />
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function WorkbenchPreview({ lang, active, onChange, signUp }) {
  const t = copy[lang];
  const [attempt, setAttempt] = useState(0);
  const topicList = useRef(null);
  const topicSelect = useRef(null);
  const scenario = demoScenarios[active];

  function chooseAnother() {
    setAttempt((previous) => previous + 1);
    const desktopChoice = topicList.current.querySelector(
      '[aria-pressed="true"]',
    );
    const control = desktopChoice?.getClientRects().length
      ? desktopChoice
      : topicSelect.current;
    control?.focus();
  }

  return (
    <section
      id="demo-ruang-kerja"
      className="workbench"
      tabIndex={-1}
      aria-labelledby="demo-title"
    >
      <div className="workbench-bar">
        <h2 id="demo-title" tabIndex={-1}>
          <MessageCircle size={18} aria-hidden="true" />
          {t.title}
        </h2>
        <span className="sample-label">{t.sample}</span>
      </div>
      <div className="chat-layout">
        <div ref={topicList} className="chat-topics">
          <p id="chat-topic-label">{t.choose}</p>
          <div
            className="chat-topic-buttons"
            role="group"
            aria-labelledby="chat-topic-label"
          >
            {demoScenarios.map((item, index) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={active === index}
                onClick={() => onChange(index)}
              >
                <strong>{item[lang].title}</strong>
                <span>{item[lang].business}</span>
              </button>
            ))}
          </div>
          <select
            ref={topicSelect}
            value={active}
            aria-labelledby="chat-topic-label"
            onChange={(event) => onChange(Number(event.target.value))}
          >
            {demoScenarios.map((item, index) => (
              <option key={item.key} value={index}>
                {item[lang].title} · {item[lang].business}
              </option>
            ))}
          </select>
        </div>
        <Conversation
          key={scenario.key + ':' + attempt}
          lang={lang}
          scenario={scenario[lang]}
          signUp={signUp}
          onChooseAnother={chooseAnother}
        />
      </div>
    </section>
  );
}
