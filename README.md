# MAVIQ

MAVIQ (Merchant Analytics & Venture Intelligence Quotient) is an AI-powered business management and decision support platform for small businesses worldwide, with an initial focus on food and beverage businesses.

The dashboard brings together purchases, ingredient inventory, recipes, sales, estimated cost of goods sold (COGS), and cash flow. The current preview uses Indonesian rupiah (IDR) for financial records and Asia/Jakarta for reporting periods.

## Preview and Development

```sh
npm ci
npm run dev
npm test
npm run build
```

The build requires Node.js 22 or later and outputs to `dist`. To create a Preview Deployment, import the repository into Vercel as a Vite project and select the branch you want to test.

- `/` is the public landing page.
- `/app/` is the dashboard. Sign in or create an account with Google or email.
- The draggable **Guide** mascot links to sections of the landing page and can start an automatic tour. The tour stops when the visitor resumes scrolling.

Run the Vite frontend on its own to review the public pages and forms. Use `vercel dev` or a Preview Deployment to test server functions.

## Supabase Workspace Setup

1. Run the [workspace migration](migrations/001_maviq_workspace.sql) in the Supabase SQL Editor. The migration creates tables and a private storage bucket with owner-based access policies.
2. Add the variables listed in [.env.example](.env.example) under **Vercel → Project Settings → Environment Variables**. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for browser authentication. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` for server functions.
3. In **Supabase → Auth → URL Configuration**, set the Site URL and add `https://<active-host>/app/**` to the redirect allowlist for each MAVIQ domain. This pattern covers callbacks under `/app/`, including those with query parameters.
4. Set `VERYFI_CLIENT_ID`, `VERYFI_USERNAME`, and `VERYFI_API_KEY` from your Veryfi API account to enable receipt scanning. Set `GEMINI_API_KEY` from Google AI Studio to enable chat and briefings. The default model is `gemini-3.5-flash-lite`. Use `GEMINI_MODEL` to override it.
5. Enable the variables for **Production** or **Preview**, depending on which deployment you want to test. Redeploy after saving the variables.

Keep `SUPABASE_SECRET_KEY`, `VERYFI_*`, and `GEMINI_API_KEY` in Vercel Environment Variables or a local environment file excluded from Git. The browser requires only the Supabase URL and a publishable key or legacy `anon` key. The build rejects role-bearing keys other than `anon` in the publishable-key variable and rejects private variables with the `VITE_` prefix.

### Google Sign-In

1. Configure the OAuth consent screen in Google Cloud Console and create a **Web application** OAuth client. If the Google app is in **Testing** mode, add the testers’ email addresses.
2. Set Google’s **Authorized redirect URI** to the exact callback URL shown in the Supabase Google provider settings. It typically follows the format `https://<project-ref>.supabase.co/auth/v1/callback`.
3. In **Supabase → Auth → Sign In / Providers → Google**, enable Google and enter the Google Client ID and Client Secret. Supabase stores the secret and handles the OAuth flow.
4. On an allowed MAVIQ domain, select **Sign In → Continue with Google**. For email confirmation or password resets, open the link in the same browser so the PKCE callback can be verified.

### Data and Testing

Workspace endpoints validate the user’s token and scope access to data owned by that user. Visitors without a session are redirected to the sign-in form.

The MVP stores one PostgreSQL snapshot per owner. The server validates each command and updates stock, cash flow, and history together only if the snapshot revision matches. Retries reuse the same command ID. Receipt uploads are stored in a private bucket with owner-based access.

Local tests check financial calculations against expected results. End-to-end testing requires valid Preview credentials for Supabase Auth, Veryfi OCR, and Gemini. Exports are outside the scope of the current preview.

## Daily Market Prices

The **Market Prices** feature currently covers Indonesian traditional markets. It retrieves reference prices from [Bank Indonesia’s National PIHPS](https://www.bi.go.id/hargapangan/TabelHarga/PasarTradisionalDaerah) through the public endpoint used by the PIHPS price table. No additional API key is required.

The landing page shows a national summary. Signed-in users can filter by national or available provincial data and look up dates up to one year back. Each commodity shows its unit, publication date, and price change compared with the previous publication within an eight-day window.

If prices have yet to be published for the selected date, MAVIQ shows the latest publication within that window. If the source is unavailable, MAVIQ can show the last copy saved in the browser for the same region and date. Reference prices appear separately from business transactions and COGS estimates.

## MAVIQ Assistant

Click, tap, or press Enter on the 2D mascot in the bottom-right corner to open the assistant. The mascot shows its first message bubble after 15–45 seconds of inactivity. While the user remains idle, additional bubbles appear at random intervals of 40–85 seconds. Each automatic bubble stays visible for about 6.5 seconds. Hovering over the mascot also triggers an animation and a bubble that closes when the pointer leaves.

The first bubble prioritizes low-stock alerts when available. Later bubbles rotate among greetings based on Jakarta time, transaction reminders when the day has no records, and offers of help.

The assistant uses the signed-in user’s workspace summary and Gemini to answer open-ended questions. Chat and briefings share `GEMINI_API_KEY` and `GEMINI_MODEL`. Conversations stay in browser memory while the page is open. The assistant provides information only.
