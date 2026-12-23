-- Versione 35: playgroup. Gruppi privati di giocatori: ci si entra solo su invito e solo se la persona accetta.
-- Chi è nel gruppo vede i nickname degli altri; le carte restano visibili solo agli amici (o a tutti, se Pubblica).
-- Si può eseguire più volte senza problemi. Non cambia niente di ciò che esiste già.
create table if not exists privato.gruppi(
  id uuid primary key default gen_random_uuid(),
  nome text not null check(char_length(nome) between 2 and 40),
  codice text not null unique default privato.nuovo_codice(),
  creato timestamptz not null default now()
);
-- stato "tolto": il responsabile lo ha tolto, il link del gruppo non basta più per rientrare
create table if not exists privato.membri(
  gruppo uuid not null references privato.gruppi(id) on delete cascade,
  id uuid not null references privato.profili(id) on delete cascade,
  stato text not null default 'invitato' check(stato in('invitato','dentro','tolto')),
  da uuid references privato.profili(id) on delete set null,
  quando timestamptz not null default clock_timestamp(),
  primary key(gruppo,id)
);
create index if not exists membri_id on privato.membri(id);
create index if not exists membri_da on privato.membri(da);
alter table privato.gruppi enable row level security;
alter table privato.membri enable row level security;

-- ---------- funzioni interne ----------
create or replace function privato.nel_gruppo(g uuid,u uuid) returns boolean language sql stable set search_path='' as $$
  select exists(select 1 from privato.membri where gruppo=g and id=u and stato='dentro');
$$;
-- responsabile = chi è nel gruppo da più tempo: all'inizio chi lo ha creato; se esce, tocca al successivo
create or replace function privato.capo_gruppo(g uuid) returns uuid language sql stable set search_path='' as $$
  select id from privato.membri where gruppo=g and stato='dentro' order by quando,id limit 1;
$$;
-- un gruppo senza più nessuno dentro sparisce, anche quando l'ultimo elimina l'account
create or replace function privato.gruppo_vuoto() returns trigger language plpgsql security definer set search_path='' as $$
begin
  delete from privato.gruppi g where g.id=old.gruppo and not exists(select 1 from privato.membri m where m.gruppo=g.id and m.stato='dentro');
  return null;
end $$;
create or replace trigger gruppo_vuoto after delete on privato.membri for each row execute function privato.gruppo_vuoto();

-- ---------- funzioni per l'app ----------
create or replace function public.gruppi() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'nome',g.nome,'stato',m.stato,
      'da',(select nick from privato.profili where id=m.da),
      'n',(select count(*) from privato.membri x where x.gruppo=g.id and x.stato='dentro'))
    ||case when m.stato='dentro' then jsonb_build_object('codice',g.codice,'capo',privato.capo_gruppo(g.id),
      'membri',(select jsonb_agg(jsonb_build_object('id',p.id,'nick',p.nick,'stato',x.stato) order by x.stato,x.quando)
        from privato.membri x join privato.profili p on p.id=x.id where x.gruppo=g.id and x.stato<>'tolto')) else '{}' end
    order by lower(g.nome),g.id),'[]')
    from privato.membri m join privato.gruppi g on g.id=m.gruppo where m.id=u and m.stato<>'tolto');
end $$;

create or replace function public.crea_gruppo(p_nome text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); r uuid;
begin
  if char_length(trim(coalesce(p_nome,''))) not between 2 and 40 then raise exception 'NOME_GRUPPO'; end if;
  if (select count(*) from privato.membri where id=u and stato='dentro')>=50 then raise exception 'TROPPI_GRUPPI'; end if;
  insert into privato.gruppi(nome) values(trim(p_nome)) returning id into r;
  insert into privato.membri(gruppo,id,stato) values(r,u,'dentro');
  return r;
end $$;

create or replace function public.rinomina_gruppo(p_gruppo uuid,p_nome text) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  if privato.capo_gruppo(p_gruppo) is distinct from u then raise exception 'GRUPPO'; end if;
  if char_length(trim(coalesce(p_nome,''))) not between 2 and 40 then raise exception 'NOME_GRUPPO'; end if;
  update privato.gruppi set nome=trim(p_nome) where id=p_gruppo;
end $$;

-- invito a un amico già nell'app: lo può fare chiunque sia nel gruppo; chi è stato tolto lo può richiamare solo il responsabile
create or replace function public.invita_gruppo(p_gruppo uuid,p_id uuid) returns text language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); s text;
begin
  if not privato.nel_gruppo(p_gruppo,u) then raise exception 'GRUPPO'; end if;
  if not privato.sono_amici(u,p_id) then raise exception 'NON_AMICI'; end if;
  if (select count(*) from privato.membri where gruppo=p_gruppo and stato<>'tolto')>=200 then raise exception 'GRUPPO_PIENO'; end if;
  insert into privato.membri(gruppo,id,da) values(p_gruppo,p_id,u)
  on conflict(gruppo,id) do update set stato='invitato',da=u,quando=clock_timestamp()
    where membri.stato='tolto' and privato.capo_gruppo(p_gruppo)=u;
  select stato into s from privato.membri where gruppo=p_gruppo and id=p_id;
  if s='tolto' then raise exception 'TOLTO'; end if;
  return s;
end $$;

-- chi apre un link con il codice del gruppo riceve l'invito; entra solo se poi risponde di sì
create or replace function public.apri_invito_gruppo(p_codice text,p_amico text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); g record; s text; d uuid;
begin
  select id,nome into g from privato.gruppi where codice=upper(trim(p_codice));
  if g.id is null then raise exception 'INVITO_GRUPPO'; end if;
  select stato into s from privato.membri where gruppo=g.id and id=u;
  if s='tolto' then raise exception 'INVITO_GRUPPO'; end if;
  if s is null then
    if (select count(*) from privato.membri where gruppo=g.id and stato<>'tolto')>=200 then raise exception 'GRUPPO_PIENO'; end if;
    select id into d from privato.profili where codice=upper(trim(p_amico)) and privato.nel_gruppo(g.id,id);
    insert into privato.membri(gruppo,id,da) values(g.id,u,d) on conflict do nothing;
    s:='invitato';
  end if;
  return jsonb_build_object('id',g.id,'nome',g.nome,'stato',s);
end $$;

create or replace function public.rispondi_gruppo(p_gruppo uuid,p_si boolean) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  if p_si then
    update privato.membri set stato='dentro',quando=clock_timestamp() where gruppo=p_gruppo and id=u and stato='invitato';
  else
    delete from privato.membri where gruppo=p_gruppo and id=u and stato='invitato';
  end if;
  if not found then raise exception 'GRUPPO'; end if;
end $$;

-- p_id = io: esco. Altrimenti lo può fare solo il responsabile: ritira un invito o toglie una persona
create or replace function public.togli_dal_gruppo(p_gruppo uuid,p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  if p_id=u then
    delete from privato.membri where gruppo=p_gruppo and id=u and stato='dentro';
  else
    if privato.capo_gruppo(p_gruppo) is distinct from u then raise exception 'GRUPPO'; end if;
    update privato.membri set stato='tolto' where gruppo=p_gruppo and id=p_id and stato<>'tolto';
  end if;
  if not found then raise exception 'GRUPPO'; end if;
end $$;

create or replace function public.elimina_gruppo(p_gruppo uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  if privato.capo_gruppo(p_gruppo) is distinct from u then raise exception 'GRUPPO'; end if;
  delete from privato.gruppi where id=p_gruppo;
end $$;

-- chi è nello stesso playgroup può chiedere l'amicizia senza conoscere il codice
create or replace function public.chiedi_amicizia_gruppo(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); c text;
begin
  select codice into c from privato.profili where id=p_id and exists(
    select 1 from privato.membri x join privato.membri y on y.gruppo=x.gruppo where x.id=u and y.id=p_id and x.stato='dentro' and y.stato='dentro');
  if c is null then raise exception 'GRUPPO'; end if;
  return public.chiedi_amicizia(c);
end $$;

-- ---------- permessi ----------
revoke all on function privato.nel_gruppo(uuid,uuid),privato.capo_gruppo(uuid),privato.gruppo_vuoto() from public;
revoke execute on function public.gruppi(),public.crea_gruppo(text),public.rinomina_gruppo(uuid,text),public.invita_gruppo(uuid,uuid),
  public.apri_invito_gruppo(text,text),public.rispondi_gruppo(uuid,boolean),public.togli_dal_gruppo(uuid,uuid),public.elimina_gruppo(uuid),
  public.chiedi_amicizia_gruppo(uuid) from public,anon,authenticated;
grant execute on function public.gruppi(),public.crea_gruppo(text),public.rinomina_gruppo(uuid,text),public.invita_gruppo(uuid,uuid),
  public.apri_invito_gruppo(text,text),public.rispondi_gruppo(uuid,boolean),public.togli_dal_gruppo(uuid,uuid),public.elimina_gruppo(uuid),
  public.chiedi_amicizia_gruppo(uuid) to authenticated;
select 'Fatto' as risultato;
