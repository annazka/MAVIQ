import HeroMascot from './HeroMascot.jsx';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Package,
  TrendingUp,
  Store,
} from 'lucide-react';

const shortcuts = {
  en: [
    ['Low stock', 'Ask MAVIQ whether your stock can cover tomorrow’s orders.'],
    ['Margin pressure', 'Ask what happens to profit when costs rise.'],
    ['Cash planning', 'Ask how much cash you have available to spend.'],
    ['Built for food businesses', 'Explore business types'],
  ],
  id: [
    ['Stok menipis', 'Tanya MAVIQ apakah stok cukup untuk pesanan besok.'],
    ['Margin turun', 'Tanya apa yang terjadi pada laba saat biaya naik.'],
    ['Rencana kas', 'Tanya berapa kas yang tersedia untuk belanja.'],
    ['Untuk usaha kuliner', 'Lihat jenis usaha'],
  ],
};
const shortcutIcons = [Package, TrendingUp, ChartNoAxesCombined, Store];

export default function DesktopHero({ lang, copy, signup, onOpenDemo }) {
  const en = lang === 'en';
  return (
    <section
      className="desktop-hero desktop-canvas"
      id="ringkasan"
      aria-labelledby="hero-title"
    >
      <div className="desktop-stage">
        <div className="desktop-intro">
          <HeroMascot />
          <h1 id="hero-title">MAVIQ</h1>
          <p className="desktop-tagline">
            {copy.intro} {copy.accent}
          </p>
          <p className="desktop-lead">
            {en
              ? 'The all-in-one workspace for Indonesian MSMEs. Track your business and decide what to do next with AI.'
              : 'Ruang kerja serba ada untuk UMKM Indonesia. Kelola usaha dan tentukan langkah berikutnya dengan AI.'}
          </p>
          <div className="desktop-actions">
            <a className="go" href={signup}>
              {copy.signup}
              <ArrowRight size={17} />
            </a>
            <a className="desktop-demo-link" href="#demo-ruang-kerja">
              {copy.tour}
              <ArrowDown size={16} />
            </a>
          </div>
        </div>
        <div
          className="desktop-shortcuts"
          aria-label={en ? 'Workspace shortcuts' : 'Pintasan ruang kerja'}
        >
          {shortcuts[lang].map(([title, label], index) => {
            const Icon = shortcutIcons[index];
            return (
              <a
                className={'desktop-shortcut shortcut-' + index}
                key={index}
                href={index === 3 ? '#jenis-usaha' : '#demo-ruang-kerja'}
                onClick={index < 3 ? () => onOpenDemo(index) : undefined}
              >
                <span className="shortcut-bar">
                  <Icon size={15} aria-hidden="true" />
                  {title}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
                {index === 3 ? (
                  <>
                    <img
                      src="/maviq-kedai.webp"
                      width="1100"
                      height="825"
                      alt=""
                      decoding="async"
                    />
                    <span className="shortcut-photo-label">{label}</span>
                  </>
                ) : (
                  <span className="shortcut-content">{label}</span>
                )}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
