-- Tablas del panel sin acceso directo, por escrito (ADR-0020). Nadie las lee ni las escribe: solo las
-- funciones `security definer` (`tienda.admin_*`), que corren como dueñas de las tablas y no pasan por
-- RLS. Hasta ahora eso se lograba con RLS activa y ninguna política; el asesor de seguridad de Supabase lo
-- marcaba como "RLS sin políticas". Una política que niega todo deja la misma regla explícita en la base.
-- No cambia ningún permiso: ningún rol tiene `grant` sobre estas tablas.

create policy admin_users_sin_acceso on tienda.admin_users
  for all to public using (false) with check (false);

create policy admin_sessions_sin_acceso on tienda.admin_sessions
  for all to public using (false) with check (false);

create policy admin_sign_in_throttle_sin_acceso on tienda.admin_sign_in_throttle
  for all to public using (false) with check (false);

create policy secrets_sin_acceso on tienda.secrets
  for all to public using (false) with check (false);
