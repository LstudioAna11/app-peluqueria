# Project memory

## Product intent & audience

- L'Studio Ana: single-page React PWA (Vite) with a multilingual client booking portal (secure access) and a 360° studio management intranet view.
- End users: multilingual client audience; intranet is studio-only.
- Client records ("fichas", ~90) may share an email across family members with distinct PINs.

## Brand personality & voice

- Elegant, bespoke, production-grade; explicitly not cookie-cutter.

## Visual design & UX direction

- Tailwind CSS styling; Lucide React icons; `@/` alias for `src/` imports.
- Portal screens include: gift cards (regalos), vouchers (bonos), appointment management (gestión de citas), repeat-appointment flow (repetir cita), permissions (permisos), server error messages, popups/modals, accessibility labels.
- UI text driven by translation dictionaries wired to the language selector; language prop passed down to portal components.
- Login UX: single secure-access form (email + 4-digit PIN + 6-digit email code); browser password-manager autofill supported; push-notifications panel links to it. "Confiar en este dispositivo" checkbox during code verification; a "forget this device" option exists.

## Decisions, constraints & rationale

- i18n: 12 languages, 734 keys each; Spanish primary. Proper nouns, some intranet texts, private notes/descriptions/saved posts intentionally kept in Spanish/original language; translating those would need a separate mechanism.
- New translation keys must be added across all 12 languages; verify via build.
- Preserve existing design and app logic; only touch translations when that's the task.
- Auth architecture: PINs stored as peppered hashes (pgcrypto in `extensions` schema); 6-digit email codes hashed, expire in 5 min, max 5 attempts; case-insensitive email lookup; trusted devices last 30 days; redeem code + device creation in one step; `start` may return `ok:false` with `challengeId` (401) to avoid revealing whether an email exists.
- Sessions now last 30 days when the device is trusted (previously 12 h). Returning users on a trusted device get automatic session restore and re-auth with email + PIN only, no email code. Code still required on new devices/browsers, after trust expiry (30 days), or on suspicious activity.
- Server-side fix deployed: trusted-device sessions persist expiry correctly; a root cause was the app clearing trusted devices when the browser lost the trust flag, plus 12 h session expiry forcing daily re-auth. Server-only change; no rebuild needed.
- Edge function `studio-secure-access` (deployed) handles start/redeem, sends codes via Resend; registration and PIN recovery use the same system.
- Legacy PIN-only auth fully removed: server `auth` action returns 410; `authenticate` removed from `studioApi.ts`; dead handlers in App.tsx deleted; `AuthResult` type retained (used by portal registration).
- Supabase structure not to be modified beyond applied migrations; do not publish.
- No extra UI/icon/theme packages unless absolutely necessary.

## Open questions & assumptions

- Real-world email deliverability of 6-digit codes via Resend still pending confirmation.
- Long-session behavior (30-day restore) not yet user-tested end-to-end; flow: sign out, verify once with "Confiar en este dispositivo", then expect codeless entry for 30 days.
- Private notes/descriptions/saved posts translation strategy still pending.
- Some hard-coded strings may remain unconnected to the language selector if outside touched modules.
- Terminal tool limits can block repeated build checks; static review used as fallback.