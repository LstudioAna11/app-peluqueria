/*
# Grant service_role SELECT on studio_portal_maintenance

1. Problem
- The `studio-secure-access` edge function (service role) reads
  `studio_portal_maintenance` at the very start of every "start" operation.
- That table had NO grant for `service_role` (only `postgres`), so every
  attempt to begin login returned 503 "El acceso no está disponible
  temporalmente." for both the client portal and the 360studio intranet.

2. Change
- `GRANT SELECT ON studio_portal_maintenance TO service_role;`
- Read-only: the function only needs the `mode` column. No policies,
  columns, or data are touched.

3. Notes
- `service_role` bypasses RLS but still needs table grants; this adds the
  minimum privilege required.
*/

GRANT SELECT ON public.studio_portal_maintenance TO service_role;
