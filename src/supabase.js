import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && publishableKey ? createClient(url, publishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    flowType: 'pkce',
    detectSessionInUrl: false,
    experimental: { appendPkceFlowIdToRedirects: true }
  }
}) : null;

const recoveryKey = 'maviq-password-recovery';
export const redirectTo = mode => new URL('/app/?mode=' + mode, location.origin).href;

export function rememberRecovery(session) {
  try {
    if (session) sessionStorage.setItem(recoveryKey, session.user.id);
    else sessionStorage.removeItem(recoveryKey);
  } catch {}
}

function hasRecovery(session) {
  try {
    return Boolean(session && sessionStorage.getItem(recoveryKey) === session.user.id);
  } catch { return false; }
}

async function storedAccount() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error('We could not restore your session. Sign in again.');
  return { session: data.session, recovery: hasRecovery(data.session) };
}

async function failedCallback(message) {
  const account = await storedAccount();
  if (account.session) return account;
  throw new Error(message);
}

export async function beginGoogleLogin() {
  const settings = await fetch(new URL('/auth/v1/settings', url), {
    headers: { apikey: publishableKey },
    signal: AbortSignal.timeout(8000)
  });
  if (!settings.ok) throw new Error('The Google sign-in service is unavailable.');
  const { external } = await settings.json();
  if (!external?.google) throw new Error('Google sign-in is unavailable. You can sign in with email.');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: redirectTo('oauth'), skipBrowserRedirect: true }
  });
  if (error || !data.url) throw new Error('We could not start Google sign-in. Try again.');
  location.assign(data.url);
}

export async function restoreAccount() {
  const callback = new URL(location.href);
  const params = callback.searchParams;
  const hash = new URLSearchParams(callback.hash.slice(1));
  const code = params.get('code');
  const mode = params.get('mode');
  const invalid = [params, hash].some(part => part.has('error') || part.has('error_code') || part.has('access_token'));
  if (code || invalid || ['oauth', 'aktivasi', 'pemulihan'].includes(mode)) {
    const clean = new URL('/app/', callback.origin);
    history.replaceState(history.state, '', clean);
    if (invalid || !code) return failedCallback('This sign-in, verification, or reset link has expired or is invalid. Request a new link.');
    const { data, error } = await supabase.auth.exchangeCodeForSession(code, {
      flowId: params.get('sb_flow_id') || undefined
    });
    if (error || !data.session) return failedCallback('We could not verify this link. Request a new one and open it in the same browser.');
    const recovery = data.redirectType === 'recovery';
    rememberRecovery(recovery ? data.session : null);
    return { session: data.session, recovery };
  }
  return storedAccount();
}
