-- Поръчки от сайта по WhatsApp: клиентът качва PDF-а (без вход) в кофа "inbox", в съобщението до нас отива
-- линк към страницата на поръчката (poruchka.html — вижда се от всеки с линка); админът я взима в „Разкрой“.
-- Пуска се веднъж в Supabase → SQL Editor (същото е и в schema.sql, т. 6). Може да се пуска повторно.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('inbox', 'inbox', true, 10485760, array['application/pdf'])
  on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = array['application/pdf'];
drop policy if exists inbox_anyone_insert on storage.objects;
drop policy if exists inbox_admin_select on storage.objects;
drop policy if exists inbox_admin_delete on storage.objects;
-- кофата е „публична“: файл се чете само по точното му име (order-<номер>-<16 случайни знака>.pdf — линкът в съобщението);
-- списък с файловете виждат само админите. Всеки (и без вход) може да КАЧИ нов файл — не може да заменя или да трие.
create policy inbox_anyone_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'inbox' and name ~ '^order-[A-Za-z0-9-]{4,80}\.pdf$');
-- само админите четат и трият
create policy inbox_admin_select on storage.objects for select to authenticated using (bucket_id = 'inbox' and public.is_admin());
create policy inbox_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'inbox' and public.is_admin());
