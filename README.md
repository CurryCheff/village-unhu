# Village Unhu

A Vite + React site for the Village Unhu contemporary art village.

## Forms setup

This project sends form submissions through Web3Forms.

1. Sign up at https://web3forms.com and create an access key.
2. Copy `.env.example` to `.env.local` and add your key:
   `VITE_WEB3FORMS_KEY=your_access_key_here`
3. For local development, keep the key in `.env.local` and do not commit it.
4. On the host (Cloudflare Workers), add the same variable as a build variable named `VITE_WEB3FORMS_KEY`. Vite reads it at build time.
5. For hCaptcha spam protection, use the Web3Forms-supported site key:
   `50b2fe65-b00b-4b9e-ad62-3ba471098be2`

The contact, residency, and newsletter forms submit to the Web3Forms endpoint using the configured access key. Web3Forms routes submissions to the recipient configured for that key. The newsletter form sends an email submission with the subject `New newsletter signup`; it does not connect to a separate mailing-list service.

Vite embeds variables prefixed with `VITE_` in the browser bundle. Keep the access key in `.env.local` and the Cloudflare build variables, and never commit a real key. It is not a server-only secret.

## Spam protection and hCaptcha

The forms use a layered anti-spam approach:

- hidden honeypot input to catch obvious bots
- hCaptcha with `sitekey="50b2fe65-b00b-4b9e-ad62-3ba471098be2"`
- `reCaptchaCompat={false}` per the Web3Forms integration example
- required `h-captcha-response` field in every Web3Forms payload
- local cooldown and rate-limit checks using `localStorage`
- stronger validation for disposable email domains and malformed input

This follows the Web3Forms hCaptcha guidance. The access key is supplied through environment configuration, but is used by this client-side site.

> Note: the free Web3Forms plan uses the shared site key above; domain restriction is not available on the free tier.
