-- Primer Play · Licencias en línea
-- Pega todo este archivo en Supabase > SQL Editor > New query > Run.
-- Se puede volver a correr sin perder datos.
--
-- Dos tipos de licencia, fáciles de reconocer por el inicio del código:
--   PP-XXXX-XXXX   → clientes de Antena Studio (una por cliente, sin vencimiento)
--   CAM-XXXX-XXXX  → instituciones; cada una con su propio prefijo (CAM = Colegio de Audio México)
-- Los códigos viejos AL-XXXX-XXXX-XX siguen funcionando sin internet, como siempre.

create extension if not exists pgcrypto;

-- ---------- Quién puede administrar ----------
create table if not exists admins (
  correo text primary key
);
insert into admins (correo) values ('ferrer@antenastudio.com') on conflict do nothing;

create or replace function es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(correo) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- ---------- Grupos: "Clientes Antena Studio" o una institución por ciclo ----------
create table if not exists grupos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('cliente', 'institucion')),
  nombre text not null,
  prefijo text not null check (prefijo ~ '^[A-Z]{2,4}$' and prefijo not like 'AL%'),
  ciclo text,
  vence date,                 -- fecha en que se apagan todas las licencias del grupo (null = nunca)
  precio numeric,             -- lo que cobras por licencia activada (solo informativo)
  notas text,
  creado timestamptz not null default now()
);

insert into grupos (tipo, nombre, prefijo, notas)
select 'cliente', 'Clientes Antena Studio', 'PP', 'Una licencia por cliente del estudio. Pago único, sin vencimiento.'
where not exists (select 1 from grupos where tipo = 'cliente');

-- ---------- Licencias: un código por persona ----------
create table if not exists licencias (
  codigo text primary key,
  grupo_id uuid not null references grupos(id) on delete restrict,
  etiqueta text,              -- nombre del cliente, o nota tuya
  estado text not null default 'libre' check (estado in ('libre', 'activa', 'suspendida')),
  titular text,               -- nombre que escribió la persona al activar
  correo text,                -- correo con el que quedó amarrada
  sesion uuid,                -- equipo 1: sesión válida
  dispositivo text,
  canjeada timestamptz,
  ultima_verificacion timestamptz,
  cambios_dispositivo int not null default 0,
  vence date,                 -- vencimiento propio de esta licencia (si no, manda el del grupo)
  creado timestamptz not null default now()
);
create index if not exists licencias_grupo on licencias (grupo_id);
-- Segundo equipo simultáneo por licencia (celular + computadora, por ejemplo)
alter table licencias add column if not exists uso1 timestamptz;
alter table licencias add column if not exists sesion2 uuid;
alter table licencias add column if not exists dispositivo2 text;
alter table licencias add column if not exists uso2 timestamptz;

-- ---------- Seguridad: solo tú ves y cambias las tablas ----------
alter table admins enable row level security;
alter table grupos enable row level security;
alter table licencias enable row level security;

drop policy if exists admin_grupos on grupos;
create policy admin_grupos on grupos for all to authenticated using (es_admin()) with check (es_admin());
drop policy if exists admin_licencias on licencias;
create policy admin_licencias on licencias for all to authenticated using (es_admin()) with check (es_admin());
drop policy if exists admin_admins on admins;
create policy admin_admins on admins for select to authenticated using (es_admin());

-- Resumen por grupo para el panel
create or replace view resumen_grupos with (security_invoker = true) as
select g.*,
  count(l.codigo)                                        as generados,
  count(l.codigo) filter (where l.estado = 'libre')      as libres,
  count(l.codigo) filter (where l.estado = 'activa')     as activas,
  count(l.codigo) filter (where l.estado = 'suspendida') as suspendidas,
  count(l.codigo) filter (where l.canjeada is not null)  as canjeadas
from grupos g left join licencias l on l.grupo_id = g.id
group by g.id;

-- ---------- Generar códigos (solo tú) ----------
create or replace function nuevo_codigo(p_prefijo text) returns text
language plpgsql volatile set search_path = public, extensions as $$   -- en Supabase, pgcrypto vive en el esquema extensions
declare
  abc constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  b bytea; c text; i int;
begin
  loop
    b := gen_random_bytes(8); c := '';
    for i in 0..7 loop
      c := c || substr(abc, (get_byte(b, i) % 32) + 1, 1);
      if i = 3 then c := c || '-'; end if;
    end loop;
    c := p_prefijo || '-' || c;
    exit when not exists (select 1 from licencias where codigo = c);
  end loop;
  return c;
end $$;

create or replace function crear_codigos(p_grupo uuid, p_cantidad int, p_etiqueta text default null)
returns setof text
language plpgsql volatile security definer set search_path = public as $$
declare g grupos; c text; i int;
begin
  if not es_admin() then raise exception 'sin permiso'; end if;
  if p_cantidad < 1 or p_cantidad > 500 then raise exception 'cantidad fuera de rango'; end if;
  select * into g from grupos where id = p_grupo;
  if not found then raise exception 'grupo no existe'; end if;
  for i in 1..p_cantidad loop
    c := nuevo_codigo(g.prefijo);
    insert into licencias (codigo, grupo_id, etiqueta) values (c, g.id, p_etiqueta);
    return next c;
  end loop;
end $$;

-- ---------- Lo que usa la app (público, sin iniciar sesión) ----------
create or replace function canjear_codigo(p_codigo text, p_titular text, p_correo text, p_dispositivo text)
returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
-- Cada licencia funciona en 2 equipos a la vez. Un tercer equipo reemplaza al que lleva más tiempo sin usarse.
declare l licencias; g grupos; v date; cod text; cor text; dev text; s uuid;
begin
  cod := upper(regexp_replace(coalesce(p_codigo, ''), '\s', '', 'g'));
  cor := lower(trim(coalesce(p_correo, '')));
  dev := left(coalesce(p_dispositivo, ''), 64);
  if cor !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return json_build_object('ok', false, 'motivo', 'correo'); end if;
  select * into l from licencias where codigo = cod for update;
  if not found then return json_build_object('ok', false, 'motivo', 'no_existe'); end if;
  select * into g from grupos where id = l.grupo_id;
  v := coalesce(l.vence, g.vence);
  if l.estado = 'suspendida' then return json_build_object('ok', false, 'motivo', 'suspendida'); end if;
  if v is not null and v < current_date then return json_build_object('ok', false, 'motivo', 'vencida'); end if;

  if l.estado = 'libre' then
    s := gen_random_uuid();
    update licencias set estado = 'activa', titular = left(trim(coalesce(p_titular, '')), 80), correo = cor,
      sesion = s, dispositivo = dev, uso1 = now(), sesion2 = null, dispositivo2 = null, uso2 = null,
      canjeada = coalesce(canjeada, now()), ultima_verificacion = now()
    where codigo = cod;
  elsif lower(coalesce(l.correo, '')) <> cor then
    return json_build_object('ok', false, 'motivo', 'en_uso');
  elsif l.dispositivo = dev and l.sesion is not null then
    s := l.sesion; update licencias set uso1 = now(), ultima_verificacion = now() where codigo = cod;
  elsif l.dispositivo2 = dev and l.sesion2 is not null then
    s := l.sesion2; update licencias set uso2 = now(), ultima_verificacion = now() where codigo = cod;
  elsif l.sesion is null then
    s := gen_random_uuid(); update licencias set sesion = s, dispositivo = dev, uso1 = now(), ultima_verificacion = now() where codigo = cod;
  elsif l.sesion2 is null then
    s := gen_random_uuid(); update licencias set sesion2 = s, dispositivo2 = dev, uso2 = now(), ultima_verificacion = now() where codigo = cod;
  else
    -- Ya hay 2 equipos: el tercero entra en lugar del que lleva más tiempo sin usarse.
    if l.cambios_dispositivo >= 5 then return json_build_object('ok', false, 'motivo', 'limite_cambios'); end if;
    s := gen_random_uuid();
    if coalesce(l.uso1, 'epoch') <= coalesce(l.uso2, 'epoch') then
      update licencias set sesion = s, dispositivo = dev, uso1 = now(), cambios_dispositivo = cambios_dispositivo + 1, ultima_verificacion = now() where codigo = cod;
    else
      update licencias set sesion2 = s, dispositivo2 = dev, uso2 = now(), cambios_dispositivo = cambios_dispositivo + 1, ultima_verificacion = now() where codigo = cod;
    end if;
  end if;

  return json_build_object('ok', true, 'sesion', s, 'tipo', g.tipo, 'grupo', g.nombre, 'vence', v);
end $$;

create or replace function verificar_licencia(p_codigo text, p_sesion uuid)
returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
declare l licencias; g grupos; v date;
begin
  select * into l from licencias where codigo = upper(coalesce(p_codigo, ''));
  if not found then return json_build_object('ok', false, 'motivo', 'no_existe'); end if;
  select * into g from grupos where id = l.grupo_id;
  v := coalesce(l.vence, g.vence);
  if l.estado = 'suspendida' then return json_build_object('ok', false, 'motivo', 'suspendida'); end if;
  if l.estado <> 'activa' then return json_build_object('ok', false, 'motivo', 'liberada'); end if;
  if v is not null and v < current_date then return json_build_object('ok', false, 'motivo', 'vencida'); end if;
  if p_sesion is null or (l.sesion is distinct from p_sesion and l.sesion2 is distinct from p_sesion) then
    return json_build_object('ok', false, 'motivo', 'otra_sesion');
  end if;
  if l.sesion = p_sesion then update licencias set uso1 = now(), ultima_verificacion = now() where codigo = l.codigo;
  else update licencias set uso2 = now(), ultima_verificacion = now() where codigo = l.codigo; end if;
  return json_build_object('ok', true, 'tipo', g.tipo, 'grupo', g.nombre, 'vence', v);
end $$;

revoke all on function nuevo_codigo(text) from public, anon, authenticated;
revoke all on function crear_codigos(uuid, int, text) from public, anon;
grant execute on function crear_codigos(uuid, int, text) to authenticated;
revoke all on function canjear_codigo(text, text, text, text) from public;
revoke all on function verificar_licencia(text, uuid) from public;
grant execute on function canjear_codigo(text, text, text, text) to anon, authenticated;
grant execute on function verificar_licencia(text, uuid) to anon, authenticated;
