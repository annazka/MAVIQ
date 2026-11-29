import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  ScanLine,
  Coffee,
  ChartNoAxesCombined,
  Languages,
  Monitor,
  Moon,
  Sun,
} from 'lucide-react';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/instrument-serif/400-italic.css';
import './landing.css';
import './mascot.css';
import './workbench.css';
import './desktop-landing.css';
import LandingGuide from './LandingGuide.jsx';
import { LandingFaq, LandingFooter } from './LandingEnd.jsx';
import DesktopHero from './DesktopHero.jsx';
import WorkbenchPreview from './WorkbenchPreview.jsx';
import { BusinessSections } from './business-sections.jsx';
import { MarketSection } from './landing-sections.jsx';
import { useLanguage, useTheme } from './preferences.js';
import { supabase } from './supabase.js';

const app = '/app/',
  signIn = app + '?mode=masuk',
  signUp = app + '?mode=daftar';
const mascot = '/maviq-maskot.webp';
const appSections = new Set([
  '#dashboard',
  '#sales',
  '#purchases',
  '#stock',
  '#products',
  '#cash',
  '#market',
]);
const texts = {
  en: {
    title: 'MAVIQ — Small Business, Smarter Decisions.',
    intro: 'Small Business,',
    accent: 'Smarter Decisions.',
    lead: 'I’m MAVIQ, your AI-powered platform for running a small business in Indonesia. Manage records, stock, market prices, production costs and cash, then decide what to do next.',
    features: 'Features',
    flow: 'How it works',
    market: 'Market prices',
    login: 'Sign in',
    navSignup: 'Create an account',
    workspace: 'Open workspace',
    signup: 'Get started',
    tour: 'Try the demo',
    demoTitle: 'See how MAVIQ helps you decide.',
    demoIntro: 'Pick a business situation and ask MAVIQ what to do next.',
    skip: 'Skip to content',
    home: 'Home',
    shift: 'From receipts to decisions.',
    workflowIntro: 'See how purchases, sales, and your briefing connect.',
    steps: [
      [
        'Morning delivery',
        'Review a receipt',
        'Check quantities and prices before confirming. Once saved, ingredients enter stock and the payment comes out of cash.',
      ],
      [
        'First order',
        'Record a sale',
        'Choose a product and quantity. Its recipe determines the ingredients used and the estimated cost per serving.',
      ],
      [
        'Closing time',
        'Read your briefing',
        'See your sales, estimated gross profit and cash balance, then check which ingredients are running low.',
      ],
    ],
    ask: 'Ask your companion.',
    assistantIntro: 'Find out how to read stock and cash in your workspace.',
    questions: [
      [
        'How do I check low stock?',
        'Open Inventory or your daily briefing to see which ingredients are at or below the minimum you set.',
      ],
      [
        'Where can I check my cash balance?',
        'Open Finance to see your cash balance and the money recorded as coming in and going out.',
      ],
    ],
    nav: 'Main navigation',
  },
  id: {
    title: 'MAVIQ — Bantu UMKM ambil keputusan',
    intro: 'Usaha Kecil,',
    accent: 'Keputusan Lebih Cerdas.',
    lead: 'Aku MAVIQ, platform berbasis AI untuk UMKM Indonesia. Kelola catatan, stok, harga pasar, HPP, dan kas, lalu tentukan langkah berikutnya.',
    features: 'Fitur',
    flow: 'Cara kerja',
    market: 'Harga pasar',
    login: 'Masuk',
    navSignup: 'Daftar akun',
    workspace: 'Buka ruang kerja',
    signup: 'Mulai sekarang',
    tour: 'Coba demo',
    demoTitle: 'Lihat cara MAVIQ membantu kamu mengambil keputusan.',
    demoIntro: 'Pilih situasi usaha dan tanyakan langkah berikutnya ke MAVIQ.',
    skip: 'Langsung ke konten',
    home: 'Beranda',
    shift: 'Dari struk ke keputusan.',
    workflowIntro:
      'Lihat bagaimana pembelian, penjualan, dan briefing terhubung.',
    steps: [
      [
        'Belanja pagi',
        'Periksa struk',
        'Periksa jumlah dan harga sebelum konfirmasi. Setelah disimpan, bahan masuk ke stok dan pembayaran mengurangi kas.',
      ],
      [
        'Pesanan pertama',
        'Catat penjualan',
        'Pilih produk dan jumlah pesanan. Resep menentukan bahan yang terpakai dan estimasi biaya per porsi.',
      ],
      [
        'Menjelang tutup',
        'Baca briefing',
        'Lihat penjualan, estimasi laba kotor, dan saldo kas, lalu cek bahan yang mulai menipis.',
      ],
    ],
    ask: 'Tanya asisten usahamu.',
    assistantIntro: 'Pelajari cara membaca stok dan kas di ruang kerjamu.',
    questions: [
      [
        'Bagaimana cara cek stok menipis?',
        'Buka Inventaris atau briefing harian untuk melihat bahan yang mencapai atau berada di bawah batas minimum.',
      ],
      [
        'Di mana saya bisa cek saldo kas?',
        'Buka Keuangan untuk melihat saldo kas dan rincian kas masuk serta keluar yang tercatat.',
      ],
    ],
    nav: 'Navigasi utama',
  },
};
const symbols = [ScanLine, Coffee, ChartNoAxesCombined];
const themeIcons = { system: Monitor, light: Sun, dark: Moon };

function Landing() {
  const [lang, setLang] = useLanguage();
  const [theme, setTheme] = useTheme();
  const ThemeIcon = themeIcons[theme];
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  const [step, setStep] = useState(0),
    [question, setQuestion] = useState(0);
  const [activeDemo, setActiveDemo] = useState(0);
  const t = texts[lang],
    en = lang === 'en',
    Symbol = symbols[step];
  useEffect(() => {
    document.title = t.title;
    document.querySelector('meta[name=description]').content = t.lead;
  }, [t]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter(({ isIntersecting }) => isIntersecting)
          .forEach(({ target }) => {
            target.classList.add('revealed');
            observer.unobserve(target);
          });
      },
      { threshold: 0.15 },
    );
    document
      .querySelectorAll('[data-reveal]')
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="companion desktop-landing" id="beranda">
      <a className="land-skip" href="#konten">
        {t.skip}
      </a>
      <header className="mast">
        <a
          className="wordmark"
          href="#beranda"
          aria-label={'MAVIQ · ' + t.home}
        >
          MAVIQ
        </a>
        <nav aria-label={t.nav}>
          <a href="#demo-ruang-kerja">{t.tour}</a>
          <a href="#fitur">{t.flow}</a>
          <a href="#kapabilitas">{t.features}</a>
          <a href="#harga-pasar">{t.market}</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="controls">
          <label className="mast-language">
            <Languages size={17} />
            <span className="mast-language-code" aria-hidden="true">{lang.toUpperCase()}</span>
            <select
              aria-label={en ? 'Language' : 'Bahasa'}
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="en">English</option>
              <option value="id">Bahasa Indonesia</option>
            </select>
          </label>
          <label className="mast-theme" title={en ? 'Appearance' : 'Tampilan'}>
            <ThemeIcon size={18} aria-hidden="true" />
            <select aria-label={en ? 'Appearance' : 'Tampilan'} value={theme} onChange={(event) => setTheme(event.target.value)}>
              <option value="system">{en ? 'System' : 'Ikuti sistem'}</option>
              <option value="light">{en ? 'Light mode' : 'Mode terang'}</option>
              <option value="dark">{en ? 'Dark mode' : 'Mode gelap'}</option>
            </select>
          </label>
          {signedIn ? <a href={app} className="land-button primary mast-cta">{t.workspace}</a> : <>
            <a href={signIn} className="mast-signin">{t.login}</a>
            <a href={signUp} className="land-button primary mast-cta">{t.navSignup}</a>
          </>}
        </div>
      </header>
      <main id="konten">
        <DesktopHero
          lang={lang}
          copy={t}
          signup={signUp}
          onOpenDemo={setActiveDemo}
        />
        <section
          id="demo-ruang-kerja"
          tabIndex={-1}
          className="landing-demo"
          aria-labelledby="landing-demo-title"
        >
          <header className="landing-demo-intro">
            <h2 id="landing-demo-title" tabIndex={-1}>
              {t.demoTitle}
            </h2>
            <p>{t.demoIntro}</p>
          </header>
          <WorkbenchPreview
            lang={lang}
            active={activeDemo}
            onChange={setActiveDemo}
            signUp={signUp}
          />
        </section>
        <section data-reveal className="shift frame feature-spread" id="fitur">
          <div className="feature-story">
            <h2 tabIndex="-1">{t.shift}</h2>
            <p>{t.workflowIntro}</p>
          </div>
          <div className="shift-grid spread-window" id="cara-kerja">
            <div className="spread-bar">{t.flow}</div>
            <div className="choices">
              {t.steps.map(([label], i) => {
                const Icon = symbols[i];
                return (
                  <button
                    key={i}
                    aria-pressed={step === i}
                    onClick={() => setStep(i)}
                  >
                    <Icon size={21} />
                    {label}
                    <ArrowRight size={18} />
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              <article className="panel-change" key={step}>
                <Symbol size={27} />
                <h3>{t.steps[step][1]}</h3>
                <p>{t.steps[step][2]}</p>
              </article>
            </div>
          </div>
        </section>
        <section
          data-reveal
          className="conversation frame feature-spread"
          id="asisten"
        >
          <div className="feature-story">
            <h2 tabIndex="-1">{t.ask}</h2>
            <p>{t.assistantIntro}</p>
            <img src={mascot} alt="" loading="lazy" width="148" height="145" />
          </div>
          <div className="spread-window assistant-window">
            <div className="spread-bar">
              {en ? 'MAVIQ Assistant' : 'Asisten MAVIQ'}
            </div>
            <div className="prompts">
              {t.questions.map(([q], i) => (
                <button
                  aria-pressed={question === i}
                  key={i}
                  onClick={() => setQuestion(i)}
                >
                  {q}
                </button>
              ))}
            </div>
            <div aria-live="polite">
              <blockquote className="panel-change" key={question}>
                {t.questions[question][1]}
              </blockquote>
            </div>
          </div>
        </section>
        <BusinessSections lang={lang} />
        <MarketSection app={app} en={en} />
        <LandingFaq lang={lang} />
      </main>
      <LandingFooter
        lang={lang}
        signIn={signIn}
        signUp={signUp}
        login={t.login}
        signup={t.signup}
      />
      <LandingGuide key={lang} en={en} />
    </div>
  );
}
const hash = location.hash;
const params = new URLSearchParams(location.search);
if (
  appSections.has(hash) ||
  hash.startsWith('#access_token=') ||
  params.has('code') ||
  ['masuk', 'daftar', 'oauth', 'aktivasi', 'pemulihan'].includes(
    params.get('mode'),
  )
) {
  location.replace(app + location.search + hash);
} else {
  createRoot(document.getElementById('root')).render(<Landing />);
}
