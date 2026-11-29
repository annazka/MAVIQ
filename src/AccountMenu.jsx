import { useEffect, useRef } from 'react';
import { ChevronDown, ChevronsUpDown, CircleHelp, House, Languages, LogOut, Palette, Store } from 'lucide-react';
import { useCopy } from './i18n.js';

export default function AccountMenu({ sidebar, user, business, open, onToggle, onClose, theme, language, signOut }) {
  const t = useCopy();
  const root = useRef(null);
  const trigger = useRef(null);
  const id = sidebar ? 'workspace-account-menu' : 'workspace-profile';
  const name = [user.user_metadata?.full_name, user.user_metadata?.name, user.email?.split('@')[0]]
    .find(value => typeof value === 'string' && value.trim())?.trim() || t('Business owner');
  const initials = name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();

  useEffect(() => {
    if (!open) return;
    const outside = event => {
      if (!root.current?.contains(event.target)) onClose();
    };
    const escape = event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      onClose();
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open, onClose]);

  const avatar = <span className="avatar" aria-hidden="true">{initials}</span>;
  const disclosure = sidebar ? t('Account settings') : t('Profile');
  return <div ref={root} className={'account-menu ' + (sidebar ? 'account-menu-sidebar' : 'account-menu-top')}>
    <button type="button" ref={trigger} className={sidebar ? 'profile' : 'top-profile'} aria-label={disclosure}
      aria-expanded={open} aria-controls={open ? id : undefined} onClick={onToggle}>
      {avatar}
      {sidebar ? <><span className="account-menu-trigger-copy"><strong>{name}</strong><small>{disclosure}</small></span><ChevronsUpDown size={15} /></> :
        <ChevronDown size={14} />}
    </button>
    {open && <section id={id} aria-label={disclosure} className="account-menu-panel">
      <header className="account-menu-identity">{avatar}<div><strong>{name}</strong>{user.email && <small>{user.email}</small>}</div></header>
      {sidebar ? <>
        <div className="account-menu-settings">
          <div className="account-menu-field">
            <label htmlFor={id + '-theme'}><Palette size={16} />{t('Appearance')}</label>
            <select id={id + '-theme'} value={theme[0]} onChange={event => theme[1](event.target.value)}>
              <option value="system">{t('System')}</option><option value="light">{t('Light mode')}</option><option value="dark">{t('Dark mode')}</option>
            </select>
          </div>
          <div className="account-menu-field">
            <label htmlFor={id + '-language'}><Languages size={16} />{t('Language')}</label>
            <select id={id + '-language'} value={language[0]} onChange={event => language[1](event.target.value)}>
              <option value="en">English</option><option value="id">Bahasa Indonesia</option>
            </select>
          </div>
        </div>
        <div className="account-menu-links">
          <a href="/#faq"><CircleHelp size={16} />{t('Help & FAQ')}</a>
          <a href="/"><House size={16} />{t('Back to home')}</a>
        </div>
      </> : <div className="account-menu-business"><Store size={17} /><div><small>{t('Business workspace')}</small><strong>{business}</strong></div></div>}
      <div className="account-menu-links">
        <button type="button" onClick={signOut}><LogOut size={16} />{t('Log out')}</button>
      </div>
    </section>}
  </div>;
}
