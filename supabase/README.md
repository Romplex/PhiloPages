# Supabase-Setup

Diese Migrationen legen das komplette Schema für PhiloPages an.

## Migrationen anwenden

**Option A – Supabase-CLI (empfohlen für laufenden Betrieb):**

```bash
npx supabase login
npx supabase link --project-ref <dein-project-ref>
npx supabase db push
```

**Option B – SQL-Editor im Supabase-Dashboard:**

Die Dateien in [`migrations/`](./migrations) in dieser Reihenfolge im SQL-Editor ausführen:

1. `0001_init.sql` – Tabellen (`profiles`, `books`, `shelves`, `user_books`, `friendships`), Hilfsfunktionen, Trigger für automatische Profilerstellung
2. `0002_rls.sql` – Row-Level-Security-Policies
3. `0003_storage.sql` – Storage-Buckets (`book-covers`, `avatars`) und deren Zugriffsregeln

## Auth-Provider

Im Supabase-Dashboard unter **Authentication → Providers**:

- **Google**: OAuth-Client in der Google Cloud Console anlegen, Client-ID/Secret eintragen
- **Apple**: Sign in with Apple im Apple Developer Portal einrichten, Service-ID/Key eintragen

Unter **Authentication → URL Configuration** die Hostinger-Domain als Site-URL und Redirect-URL hinterlegen.
