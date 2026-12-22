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
- Login UX: single secure-access form (email + 4-digit PIN + 6-digit email code) replacing the old PIN-only screens; browser password-manager autofill supported; push-notifications panel links to it instead of its old PIN input.

## Decisions, constraints & rationale

- i18n: 12 languages, 734 keys each; Spanish primary. Proper nouns, some intranet texts, private notes/descriptions/saved posts intentionally kept in Spanish/original language; translating those would need a separate mechanism.
- New translation keys must be added across all 12 languages; verify via build.
- Preserve existing design and app logic; only touch translations when that's the task.
- Auth architecture: PINs stored as hashes (peppered, via pgcrypto in `extensions` schema; migration converted all existing PINs); 6-digit email codes hashed, expire in 5 min, max 5 attempts; email lookup case-insensitive; trusted devices last 30 days and redeem code + device creation in one step; `start` may return `ok:false` with `challengeId` (401) to avoid revealing whether an email exists.
- Edge function `studio-secure-access` (deployed) handles start/redeem, sends codes via Resend; registration and PIN recovery use the same system.
- Legacy PIN-only auth fully removed: server `auth` action returns 410; `authenticate` removed from `studioApi.ts`; dead handlers in App.tsx deleted; `AuthResult` type retained (used by portal registration).
- Supabase structure not to be modified beyond applied migrations; do not publish.
- No extra UI/icon/theme packages unless absolutely necessary.

## Open questions & assumptions

- Real-world email deliverability test pending (confirm 6-digit code reaches inbox via Resend); everything else operational.
- Private notes/descriptions/saved posts translation strategy still pending.
- Some hard-coded strings may remain unconnected to the language selector if outside touched modules.
- Terminal tool limits can block repeated build checks; static review used as fallback.