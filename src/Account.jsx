import { useCopy } from './i18n.js';
import { useState } from 'react';
import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import { Field } from './forms.jsx';
import { Button } from './ui.jsx';
import { beginGoogleLogin, redirectTo, supabase } from './supabase.js';

export function Brand() {
  return <span className="brand"><img src="/maviq.svg" width="37" height="37" alt="" /><span>MAVIQ<span className="brand-period">.</span></span></span>;
}

const copy = {
  login: ['Sign in to MAVIQ', 'Open your business workspace.', 'Sign in'],
  signup: ['Create your MAVIQ account', 'Create an account to save your business data.', 'Create account'],
  forgot: ['Forgot your password?', 'Enter the email address you use to sign in.', 'Send reset link'],
  recovery: ['Reset your password', 'Choose a new password for your MAVIQ account.', 'Save password'],
  setup: ['Set up your business', 'Start with your business name and opening cash balance.', 'Create workspace']
};

function emailError(error, fallback) {
  if (error.status === 429 || ['over_email_send_rate_limit', 'over_request_rate_limit'].includes(error.code)) {
    return 'Too many requests. Wait before requesting another email.';
  }
  if (error.code === 'email_address_not_authorized') {
    return 'MAVIQ could not send an email to this address. Contact MAVIQ support for help.';
  }
  if (error.status >= 500 || error.name === 'AuthRetryableFetchError') {
    return 'The email service is temporarily unavailable. Try again later.';
  }
  return fallback;
}

function PasswordInput({ label, id, ...props }) {
  const t = useCopy();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return <div className="password-input">
    <input {...props} id={id} type={visible ? 'text' : 'password'} autoCapitalize="none" spellCheck={false} />
    <button type="button" aria-label={t((visible ? 'Hide ' : 'Show ') + label.toLowerCase())} aria-controls={id}
      onMouseDown={event => event.preventDefault()} onClick={() => setVisible(current => !current)}>
      <Icon size={18} aria-hidden="true" />
    </button>
  </div>;
}

function GoogleMark() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
    <path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-3-.4-4.5H24v8.5h11a9.4 9.4 0 0 1-4.1 6.2v5.4h6.5c3.8-3.5 6.2-8.7 6.2-15.6z" />
    <path fill="#34A853" d="M24 44c5.4 0 9.9-1.8 13.4-4.9l-6.5-5.4a12 12 0 0 1-18-6.4H6.2v5.5A20 20 0 0 0 24 44z" />
    <path fill="#FBBC05" d="M12.9 27.3a12 12 0 0 1 0-6.6v-5.5H6.2a20 20 0 0 0 0 17.6z" />
    <path fill="#EA4335" d="M24 12c2.9 0 5.4 1 7.4 2.9l5.7-5.7A19 19 0 0 0 24 4a20 20 0 0 0-17.8 11.2l6.7 5.5A12 12 0 0 1 24 12z" />
  </svg>;
}

export default function Account({ mode, onView, leave, setup, recovered, initialError, initialEmail = '' }) {
  const t = useCopy();
  const [pending, setPending] = useState('');
  const [error, setError] = useState(initialError ? { message: initialError } : null);
  const [message, setMessage] = useState('');
  const [emailInput, setEmailInput] = useState(initialEmail);
  const [title, description, button] = copy[mode];
  const isSignIn = mode === 'login' || mode === 'signup';
  const passwordLabel = mode === 'recovery' ? 'New password' : 'Password';
  const accountAction = isSignIn && <button type="button" className="text-button" disabled={Boolean(pending)}
    onClick={() => onView(mode === 'login' ? 'signup' : 'login', emailInput.trim())}>
    {mode === 'login' ? t('Create an account') : t('Already have an account? Sign in')}
  </button>;

  const submit = async event => {
    event.preventDefault();
    if (pending) return;
    setPending('form');
    setError(null);
    setMessage('');
    const { email: address, password, confirm, ...fields } = Object.fromEntries(new FormData(event.currentTarget));
    const email = address?.trim();
    try {
      if (mode === 'setup') {
        await setup(fields);
      } else if (mode === 'forgot') {
        const { error: requestError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectTo('pemulihan') });
        if (requestError && ![400, 404, 422].includes(requestError.status)) {
          throw new Error(emailError(requestError, t('We could not request a password reset. Try again.')));
        }
        setMessage(t('If this email has an account, you’ll receive a password reset link. Open it in the same browser.'));
      } else if (mode === 'recovery') {
        if (password !== confirm) throw new Error(t('Your passwords do not match.'));
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw new Error(t('We could not update your password. Use at least 8 characters and try again.'));
        recovered();
      } else if (mode === 'signup') {
        const { data, error: signupError } = await supabase.auth.signUp({
          email, password, options: { emailRedirectTo: redirectTo('aktivasi') }
        });
        if (signupError?.code === 'user_already_exists') throw new Error(t('This email already has an account. Sign in instead.'));
        if (signupError?.status === 429) throw new Error(t('Too many signup attempts. Wait a moment and try again.'));
        if (signupError) throw new Error(t('We could not create your account. Check your email and use a password with at least 8 characters.'));
        if (!data.session) throw new Error(t('Automatic sign-in is currently unavailable. If you receive a confirmation link, open it in this browser.'));
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
        if (loginError?.code === 'email_not_confirmed') {
          setError({ message: t('Your signup is still pending. Try creating your account again.'), offerSignup: true });
        } else if (['invalid_credentials', 'user_not_found'].includes(loginError?.code)) {
          setError({ message: t('Check your email and password. Don’t have an account yet?'), offerSignup: true });
        } else if (loginError) {
          throw new Error(t('We could not sign you in. Try again.'));
        }
      }
    } catch (failure) { setError({ message: failure.message }); }
    finally { setPending(''); }
  };

  const google = async () => {
    if (pending) return;
    setPending('google');
    setError(null);
    setMessage('');
    try { await beginGoogleLogin(); }
    catch (failure) { setError({ message: failure.message }); setPending(''); }
  };

  return <main className="entry-page"><section className="panel entry-card">
    <Brand /><h1>{t(title)}</h1><p>{t(description)}</p>
    {!supabase ? <p className="form-warning"><CircleAlert size={17} />{t('The account service is unavailable. Try again later.')}</p> : <>
      {isSignIn && <div className="entry-google"><Button className="google-button" onClick={google} disabled={Boolean(pending)}>
        <GoogleMark />{pending === 'google' ? t('Connecting to Google…') : t('Continue with Google')}
      </Button><span>{t('or use email')}</span></div>}
      <form className="entry-form" onSubmit={submit}>
        {mode === 'setup' ? <>
          <Field label={t('Business name')}><input name="name" required maxLength="160" /></Field>
          <Field label={t('Opening cash balance (Rp)')}><input type="number" name="cash" required defaultValue="0" min="0" step="1" /></Field>
        </> : <>
          {mode !== 'recovery' && <Field label="Email"><input type="email" name="email" required autoComplete="email" value={emailInput} onChange={event => setEmailInput(event.target.value)} /></Field>}
          {mode !== 'forgot' && <Field label={t(passwordLabel)}>
            <PasswordInput label={passwordLabel} name="password" required minLength={mode === 'login' ? undefined : 8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </Field>}
          {mode === 'recovery' && <Field label={t('Confirm password')}><PasswordInput label="Confirm password" name="confirm" required minLength="8" autoComplete="new-password" /></Field>}
        </>}
        {error && <div className="form-error entry-error">
          <span role="alert">{t(error.message)}</span>
          {error.offerSignup && accountAction}
        </div>}
        {message && <p className="form-warning" role="status">{message}</p>}
        <Button type="submit" variant="primary" disabled={Boolean(pending)}>{t(pending === 'form' ? 'Please wait…' : button)}</Button>
      </form>
    </>}
    <div className="entry-actions">
      {supabase && mode === 'login' && <button type="button" className="text-button" disabled={Boolean(pending)} onClick={() => onView('forgot', emailInput.trim())}>{t('Forgot password?')}</button>}
      {supabase && !error?.offerSignup && accountAction}
      {supabase && mode === 'forgot' && <button type="button" className="text-button" disabled={Boolean(pending)} onClick={() => onView('login', emailInput.trim())}>{t('Back to sign in')}</button>}
      {leave ? <button type="button" className="text-button" onClick={leave}>{t('Sign out')}</button> : <a className="text-button" href="/">{t('Back to home')}</a>}
    </div>
  </section></main>;
}
