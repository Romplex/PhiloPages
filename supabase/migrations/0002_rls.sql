-- Row Level Security: eigene Daten sind voll editierbar, Freunde duerfen
-- Bibliothek/Regal lesen, oeffentliche Profile sind fuer alle sichtbar.

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.shelves enable row level security;
alter table public.user_books enable row level security;
alter table public.friendships enable row level security;

-- profiles
create policy "profiles_select"
  on public.profiles for select
  using (
    is_public
    or auth.uid() = id
    or public.are_friends(auth.uid(), id)
  );

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- books: gemeinsamer Cache der Google-Books-Suche, lesbar/schreibbar fuer
-- eingeloggte Nutzer (keine privaten Daten enthalten)
create policy "books_select_authenticated"
  on public.books for select
  to authenticated
  using (true);

create policy "books_insert_authenticated"
  on public.books for insert
  to authenticated
  with check (true);

create policy "books_update_authenticated"
  on public.books for update
  to authenticated
  using (true);

-- shelves
create policy "shelves_manage_own"
  on public.shelves for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "shelves_select_friends"
  on public.shelves for select
  using (public.are_friends(auth.uid(), user_id));

-- user_books
create policy "user_books_manage_own"
  on public.user_books for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_books_select_friends_or_public"
  on public.user_books for select
  using (
    auth.uid() = user_id
    or public.are_friends(auth.uid(), user_id)
    or exists (
      select 1 from public.profiles p
      where p.id = user_books.user_id and p.is_public
    )
  );

-- friendships
create policy "friendships_select_own"
  on public.friendships for select
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "friendships_insert_own_request"
  on public.friendships for insert
  with check (auth.uid() = requester_id);

create policy "friendships_update_involved"
  on public.friendships for update
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "friendships_delete_involved"
  on public.friendships for delete
  using (auth.uid() = requester_id or auth.uid() = addressee_id);
