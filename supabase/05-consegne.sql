-- Versione 38: consegne. Il creatore dell'app può lasciare sul server un elenco di buste per un account;
-- l'app di quella persona lo riceve da sola, una volta sola. Dall'app si leggono solo le proprie consegne; si scrivono solo dal pannello di Supabase.
create table privato.consegne(
  id uuid primary key default gen_random_uuid(),
  per uuid not null references privato.profili(id) on delete cascade,
  cosa jsonb not null check(octet_length(cosa::text)<=1000000),
  creato timestamptz not null default now(),
  presa timestamptz
);
create index on privato.consegne(per) where presa is null;
alter table privato.consegne enable row level security;

create function public.consegne() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=privato.io();
begin return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'cosa',cosa) order by creato),'[]'::jsonb) from privato.consegne where per=u and presa is null); end $$;
create function public.consegna_presa(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=privato.io();
begin update privato.consegne set presa=now() where id=p_id and per=u and presa is null; end $$;
revoke execute on function public.consegne(),public.consegna_presa(uuid) from public,anon,authenticated;
grant execute on function public.consegne(),public.consegna_presa(uuid) to authenticated;
