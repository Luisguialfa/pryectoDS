-- SCRUM-19 Gestionar perfil y preferencias.
-- Correr una vez en Supabase → SQL Editor. Se puede volver a correr sin problema.

-- Idioma preferido del jugador ('es' o 'en'), para aplicarlo en cualquier dispositivo.
alter table public.perfiles
  add column if not exists idioma text not null default 'es';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'perfiles_idioma_valido') then
    alter table public.perfiles
      add constraint perfiles_idioma_valido check (idioma in ('es', 'en'));
  end if;
end $$;

-- Nivel de experiencia que se muestra en el perfil. Empieza en 1; el cálculo es de SCRUM-24.
alter table public.perfiles
  add column if not exists nivel integer not null default 1;

-- El nick no puede quedar vacío (el API también lo revisa).
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'perfiles_nick_no_vacio') then
    alter table public.perfiles
      add constraint perfiles_nick_no_vacio check (length(trim(nick)) > 0);
  end if;
end $$;

-- Permiso para que el jugador modifique su perfil. Solo nick e idioma:
-- el nivel no se puede cambiar desde la app (lo calcula el sistema, SCRUM-24).
-- Sin esto Supabase responde "permission denied for table perfiles".
grant update (nick, idioma) on public.perfiles to authenticated;

-- Cada jugador solo puede modificar su propio perfil (el API usa el token del jugador).
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'perfiles' and cmd = 'UPDATE'
  ) then
    create policy "Actualizar el perfil propio" on public.perfiles
      for update to authenticated
      using ((select auth.uid()) = id)
      with check ((select auth.uid()) = id);
  end if;
end $$;
