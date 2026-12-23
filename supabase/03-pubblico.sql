-- Versione 29: ognuno sceglie se le sue carte offerte e la Wish List sono pubbliche, solo per gli amici o private.
-- "pub" è la parte pubblica, che l'app manda a parte: chi non ha scelto Pubblica ha pub vuoto e non compare a nessuno.
alter table privato.vetrine add column if not exists pub jsonb check(pub is null or octet_length(pub::text)<=4000000);
create index if not exists vetrine_pub on privato.vetrine(quando desc) where pub is not null;

drop function if exists public.pubblica(jsonb);
create or replace function public.pubblica(p_vetrina jsonb,p_pub jsonb default null) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  insert into privato.vetrine(id,vetrina,pub) values(u,p_vetrina,p_pub)
  on conflict(id) do update set vetrina=excluded.vetrina,pub=excluded.pub,quando=now();
end $$;

create or replace function public.vetrina(p_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=privato.io(); r jsonb;
begin
  if privato.sono_amici(u,p_id) then return (select vetrina from privato.vetrine where id=p_id); end if;
  select pub into r from privato.vetrine where id=p_id;
  if r is null then raise exception 'NON_AMICI'; end if;
  return r;
end $$;

create or replace function public.giocatori_pubblici() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  return (select coalesce(jsonb_agg(x),'[]') from (
    select p.id,p.nick,v.quando v from privato.vetrine v join privato.profili p on p.id=v.id
    where v.pub is not null and p.id<>u and not privato.sono_amici(u,p.id) order by v.quando desc limit 50) x);
end $$;

create or replace function public.chiedi_amicizia_a(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); c text;
begin
  select p.codice into c from privato.profili p join privato.vetrine v on v.id=p.id where p.id=p_id and v.pub is not null;
  if c is null then raise exception 'NON_AMICI'; end if;
  return public.chiedi_amicizia(c);
end $$;

revoke execute on function public.pubblica(jsonb,jsonb),public.giocatori_pubblici(),public.chiedi_amicizia_a(uuid) from public,anon,authenticated;
grant execute on function public.pubblica(jsonb,jsonb),public.giocatori_pubblici(),public.chiedi_amicizia_a(uuid) to authenticated;
select 'Fatto' as risultato;
