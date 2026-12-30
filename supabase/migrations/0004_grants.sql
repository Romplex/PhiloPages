-- Basis-Tabellenrechte fuer die PostgREST-Rollen anon/authenticated.
-- Row Level Security (siehe 0002_rls.sql) filtert die tatsaechlich
-- sichtbaren/aenderbaren Zeilen – diese GRANTs sind nur die Voraussetzung
-- dafuer, dass PostgREST die Anfrage ueberhaupt an die Tabelle durchlaesst.

grant usage on schema public to anon, authenticated;

-- profiles: oeffentliche Profile sollen auch fuer nicht eingeloggte
-- Besucher sichtbar sein (siehe profiles_select-Policy), daher anon select.
grant select on public.profiles to anon;
grant select, insert, update on public.profiles to authenticated;

-- user_books: oeffentliche Profile zeigen auch ihre Bibliothek an Besucher.
grant select on public.user_books to anon;
grant select, insert, update, delete on public.user_books to authenticated;

-- books, shelves, friendships: nur fuer eingeloggte Nutzer relevant.
grant select, insert, update on public.books to authenticated;
grant select, insert, update, delete on public.shelves to authenticated;
grant select, insert, update, delete on public.friendships to authenticated;
