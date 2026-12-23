-- Cyclonic Trade: server della prova tra amici (versione 27).
-- Le tabelle stanno nello schema "privato", che l'app non può raggiungere.
-- L'app può chiamare solo le funzioni in fondo, che controllano ogni volta chi sta chiedendo.
create schema if not exists privato;
revoke all on schema privato from public;

create table privato.profili(
  id uuid primary key references auth.users(id) on delete cascade,
  nick text not null check(char_length(nick) between 2 and 30),
  codice text not null unique,
  creato timestamptz not null default now(),
  visto timestamptz
);
create unique index on privato.profili(lower(nick));

-- inviti fatti a mano (il primo account); per tutti gli altri vale il codice personale di un amico
create table privato.inviti(codice text primary key, usi int not null default 1 check(usi>=0));

-- la collezione completa, leggibile solo dal proprietario
create table privato.dati(
  id uuid primary key references privato.profili(id) on delete cascade,
  dati text not null check(octet_length(dati)<=8000000),
  rev int not null default 1,
  n int not null default 0,
  quando timestamptz not null default now()
);
-- la parte che vedono gli amici: carte offerte e Wish List
create table privato.vetrine(
  id uuid primary key references privato.profili(id) on delete cascade,
  vetrina jsonb not null check(octet_length(vetrina::text)<=4000000),
  quando timestamptz not null default now()
);
create table privato.amicizie(
  da uuid not null references privato.profili(id) on delete cascade,
  a uuid not null references privato.profili(id) on delete cascade,
  stato text not null default 'attesa' check(stato in('attesa','amici')),
  quando timestamptz not null default now(),
  primary key(da,a), check(da<>a)
);
create unique index on privato.amicizie(least(da,a),greatest(da,a));
create index on privato.amicizie(a);

-- l_da = carte che dà chi ha proposto, l_a = carte che dà l'altro; soldi = euro che "da" aggiunge (negativo: li aggiunge "a")
create table privato.scambi(
  id uuid primary key default gen_random_uuid(),
  da uuid not null references privato.profili(id) on delete cascade,
  a uuid not null references privato.profili(id) on delete cascade,
  l_da jsonb not null, l_a jsonb not null,
  soldi numeric(10,2) not null default 0,
  msg text not null default '' check(char_length(msg)<=500),
  stato text not null default 'proposta' check(stato in('proposta','accettata','rifiutata','annullata','conclusa')),
  turno uuid not null,
  conf_da boolean not null default false, conf_a boolean not null default false,
  creato timestamptz not null default now(), agg timestamptz not null default now(),
  check(da<>a)
);
create index on privato.scambi(da);
create index on privato.scambi(a);

alter table privato.profili enable row level security;
alter table privato.inviti enable row level security;
alter table privato.dati enable row level security;
alter table privato.vetrine enable row level security;
alter table privato.amicizie enable row level security;
alter table privato.scambi enable row level security;

-- ---------- funzioni interne ----------
create function privato.nuovo_codice() returns text language sql volatile set search_path='' as $$
  -- 8 caratteri senza quelli che si confondono (0/O, 1/I/L); byte casuali crittografici presi da un uuid v4
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789',1+get_byte(b,i)%31,1),'')
  from (select decode(replace(gen_random_uuid()::text,'-',''),'hex') b) x, unnest(array[0,1,2,3,4,5,10,11]) i;
$$;
create function privato.io() returns uuid language plpgsql stable set search_path='' as $$
declare u uuid:=auth.uid();
begin
  if u is null or not exists(select 1 from privato.profili where id=u) then raise exception 'NO_PROFILO'; end if;
  return u;
end $$;
create function privato.sono_amici(x uuid,y uuid) returns boolean language sql stable set search_path='' as $$
  select exists(select 1 from privato.amicizie where stato='amici' and ((da=x and a=y) or (da=y and a=x)));
$$;
create function privato.lista_ok(l jsonb) returns boolean language sql immutable set search_path='' as $$
  select l is not null and jsonb_typeof(l)='array' and jsonb_array_length(l)<=300 and octet_length(l::text)<=200000;
$$;

-- ---------- solo per la funzione "registra" (chiave segreta del server) ----------
create function public.invito_valido(p_codice text) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from privato.inviti where codice=upper(p_codice) and usi>0)
      or exists(select 1 from privato.profili where codice=upper(p_codice));
$$;
create function public.nick_libero(p_nick text) returns boolean language sql stable security definer set search_path='' as $$
  select not exists(select 1 from privato.profili where lower(nick)=lower(trim(p_nick)));
$$;
create function public.crea_profilo(p_id uuid,p_nick text,p_codice text) returns void language plpgsql security definer set search_path='' as $$
declare amico uuid;
begin
  update privato.inviti set usi=usi-1 where codice=upper(p_codice) and usi>0;
  if not found then
    select id into amico from privato.profili where codice=upper(p_codice);
    if amico is null then raise exception 'INVITO'; end if;
  end if;
  insert into privato.profili(id,nick,codice) values(p_id,trim(p_nick),privato.nuovo_codice());
  if amico is not null then insert into privato.amicizie(da,a) values(p_id,amico); end if;
end $$;

-- ---------- funzioni per l'app ----------
create function public.stato() returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  update privato.profili set visto=now() where id=u and (visto is null or visto<now()-interval '5 minutes');
  return jsonb_build_object(
    'io',(select jsonb_build_object('id',id,'nick',nick,'codice',codice) from privato.profili where id=u),
    'dati',(select jsonb_build_object('rev',rev,'n',n,'quando',quando) from privato.dati where id=u),
    'amici',(select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'nick',p.nick,'stato',f.stato,'mia',f.da=u,
        'v',case when f.stato='amici' then v.quando end) order by lower(p.nick)),'[]')
      from privato.amicizie f join privato.profili p on p.id=case when f.da=u then f.a else f.da end
      left join privato.vetrine v on v.id=p.id where u in(f.da,f.a)),
    'scambi',(select coalesce(jsonb_agg(to_jsonb(s)||jsonb_build_object('nick',p.nick) order by s.agg desc),'[]')
      from privato.scambi s join privato.profili p on p.id=case when s.da=u then s.a else s.da end
      where u in(s.da,s.a) and (s.stato in('proposta','accettata') or s.agg>now()-interval '90 days')));
end $$;

create function public.scarica() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=privato.io();
begin return (select to_jsonb(d)-'id' from privato.dati d where id=u); end $$;

-- p_rev = versione da cui parte il dispositivo (0 = prima volta). Se nel frattempo un altro dispositivo ha salvato, non sovrascrive.
create function public.salva(p_dati text,p_rev int,p_n int) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); r int;
begin
  if p_rev=0 then
    insert into privato.dati(id,dati,n) values(u,p_dati,p_n) on conflict(id) do nothing returning rev into r;
  else
    update privato.dati set dati=p_dati,n=p_n,rev=rev+1,quando=now() where id=u and rev=p_rev returning rev into r;
  end if;
  if r is null then return jsonb_build_object('conflitto',true); end if;
  return jsonb_build_object('rev',r);
end $$;

create function public.pubblica(p_vetrina jsonb) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  insert into privato.vetrine(id,vetrina) values(u,p_vetrina)
  on conflict(id) do update set vetrina=excluded.vetrina,quando=now();
end $$;

create function public.vetrina(p_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  if not privato.sono_amici(u,p_id) then raise exception 'NON_AMICI'; end if;
  return (select vetrina from privato.vetrine where id=p_id);
end $$;

create function public.chiedi_amicizia(p_codice text) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); x record; f record;
begin
  select id,nick into x from privato.profili where codice=upper(trim(p_codice));
  if x.id is null then raise exception 'CODICE'; end if;
  if x.id=u then raise exception 'TU_STESSO'; end if;
  select * into f from privato.amicizie where (da=u and a=x.id) or (da=x.id and a=u) for update;
  if found then
    -- l'altro me l'aveva già chiesta: avendo tutti e due il codice dell'altro, siamo amici
    if f.stato='attesa' and f.da=x.id then
      update privato.amicizie set stato='amici',quando=now() where da=f.da and a=f.a;
      return jsonb_build_object('nick',x.nick,'stato','amici');
    end if;
    return jsonb_build_object('nick',x.nick,'stato',f.stato);
  end if;
  insert into privato.amicizie(da,a) values(u,x.id) on conflict do nothing;
  return jsonb_build_object('nick',x.nick,'stato','attesa');
end $$;

create function public.accetta_amico(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  update privato.amicizie set stato='amici',quando=now() where da=p_id and a=u and stato='attesa';
  if not found then raise exception 'NIENTE'; end if;
end $$;

create function public.togli_amico(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  delete from privato.amicizie where (da=p_id and a=u) or (da=u and a=p_id);
  update privato.scambi set stato='annullata',agg=now()
    where stato in('proposta','accettata') and ((da=p_id and a=u) or (da=u and a=p_id));
end $$;

create function public.cambia_codice() returns text language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); c text;
begin update privato.profili set codice=privato.nuovo_codice() where id=u returning codice into c; return c; end $$;

create function public.cambia_nick(p_nick text) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin
  update privato.profili set nick=trim(p_nick) where id=u;
exception when unique_violation then raise exception 'NICK_PRESO';
end $$;

-- p_io = carte che do io, p_tu = carte che chiedo, p_soldi = euro che aggiungo io (negativo: li chiedo)
-- p_id null: proposta nuova verso p_a. p_id presente: controproposta, solo quando tocca a me rispondere.
create function public.proponi(p_a uuid,p_io jsonb,p_tu jsonb,p_soldi numeric,p_msg text,p_id uuid default null) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); s record; r uuid; m numeric:=coalesce(p_soldi,0);
begin
  if not privato.lista_ok(p_io) or not privato.lista_ok(p_tu) or jsonb_array_length(p_io)+jsonb_array_length(p_tu)=0 then raise exception 'LISTA'; end if;
  if p_id is null then
    if not privato.sono_amici(u,p_a) then raise exception 'NON_AMICI'; end if;
    if (select count(*) from privato.scambi where da=u and stato='proposta')>=100 then raise exception 'TROPPE'; end if;
    insert into privato.scambi(da,a,l_da,l_a,soldi,msg,turno) values(u,p_a,p_io,p_tu,m,left(coalesce(p_msg,''),500),p_a) returning id into r;
    return r;
  end if;
  select * into s from privato.scambi where id=p_id and u in(da,a) for update;
  if s.id is null or s.stato<>'proposta' or s.turno<>u then raise exception 'CAMBIATO'; end if;
  if s.da=u then
    update privato.scambi set l_da=p_io,l_a=p_tu,soldi=m,msg=left(coalesce(p_msg,''),500),turno=s.a,agg=now() where id=p_id;
  else
    update privato.scambi set l_da=p_tu,l_a=p_io,soldi=-m,msg=left(coalesce(p_msg,''),500),turno=s.da,agg=now() where id=p_id;
  end if;
  return p_id;
end $$;

create function public.rispondi(p_id uuid,p_azione text) returns text language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io(); s record; n text;
begin
  select * into s from privato.scambi where id=p_id and u in(da,a) for update;
  if s.id is null then raise exception 'CAMBIATO'; end if;
  if p_azione='accetta' and s.stato='proposta' and s.turno=u then n:='accettata';
  elsif p_azione='rifiuta' and s.stato='proposta' and s.turno=u then n:='rifiutata';
  elsif p_azione='annulla' and (s.stato='accettata' or (s.stato='proposta' and s.turno<>u)) then n:='annullata';
  elsif p_azione='conferma' and s.stato='accettata' then
    update privato.scambi set conf_da=conf_da or da=u,conf_a=conf_a or a=u,agg=now() where id=p_id;
    update privato.scambi set stato='conclusa' where id=p_id and conf_da and conf_a;
    return (select stato from privato.scambi where id=p_id);
  else raise exception 'CAMBIATO';
  end if;
  update privato.scambi set stato=n,agg=now() where id=p_id;
  return n;
end $$;

create function public.elimina_account() returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin delete from auth.users where id=u; end $$;

-- ---------- permessi ----------
revoke all on all functions in schema privato from public;
revoke execute on function public.invito_valido(text),public.nick_libero(text),public.crea_profilo(uuid,text,text),
  public.stato(),public.scarica(),public.salva(text,int,int),public.pubblica(jsonb),public.vetrina(uuid),
  public.chiedi_amicizia(text),public.accetta_amico(uuid),public.togli_amico(uuid),public.cambia_codice(),public.cambia_nick(text),
  public.proponi(uuid,jsonb,jsonb,numeric,text,uuid),public.rispondi(uuid,text),public.elimina_account()
  from public,anon,authenticated;
grant execute on function public.stato(),public.scarica(),public.salva(text,int,int),public.pubblica(jsonb),public.vetrina(uuid),
  public.chiedi_amicizia(text),public.accetta_amico(uuid),public.togli_amico(uuid),public.cambia_codice(),public.cambia_nick(text),
  public.proponi(uuid,jsonb,jsonb,numeric,text,uuid),public.rispondi(uuid,text),public.elimina_account()
  to authenticated;
grant execute on function public.invito_valido(text),public.nick_libero(text),public.crea_profilo(uuid,text,text) to service_role;
