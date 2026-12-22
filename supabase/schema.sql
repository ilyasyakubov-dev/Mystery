-- MYSTERY: выполните этот файл, затем seed.sql, в Supabase → SQL Editor.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (char_length(username) between 2 and 32),
  avatar text not null default '', bio text not null default '',
  role text not null default 'user' check (role in ('user','admin')),
  blocked boolean not null default false,
  xp int not null default 0,
  favorites jsonb not null default '[]',
  prefs jsonb not null default '{"notifications":true,"reducedMotion":false,"publicProfile":true}',
  notes jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create table public.cases (id text primary key, data jsonb not null);
create table public.case_solutions (case_id text primary key references public.cases(id) on delete cascade, data jsonb not null);
create table public.case_states (
  user_id uuid references public.profiles(id) on delete cascade,
  case_id text references public.cases(id) on delete cascade,
  data jsonb not null, primary key (user_id, case_id)
);
create table public.results (
  user_id uuid references public.profiles(id) on delete cascade,
  case_id text references public.cases(id) on delete cascade,
  attempts int not null default 0, best_score int not null default 0,
  solved boolean not null default false, revealed boolean not null default false,
  xp int not null default 0, updated_at timestamptz not null default now(),
  primary key (user_id, case_id)
);

create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id = auth.uid() and role = 'admin' and not blocked) $$;
create function public.is_active() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id = auth.uid() and not blocked) $$;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare v_name text := left(coalesce(nullif(trim(new.raw_user_meta_data->>'username'), ''), 'Детектив'), 32);
begin
  if char_length(v_name) < 2 then v_name := 'Детектив'; end if;
  insert into profiles (id, username, avatar) values (new.id, v_name, v_name);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.cases enable row level security;
alter table public.case_solutions enable row level security;
alter table public.case_states enable row level security;
alter table public.results enable row level security;

create policy "own profile read" on public.profiles for select using (id = auth.uid());
create policy "own profile update" on public.profiles for update using (id = auth.uid() and not blocked) with check (id = auth.uid());
create policy "cases read" on public.cases for select using (true);
create policy "cases admin" on public.cases for all using (public.is_admin()) with check (public.is_admin());
create policy "solutions admin" on public.case_solutions for all using (public.is_admin()) with check (public.is_admin());
create policy "own states" on public.case_states for all using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_active());
create policy "own results" on public.results for select using (user_id = auth.uid());

-- Пользователь не может менять себе role, blocked и xp.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (username, avatar, bio, favorites, prefs, notes) on public.profiles to authenticated;
revoke insert, update, delete on public.results from anon, authenticated;

create function public.solve_case(p_case text, p_answer jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  s jsonb; c jsonb; r results; v_culprit boolean; v_motive boolean; v_events int; v_evidence int;
  v_score int; v_solved boolean; v_xp int := 0; v_base int;
begin
  if not is_active() then raise exception 'Войдите в аккаунт'; end if;
  select data into s from case_solutions where case_id = p_case;
  select data into c from cases where id = p_case;
  if s is null then raise exception 'Дело не найдено'; end if;
  v_culprit := coalesce(p_answer->>'culprit' = s->>'culprit', false);
  v_motive := coalesce(p_answer->>'motive' = s->>'motive', false);
  select count(*) into v_events from jsonb_array_elements_text(s->'events') with ordinality e(v, i)
    where p_answer->'events'->>(i::int - 1) = v;
  select count(*) into v_evidence from jsonb_array_elements_text(s->'evidence') e(v)
    where (p_answer->'evidence') ? v;
  v_score := (case when v_culprit then 40 else 0 end) + (case when v_motive then 20 else 0 end)
    + round(v_events * 20.0 / greatest(jsonb_array_length(s->'events'), 1))
    + round(v_evidence * 20.0 / greatest(jsonb_array_length(s->'evidence'), 1));
  -- нельзя получить баллы за улики, отметив больше, чем положено
  if jsonb_array_length(coalesce(p_answer->'evidence', '[]')) > jsonb_array_length(s->'evidence') then
    raise exception 'Слишком много улик';
  end if;
  v_solved := v_culprit and v_score >= 70;

  insert into results (user_id, case_id) values (auth.uid(), p_case) on conflict do nothing;
  select * into r from results where user_id = auth.uid() and case_id = p_case for update;
  r.attempts := r.attempts + 1;
  if v_solved and not r.solved and not r.revealed then
    v_base := case c->>'difficulty' when 'Easy' then 100 when 'Medium' then 200 else 350 end;
    v_xp := round(v_base * v_score * greatest(0.4, 1 - (r.attempts - 1) * 0.2) / 100);
    r.solved := true; r.xp := v_xp;
    update profiles set xp = xp + v_xp where id = auth.uid();
  end if;
  update results set attempts = r.attempts, solved = r.solved, xp = r.xp,
    best_score = greatest(best_score, v_score), updated_at = now()
    where user_id = auth.uid() and case_id = p_case;

  return jsonb_build_object('score', v_score, 'solved', v_solved, 'xpGained', v_xp,
    'breakdown', jsonb_build_object('culprit', v_culprit, 'motive', v_motive, 'events', v_events, 'evidence', v_evidence))
    || case when v_solved or r.revealed then jsonb_build_object('solution', s) else '{}'::jsonb end;
end $$;

create function public.reveal_case(p_case text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s jsonb;
begin
  if not is_active() then raise exception 'Войдите в аккаунт'; end if;
  select data into s from case_solutions where case_id = p_case;
  if s is null then raise exception 'Дело не найдено'; end if;
  insert into results (user_id, case_id, revealed) values (auth.uid(), p_case, true)
    on conflict (user_id, case_id) do update set revealed = true, updated_at = now();
  return s;
end $$;

create function public.leaderboard() returns table(id uuid, username text, avatar text, xp int, solved int, rating int)
language sql stable security definer set search_path = public as $$
  select p.id, p.username, p.avatar, p.xp,
    count(r.case_id) filter (where r.solved)::int,
    coalesce(sum(r.best_score * 10) filter (where r.solved), 0)::int
  from profiles p left join results r on r.user_id = p.id
  where not p.blocked and coalesce((p.prefs->>'publicProfile')::boolean, true)
  group by p.id order by 6 desc, 4 desc limit 100
$$;

create function public.platform_stats() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('cases', (select count(*) from cases), 'users', (select count(*) from profiles),
    'solved', (select count(*) from results where solved), 'attempts', (select coalesce(sum(attempts), 0) from results))
$$;

create function public.admin_save_case(p_case jsonb, p_solution jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Нет прав'; end if;
  insert into cases (id, data) values (p_case->>'id', p_case) on conflict (id) do update set data = excluded.data;
  insert into case_solutions (case_id, data) values (p_case->>'id', p_solution) on conflict (case_id) do update set data = excluded.data;
end $$;

create function public.admin_users() returns table(id uuid, email text, username text, avatar text, bio text, role text, blocked boolean, xp int, favorites jsonb, prefs jsonb, notes jsonb, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Нет прав'; end if;
  return query select p.id, u.email::text, p.username, p.avatar, p.bio, p.role, p.blocked, p.xp, p.favorites, p.prefs, p.notes, p.created_at
    from profiles p join auth.users u on u.id = p.id order by p.created_at;
end $$;

create function public.admin_update_user(p_id uuid, p_role text, p_blocked boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Нет прав'; end if;
  if p_id = auth.uid() then raise exception 'Нельзя изменить самого себя'; end if;
  update profiles set role = coalesce(p_role, role), blocked = coalesce(p_blocked, blocked) where id = p_id;
end $$;

create function public.admin_delete_user(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Нет прав'; end if;
  if p_id = auth.uid() then raise exception 'Нельзя удалить самого себя'; end if;
  delete from auth.users where id = p_id;
end $$;

-- Первого администратора назначьте вручную после регистрации:
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
