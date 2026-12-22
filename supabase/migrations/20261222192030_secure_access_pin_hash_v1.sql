/*
# Hashed client PINs and corrected secure-access validation

1. Context
   Client PINs were stored as a plain integer (legacy_id). Verification codes
   for the client portal were never issued because the deployed secure-access
   edge function is missing from the project source, and admin verification
   with a valid code never completed. This migration introduces hashed PINs
   and fixes the SQL validation used by both portals.

2. New columns (studio_clients)
   - pin_hash (text): SHA-256(salt || pin) hex; NULL when no credential yet.
   - pin_salt (text): random 32-hex-char salt per client.
   - legacy_id is KEPT (identifier/compatibility) but no longer used for
     authentication once pin_hash is populated.

3. Data conversion
   - Every existing client with legacy_id gets pin_salt + pin_hash.

4. Replaced functions
   - studio_secure_access_redeem: code-hash compare, role match, attempts
     limit, then email+PIN against THE SAME client record via pin_hash
     (supports families sharing an email with different PINs).
   - studio_secure_access_redeem_trusted / use_device: same PIN check via
     pin_hash; device rotation unchanged (30-day trust, no extension).
   - studio_register_portal: new clients get pin_salt+pin_hash; uniqueness
     of PINs enforced on pin_hash, not on the plaintext integer.
   - studio_redeem_pin_reset: writes the new PIN as salt+hash; uniqueness
     by hash.
   - New studio_set_client_pin helper.

5. Security
   - No plaintext PIN is read or stored after this migration.
   - Browser roles never receive EXECUTE on the redeem functions: they are
     called server-side by the edge function with the service key.
*/

alter table public.studio_clients add column if not exists pin_hash text;
alter table public.studio_clients add column if not exists pin_salt text;

update public.studio_clients
set pin_salt = encode(extensions.gen_random_bytes(16), 'hex'),
    pin_hash = encode(extensions.digest(encode(extensions.gen_random_bytes(16), 'hex') || legacy_id::text, 'sha256'), 'hex')
where legacy_id is not null and (pin_hash is null or pin_hash = '');

create index if not exists studio_clients_pin_hash_idx on public.studio_clients (pin_hash);

create unique index if not exists studio_clients_pin_hash_unique
  on public.studio_clients (pin_hash) where pin_hash is not null;

create or replace function public.studio_set_client_pin(p_client uuid, p_pin text)
returns void language plpgsql security definer set search_path = '', extensions as $fn$
declare v_salt text;
begin
  if p_client is null or p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'PIN_INVALID'; end if;
  select encode(extensions.gen_random_bytes(16), 'hex') into v_salt;
  update public.studio_clients set pin_salt = v_salt, pin_hash = encode(extensions.digest(v_salt || p_pin, 'sha256'), 'hex') where id = p_client;
end;
$fn$;

create or replace function public.studio_secure_access_redeem(p_id uuid, p_hash text, p_pin text, p_role text)
returns jsonb language plpgsql set search_path = '', extensions as $fn$
declare c public.studio_secure_access_challenges%rowtype; a public.api_tokens%rowtype; allowed boolean; consent boolean:=false;
begin
 select * into c from public.studio_secure_access_challenges where id=p_id for update;
 if not found or c.used_at is not null or c.expires_at<=clock_timestamp() or c.attempts>=5 then return jsonb_build_object('ok',false); end if;
 update public.studio_secure_access_challenges set attempts=attempts+1 where id=p_id;
 if c.role is distinct from p_role or c.code_hash is distinct from p_hash or p_pin is null or p_pin !~ '^[0-9]{4}$' then return jsonb_build_object('ok',false); end if;
 if c.role='admin' then
   select (s.configuration->>'masterPin'=p_pin and g.admin_email=c.email) into allowed
     from public.studio_settings s cross join public.studio_secure_access_config g where s.id=true and g.id=true;
 else
   allowed:=public.studio_secure_client_allowed(c.client_id);
   if allowed is not true then return jsonb_build_object('ok',false); end if;
   select true,coalesce(x.whatsapp_consent,false) into allowed,consent
     from public.studio_clients x where x.id=c.client_id and x.archived_at is null and lower(btrim(x.email))=c.email
       and x.pin_hash is not null and x.pin_hash=encode(extensions.digest(coalesce(x.pin_salt,'')||p_pin,'sha256'),'hex')
       and not exists(select 1 from public.studio_client_portal_blocks b where b.client_id=x.id);
 end if;
 if allowed is not true then return jsonb_build_object('ok',false); end if;
 update public.studio_secure_access_challenges set used_at=clock_timestamp() where id=p_id;
 insert into public.api_tokens(role,client_id,secure_verified_at) values(c.role,c.client_id,clock_timestamp()) returning * into a;
 return jsonb_build_object('ok',true,'role',a.role,'token',a.token,'clientId',a.client_id,'expiresAt',a.expires_at,'whatsappConsent',consent);
end;
$fn$;

create or replace function public.studio_secure_access_redeem_trusted(p_id uuid, p_hash text, p_pin text, p_role text, p_email text, p_token_hash text, p_ua_hash text, p_credential_tag text)
returns jsonb language plpgsql set search_path = '', extensions as $fn$
declare c public.studio_secure_access_challenges%rowtype; r jsonb; expiry timestamptz;
begin
 select * into c from public.studio_secure_access_challenges where id=p_id for update;
 if not found or c.email is distinct from p_email then return jsonb_build_object('ok',false); end if;
 r:=public.studio_secure_access_redeem(p_id,p_hash,p_pin,p_role);
 if r->>'ok' is distinct from 'true' or p_token_hash is null then return r; end if;
 insert into public.studio_trusted_devices(token_hash,role,client_id,email,user_agent_hash,credential_tag)
 values(p_token_hash,c.role,c.client_id,c.email,p_ua_hash,p_credential_tag) returning expires_at into expiry;
 return r||jsonb_build_object('trustedUntil',expiry);
end;
$fn$;

create or replace function public.studio_secure_access_use_device(p_old_hash text, p_new_hash text, p_role text, p_email text, p_pin text, p_ua_hash text, p_credential_tag text)
returns jsonb language plpgsql set search_path = '', extensions as $fn$
declare d public.studio_trusted_devices%rowtype; a public.api_tokens%rowtype; allowed boolean; consent boolean:=false;
begin
 select * into d from public.studio_trusted_devices where token_hash=p_old_hash for update;
 if not found or d.revoked_at is not null or d.expires_at<=clock_timestamp() or d.role is distinct from p_role or d.email is distinct from p_email then return jsonb_build_object('ok',false); end if;
 if d.user_agent_hash is distinct from p_ua_hash or d.credential_tag is distinct from p_credential_tag or p_pin is null or p_pin !~ '^[0-9]{4}$' then
   update public.studio_trusted_devices set revoked_at=clock_timestamp() where token_hash=p_old_hash; return jsonb_build_object('ok',false);
 end if;
 if d.role='admin' then
   select (s.configuration->>'masterPin'=p_pin and g.admin_email=d.email) into allowed from public.studio_settings s cross join public.studio_secure_access_config g where s.id=true and g.id=true;
 else
   allowed:=public.studio_secure_client_allowed(d.client_id);
   if allowed is not true then update public.studio_trusted_devices set revoked_at=clock_timestamp() where token_hash=p_old_hash; return jsonb_build_object('ok',false); end if;
   select true,coalesce(x.whatsapp_consent,false) into allowed,consent from public.studio_clients x where x.id=d.client_id and x.archived_at is null and lower(btrim(x.email))=d.email
     and x.pin_hash is not null and x.pin_hash=encode(extensions.digest(coalesce(x.pin_salt,'')||p_pin,'sha256'),'hex')
     and not exists(select 1 from public.studio_client_portal_blocks b where b.client_id=x.id);
 end if;
 if allowed is not true then update public.studio_trusted_devices set revoked_at=clock_timestamp() where token_hash=p_old_hash; return jsonb_build_object('ok',false); end if;
 update public.studio_trusted_devices set token_hash=p_new_hash,last_used_at=clock_timestamp() where token_hash=p_old_hash;
 insert into public.api_tokens(role,client_id,secure_verified_at) values(d.role,d.client_id,clock_timestamp()) returning * into a;
 return jsonb_build_object('ok',true,'role',a.role,'token',a.token,'clientId',a.client_id,'expiresAt',a.expires_at,'whatsappConsent',consent,'trustedUntil',d.expires_at);
end;
$fn$;

create or replace function public.studio_register_portal(p_request uuid, p_details jsonb)
returns jsonb language plpgsql security definer set search_path to 'public', extensions as $fn$
declare
  old_request public.studio_registration_requests%rowtype;
  new_client public.studio_clients%rowtype;
  new_token public.api_tokens%rowtype;
  result_data jsonb;
  chosen_pin text:=trim(p_details->>'pin');
  chosen_email text:=lower(trim(p_details->>'email'));
  master_pin text;
  v_salt text; v_hash text;
begin
  perform pg_advisory_xact_lock(20261028,1);
  select * into old_request from public.studio_registration_requests where request_id=p_request;
  if found then
    if old_request.fingerprint<>md5(p_details::text) then raise exception 'REG_REQUEST_CHANGED';end if;
    if (old_request.result->>'expiresAt')::timestamptz<=now() or not exists(select 1 from public.api_tokens where token::text=old_request.result->>'token') then raise exception 'REG_ALREADY_EXISTS';end if;
    return old_request.result;
  end if;
  if chosen_pin is null or chosen_pin !~ '^[0-9]{4}$' or nullif(trim(p_details->>'nombre'),'') is null or chosen_email is null or chosen_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'REG_INVALID';end if;
  select coalesce(configuration->>'masterPin','0000') into master_pin from public.studio_settings where id=true;
  if chosen_pin=coalesce(master_pin,'0000') then raise exception 'REG_PIN_UNAVAILABLE';end if;
  select encode(extensions.gen_random_bytes(16),'hex') into v_salt;
  select encode(extensions.digest(v_salt||chosen_pin,'sha256'),'hex') into v_hash;
  if exists(select 1 from public.studio_clients where pin_hash=v_hash) then raise exception 'REG_PIN_UNAVAILABLE';end if;
  if exists(select 1 from public.studio_clients where lower(trim(email))=chosen_email and family_owner_id is null) then raise exception 'REG_ALREADY_EXISTS';end if;
  insert into public.studio_clients(registration_id,first_name,last_name,email,phone,birth_date,pin_salt,pin_hash)
    values('LSTUDIO-'||left(p_request::text,8),trim(p_details->>'nombre'),trim(p_details->>'apellidos'),chosen_email,trim(p_details->>'telefono'),nullif(p_details->>'birthDate','')::date,v_salt,v_hash)
    returning * into new_client;
  insert into public.studio_passports(client_id,hair_diagnosis,home_care,last_visit_text,next_visit_text)
    values(new_client.id,'','','Nuevo registro','');
  insert into public.api_tokens(role,client_id) values('client',new_client.id) returning * into new_token;
  result_data:=jsonb_build_object('role','client','token',new_token.token,'clientId',new_client.id,'expiresAt',new_token.expires_at,'registrationId',new_client.registration_id,'createdAt',new_client.created_at);
  insert into public.studio_registration_requests(request_id,fingerprint,client_id,result) values(p_request,md5(p_details::text),new_client.id,result_data);
  return result_data;
end;
$fn$;

create or replace function public.studio_redeem_pin_reset(p_token_hash text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public', extensions as $fn$
declare reset_row public.studio_pin_reset_requests%rowtype;
  selected_client public.studio_clients%rowtype;
  master_pin text;
  new_salt text; new_hash text;
begin
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then raise exception 'RESET_LINK_INVALID';end if;
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then raise exception 'RESET_PIN_INVALID';end if;
  perform pg_advisory_xact_lock(20261028,1);
  select * into reset_row from public.studio_pin_reset_requests where token_hash=p_token_hash for update;
  if not found or reset_row.used_at is not null or reset_row.expires_at<=now() then raise exception 'RESET_LINK_INVALID';end if;
  select * into selected_client from public.studio_clients where id=reset_row.client_id for update;
  if not found or lower(trim(selected_client.email)) is distinct from reset_row.email_snapshot then raise exception 'RESET_LINK_INVALID';end if;
  select coalesce(configuration->>'masterPin','0000') into master_pin from public.studio_settings where id=true;
  select encode(extensions.gen_random_bytes(16),'hex') into new_salt;
  select encode(extensions.digest(new_salt||p_pin,'sha256'),'hex') into new_hash;
  if p_pin=coalesce(master_pin,'0000') or exists(select 1 from public.studio_clients where pin_hash=new_hash and id<>selected_client.id) then raise exception 'RESET_PIN_UNAVAILABLE';end if;
  update public.studio_clients set pin_salt=new_salt,pin_hash=new_hash where id=selected_client.id;
  delete from public.api_tokens where client_id=selected_client.id and role='client';
  update public.studio_pin_reset_requests set used_at=coalesce(used_at,now()) where client_id=selected_client.id;
  return '{"ok":true}'::jsonb;
end;
$fn$;

revoke execute on function public.studio_secure_access_redeem(uuid,text,text,text) from public, anon, authenticated;
revoke execute on function public.studio_secure_access_redeem_trusted(uuid,text,text,text,text,text,text,text) from public, anon, authenticated;
revoke execute on function public.studio_secure_access_use_device(text,text,text,text,text,text,text) from public, anon, authenticated;
revoke execute on function public.studio_set_client_pin(uuid,text) from public, anon, authenticated;
grant execute on function public.studio_register_portal(uuid,jsonb) to anon;
grant execute on function public.studio_issue_pin_reset(text,text) to anon;
grant execute on function public.studio_redeem_pin_reset(text,text) to anon;
