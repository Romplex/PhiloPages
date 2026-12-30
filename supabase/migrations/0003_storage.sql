-- Storage-Buckets fuer eigene Buchcover-Uploads und Avatare.
-- Konvention: Dateipfad beginnt mit der user_id, z.B. "<user_id>/cover.jpg",
-- damit die Policies pro Nutzer greifen.

insert into storage.buckets (id, name, public)
values ('book-covers', 'book-covers', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "book_covers_public_read"
  on storage.objects for select
  using (bucket_id = 'book-covers');

create policy "book_covers_owner_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'book-covers' and (storage.foldername(name)) [1] = auth.uid()::text);

create policy "book_covers_owner_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'book-covers' and (storage.foldername(name)) [1] = auth.uid()::text);

create policy "book_covers_owner_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'book-covers' and (storage.foldername(name)) [1] = auth.uid()::text);

create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "avatars_owner_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name)) [1] = auth.uid()::text);

create policy "avatars_owner_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name)) [1] = auth.uid()::text);
