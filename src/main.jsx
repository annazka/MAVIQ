import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Bell, Boxes, ChevronsUpDown, CircleAlert, CircleCheck, Coffee, House, LayoutDashboard, Menu, PanelLeft, ShoppingBasket, ShoppingCart, Store, Wallet, Wheat, X } from 'lucide-react';
import '@fontsource-variable/plus-jakarta-sans';
import Dashboard from './Dashboard.jsx';
import Chatbot from './Chatbot.jsx';
import Pages from './Pages.jsx';
import MarketPrices from './MarketPrices.jsx';
import Modal from './forms.jsx';
import Account, { Brand } from './Account.jsx';
import AccountMenu from './AccountMenu.jsx';
import { LanguageContext, useCopy } from './i18n.js';
import { useLanguage, useTheme } from './preferences.js';
import { rememberRecovery, restoreAccount, supabase } from './supabase.js';
import { Button } from './ui.jsx';
import './style.css';

const bucket = 'maviq-private-receipts';
const links = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['sales', 'Sales', ShoppingCart], ['purchases', 'Purchases', ShoppingBasket],
  ['stock', 'Ingredients & Inventory', Boxes], ['products', 'Products & Recipes', Coffee], ['cash', 'Finances', Wallet], ['market', 'Market Prices', Wheat]
];
const currentPage = () => links.find(([path]) => '#' + path === location.hash)?.[0] || 'dashboard';
async function workspace(session, body) {
  const response = await fetch('/api/workspace', {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + session.access_token, ...(body && { 'Content-Type': 'application/json' }) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({ error: 'The server is unavailable.' }));
  if (!response.ok || data?.error) throw Object.assign(new Error(data?.error || 'The workspace service is unavailable.'), { current: data?.current });
  return data;
}

function App({ language }) {
  const t = useCopy();
  const theme = useTheme();
  const [page, setPage] = useState(currentPage);
  const [auth, setAuth] = useState({ ready: !supabase, session: null, recovery: false, error: '' });
  const [workspaceState, setWorkspaceState] = useState(null);
  const [entry, setEntry] = useState(() => new URLSearchParams(location.search).get('mode') === 'daftar' ? 'signup' : 'login');
  const [entryEmail, setEntryEmail] = useState('');
  const { session, recovery } = auth;
  const ownerId = session?.user.id;
  const currentWorkspace = workspaceState?.ownerId === ownerId ? workspaceState : null;
  const real = currentWorkspace?.data;
  const loadError = currentWorkspace?.error;
  const [modal, setModal] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [popover, setPopover] = useState('');
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);
  const committing = useRef(false);
  const toastTimer = useRef(null);
  const setReal = data => {
    setWorkspaceState(current => current?.ownerId === ownerId ? { ownerId, data, error: '' } : current);
  };
  const refresh = async () => {
    setWorkspaceState({ ownerId, data: undefined, error: '' });
    try { setReal(await workspace(session)); }
    catch (failure) {
      setWorkspaceState(current => current?.ownerId === ownerId ? { ownerId, error: failure.message } : current);
    }
  };

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    let starting = true;
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active || starting || event === 'INITIAL_SESSION') return;
      if (event === 'SIGNED_OUT') rememberRecovery(null);
      setAuth(previous => ({
        ready: true, session: nextSession, error: '',
        recovery: event === 'PASSWORD_RECOVERY' || Boolean(nextSession && previous.recovery && nextSession.user.id === previous.session?.user.id)
      }));
    });
    restoreAccount().then(restored => {
      if (active) setAuth({ ...restored, ready: true, error: '' });
    }).catch(error => {
      if (active) {
        setEntry('login');
        setAuth({ ready: true, session: null, recovery: false, error: error.message });
      }
    }).finally(() => { starting = false; });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (!ownerId || recovery) {
      setWorkspaceState(null);
      setModal(null);
      return;
    }
    let ignore = false;
    setWorkspaceState({ ownerId, data: undefined, error: '' });
    setModal(null);
    workspace(session).then(result => {
      if (!ignore) setWorkspaceState({ ownerId, data: result, error: '' });
    }).catch(error => {
      if (!ignore) setWorkspaceState({ ownerId, error: error.message });
    });
    return () => { ignore = true; };
  }, [ownerId, recovery]);
  useEffect(() => {
    const onHash = () => { setPage(currentPage()); setDrawer(false); setPopover(''); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      clearTimeout(toastTimer.current);
    };
  }, []);
  useEffect(() => {
    if (!drawer) return;
    const onKey = event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (popover) setPopover('');
      else setDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer, popover]);

  const ledger = real?.ledger;
  const go = next => {
    if (page !== next) location.hash = next;
    setPage(next); setDrawer(false); setPopover(''); window.scrollTo(0, 0);
  };
  const notify = (message, error = false) => {
    clearTimeout(toastTimer.current);
    setToast({ message, error });
    toastTimer.current = setTimeout(() => setToast(null), 5200);
  };
  const open = (kind, data = null) => setModal({ kind, data, key: crypto.randomUUID() });
  const commit = async command => {
    if (committing.current) throw new Error(t('Wait for the current change to finish.'));
    committing.current = true;
    setBusy(true);
    try {
      const next = await workspace(session, { action: 'commit', command, revision: real.revision });
      setReal(next);
    } catch (error) {
      if (error.current) setReal(error.current);
      throw error;
    } finally {
      committing.current = false;
      setBusy(false);
    }
  };
  const signOut = async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) {
      notify(t('We could not sign you out. Try again.'), true);
      return;
    }
    rememberRecovery(null);
    switchAuthView('login');
    go('dashboard');
  };
  const receiptTools = {
    upload: async file => {
      const path = session.user.id + '/' + crypto.randomUUID() + (file.type === 'image/png' ? '.png' : '.jpg');
      const { error } = await supabase.storage.from(bucket).upload(path, file);
      if (error) throw new Error(t('We could not upload the receipt. Try again.'));
      return { path };
    },
    scan: path => workspace(session, { action: 'scan', path }),
    discard: async path => {
      if (session && path) await supabase.storage.from(bucket).remove([path]);
    },
    view: async path => {
      const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 60);
      if (error) throw new Error(t('We could not open the receipt. Try again.'));
      return data.signedUrl;
    }
  };
  const status = toast && <div className={'toast ' + (toast.error ? 'error' : '')} role={toast.error ? 'alert' : 'status'}>
    {toast.error ? <CircleAlert size={18} /> : <CircleCheck size={18} />}<span>{t(toast.message)}</span><button aria-label={t('Dismiss notification')} onClick={() => setToast(null)}><X size={16} /></button>
  </div>;
  const switchAuthView = (mode, email = '') => {
    setAuth(current => ({ ...current, error: '' }));
    setEntry(mode);
    setEntryEmail(email);
    if (mode === 'login' || mode === 'signup') {
      const query = mode === 'signup' ? '?mode=daftar' : '?mode=masuk';
      history.replaceState(history.state, '', location.pathname + query + location.hash);
    }
  };
  if (!auth.ready) return <main className="entry-page"><section className="panel entry-card"><Brand /><h1>{t('Checking your session')}</h1><p role="status">{t('Getting your MAVIQ workspace ready…')}</p></section></main>;
  if (recovery && session) return <>
    <Account key="recovery" mode="recovery" leave={signOut} recovered={() => {
      rememberRecovery(null);
      setAuth(current => ({ ...current, recovery: false }));
      setEntry('login');
      notify(t('Your password was updated.'));
    }} />{status}
  </>;
  if (!session) return <><Account key={entry} mode={entry} initialError={auth.error} initialEmail={entryEmail} onView={switchAuthView} />{status}</>;
  if (!ledger) {
    if (real === null) return <><Account mode="setup" setup={async fields => setReal(await workspace(session, { action: 'setup', ...fields }))} leave={signOut} />{status}</>;
    return <main className="entry-page"><section className="panel entry-card"><Brand /><h1>{loadError ? t('Workspace unavailable') : t('Loading your workspace')}</h1><p role="status">{t(loadError || 'Loading your business data…')}</p>{loadError && <div className="entry-actions"><Button onClick={refresh}>{t('Try again')}</Button><Button onClick={signOut}>{t('Sign out')}</Button></div>}</section>{status}</main>;
  }
  const low = ledger.ingredients.filter(item => Number(item.quantity) <= Number(item.minimum));
  const accountMenu = (id, sidebar = false) => <AccountMenu
    sidebar={sidebar} user={session.user} business={ledger.name} open={popover === id}
    onToggle={() => setPopover(current => current === id ? '' : id)}
    onClose={() => setPopover(current => current === id ? '' : current)}
    theme={theme} language={language} signOut={signOut} />;
  return <div className="app-shell">
    <a className="skip" href="#main-content">{t('Skip to content')}</a>
    {drawer && <button className="drawer-backdrop" aria-label={t('Close menu')} onClick={() => { setDrawer(false); setPopover(''); }} />}
    <aside id="sidebar" className={'sidebar ' + (drawer ? 'drawer-open' : '')}>
      <a className="brand-link" href="#dashboard" onClick={() => go('dashboard')} aria-label={t('MAVIQ Dashboard')}><Brand /></a>
      <button className="workspace-card" aria-expanded={popover === 'workspace'} onClick={() => setPopover(popover === 'workspace' ? '' : 'workspace')}>
        <span className="tile mint"><Store size={18} /></span><span className="workspace-copy"><strong>{ledger.name}</strong><small>{t('Business workspace')}</small></span><ChevronsUpDown size={15} />
      </button>
      {popover === 'workspace' && <div className="workspace-popover"><p>{t('Your account is linked to one business.')}</p></div>}
      <p className="nav-section">{t('Workspace')}</p>
      <nav aria-label={t('Main navigation')}>{links.map(([id, label, Icon]) => <a href={'#' + id} key={id} onClick={() => go(id)} aria-current={id === page ? 'page' : undefined}>
        <Icon size={19} /><span>{t(label)}</span>{page === id && <i />}
      </a>)}</nav>
      <div className="sidebar-bottom">{accountMenu('account', true)}</div>
    </aside>
    <div className="app-main">
      <header className="topbar"><div className="breadcrumb">
        <button className="mobile-menu" aria-label={t('Open menu')} aria-expanded={drawer} aria-controls="sidebar" onClick={() => setDrawer(true)}><Menu size={21} /><span>Menu</span></button>
        <span className="top-rail"><PanelLeft size={17} /></span><button className="breadcrumb-home" onClick={() => go('dashboard')} aria-label={t('Go to dashboard')}><House size={17} /></button>
        <span className="slash">/</span><strong>{t(links.find(([id]) => id === page)[1])}</strong></div>
        <div className="top-right">
          <button className="bell" aria-label={t('Inventory alerts')} aria-expanded={popover === 'alerts'} onClick={() => setPopover(popover === 'alerts' ? '' : 'alerts')}><Bell size={19} />{low.length > 0 && <i />}</button>
          {accountMenu('profile')}
          {popover === 'alerts' && <div className="panel alerts"><strong>{t('Inventory alerts')}</strong><p>{low.length ? low.length + t(' ingredients at or below minimum stock.') : t('Stock levels are within range.')}</p><Button onClick={() => go('stock')}>{t('Open inventory')}</Button></div>}
        </div>
      </header>
      <main id="main-content" className="main-content">
        {page === 'dashboard' ? <Dashboard ledger={ledger} go={go} open={open} commit={commit} busy={busy} notify={notify} /> :
          page === 'market' ? <MarketPrices /> : <Pages key={page} page={page} ledger={ledger} open={open} />}
      </main>
    </div>
    {modal && <Modal key={modal.key} modal={modal} ledger={ledger} close={() => setModal(null)} open={open} commit={commit} notify={notify} receiptTools={receiptTools} />}
    <Chatbot key={ownerId} ledger={ledger} go={go} blocked={Boolean(modal || drawer || popover === 'profile' || popover === 'account')}
      ask={(question, previous) => workspace(session, { action: 'chat', question, previous, language: language[0] })} />
    {status}
  </div>;
}

function Workspace() {
  const language = useLanguage();
  useEffect(() => { document.title = language[0] === 'id' ? 'Ruang Kerja Usaha — MAVIQ' : 'Business Workspace — MAVIQ'; }, [language[0]]);
  return <LanguageContext.Provider value={language[0]}><App language={language} /></LanguageContext.Provider>;
}

createRoot(document.getElementById('root')).render(<Workspace />);
