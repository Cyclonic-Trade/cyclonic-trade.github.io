-- Versione 28: numeri dell'app, solo per l'amministratore (il creatore dell'app).
-- Chi si registra con un invito che ha admin = true diventa amministratore. Solo conteggi: nessun dato personale.
alter table privato.profili add column admin boolean not null default false;
alter table privato.inviti add column admin boolean not null default false;

create or replace function public.crea_profilo(p_id uuid,p_nick text,p_codice text) returns void language plpgsql security definer set search_path='' as $$
declare amico uuid; capo boolean;
begin
  update privato.inviti set usi=usi-1 where codice=upper(p_codice) and usi>0 returning admin into capo;
  if not found then
    select id into amico from privato.profili where codice=upper(p_codice);
    if amico is null then raise exception 'INVITO'; end if;
  end if;
  insert into privato.profili(id,nick,codice,admin) values(p_id,trim(p_nick),privato.nuovo_codice(),coalesce(capo,false));
  if amico is not null then insert into privato.amicizie(da,a) values(p_id,amico); end if;
end $$;

create function public.sono_admin() returns boolean language plpgsql stable security definer set search_path='' as $$
declare u uuid:=privato.io();
begin return (select admin from privato.profili where id=u); end $$;

create function public.numeri() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  if not (select admin from privato.profili where id=u) then raise exception 'NON_ADMIN'; end if;
  return jsonb_build_object(
    'account',(select count(*) from privato.profili),
    'nuovi7',(select count(*) from privato.profili where creato>now()-interval '7 days'),
    'nuovi30',(select count(*) from privato.profili where creato>now()-interval '30 days'),
    'attivi1',(select count(*) from privato.profili where visto>now()-interval '1 day'),
    'attivi7',(select count(*) from privato.profili where visto>now()-interval '7 days'),
    'attivi30',(select count(*) from privato.profili where visto>now()-interval '30 days'),
    'amicizie',(select count(*) from privato.amicizie where stato='amici'),
    'aperti',(select count(*) from privato.scambi where stato in('proposta','accettata')),
    'conclusi',(select count(*) from privato.scambi where stato='conclusa'),
    'carte',(select coalesce(sum(n),0) from privato.dati),
    'byte',pg_database_size(current_database()));
end $$;
revoke execute on function public.sono_admin(),public.numeri() from public,anon,authenticated;
grant execute on function public.sono_admin(),public.numeri() to authenticated;
