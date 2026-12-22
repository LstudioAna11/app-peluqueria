/*
# Add studio_secure_client_pin_ok

Server-side PIN check used by the secure-access edge function: verifies a
4-digit PIN against the stored salt+hash of ONE client record. Returns
boolean only; no plaintext or hash leaves the database. Callable only by
the service role (the edge function), never by browsers.
*/

create or replace function public.studio_secure_client_pin_ok(p_client uuid, p_pin text)
returns boolean language sql security definer set search_path = '', extensions as $fn$
  select p_pin is not null and p_pin ~ '^[0-9]{4}$'
    and exists(
      select 1 from public.studio_clients
      where id = p_client and archived_at is null
        and pin_hash = encode(extensions.digest(coalesce(pin_salt,'') || p_pin, 'sha256'), 'hex')
    );
$fn$;

revoke execute on function public.studio_secure_client_pin_ok(uuid, text) from public, anon, authenticated;
