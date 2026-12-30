-- Regal-Reihe als eigenes Feld: bislang ergaben sich die Regal-"Stockwerke"
-- rein aus der Breitenberechnung im Frontend, ohne gespeicherte Zuordnung.
-- Damit ein Buch gezielt in eine bestimmte Reihe gezogen und dort abgelegt
-- werden kann, bekommt jede Zeile jetzt eine explizite Reihen-Nummer.
-- position_in_shelf bleibt bestehen, gilt ab sofort aber als Reihenfolge
-- innerhalb der jeweiligen shelf_row (statt global über das ganze Regal).

alter table public.user_books add column shelf_row integer not null default 0;

with ranked as (
  select
    id,
    row_number() over (partition by user_id order by position_in_shelf, created_at) - 1 as rnk
  from public.user_books
)
update public.user_books ub
set shelf_row = ranked.rnk / 7,
    position_in_shelf = ranked.rnk % 7
from ranked
where ub.id = ranked.id;
