# PhiloPages

PhiloPages ist eine gemütliche, moderne Social-Reading-Plattform (Name in Anlehnung an den Heidelberger Philosophenweg). Bücher entdecken, in einer persönlichen Bibliothek organisieren, Lesefortschritt und Bewertungen festhalten, ein eigenes digitales Bücherregal gestalten – und sehen, was Freunde gerade lesen.

## Inhalt

- [Funktionen](#funktionen)
- [Technologie-Stack](#technologie-stack)
- [Architektur](#architektur)
- [Entwicklungsphasen](#entwicklungsphasen)
- [Lokale Entwicklung](#lokale-entwicklung)
- [Deployment](#deployment)

## Funktionen

1. **Registrierung & Login** – E-Mail/Passwort, Google-Login, Apple-Login
2. **Bücher entdecken** – Volltextsuche über die Google Books API; Titel, Autor, Seitenzahl und Cover werden automatisch übernommen
3. **Persönliche Bibliothek** – drei Status: *will lesen*, *lese gerade*, *gelesen*
4. **Lesefortschritt** – Seitenzahl/Prozent für Bücher im Status "lese gerade"
5. **Bewertungen** – Sterne-Bewertung plus optionale Kurzrezension
6. **Eigene Buchcover** – Upload, falls kein (passendes) Cover über die Buch-API gefunden wird
7. **Digitales 3D-Bücherregal** – warmes Holzregal mit Buchrücken; Bücher lassen sich interaktiv herausnehmen (Cover-Ansicht per Animation) und per Drag & Drop (auch Touch) umsortieren; Filter nach Jahr/Kategorie
8. **Mehrere Regale** – eigene Regale anlegen und wechseln (Ausbaustufe)
9. **Freunde** – finden, Freundschaftsanfragen senden/annehmen
10. **Freundesaktivität** – sehen, was Freunde lesen, gelesen haben oder lesen wollen
11. **Responsive Design** – durchgehend mobile-optimiert, bewusst aufgeräumt statt überladen

Langfristig ist eine native iOS/Android-App (React Native/Expo) auf Basis derselben Supabase-Instanz angedacht – die Architektur ist bereits entsprechend vorbereitet.

## Technologie-Stack

| Baustein | Wahl | Warum |
|---|---|---|
| Frontend-Framework | [Next.js](https://nextjs.org) (App Router, TypeScript), gebaut im **Static-Export-Modus** (`output: "export"`) | Next.js liefert eine moderne React-Basis, erzeugt im Static-Export-Modus aber reine HTML/CSS/JS-Dateien ohne eigenen Server – läuft dadurch auf klassischem Shared Hosting (Hostinger) statt auf einer Serverless-/Edge-Plattform |
| Styling/UI | Tailwind CSS + [shadcn/ui](https://ui.shadcn.com) (Radix-Basis) | Schnell anpassbare, barrierefreie Komponenten ohne überladenen Standard-Look; eigenes warmes Farbschema in `globals.css` |
| Backend | [Supabase](https://supabase.com) (Postgres, Auth, Storage, Row Level Security) | Übernimmt die komplette Backend-Logik (Datenbank, Login, Dateispeicher) ohne eigenen Server – der Supabase-JS-Client läuft direkt im Browser. Funktioniert später 1:1 auch in einer React-Native-App |
| Datenabruf | [TanStack Query](https://tanstack.com/query) | Caching/State-Management für Daten aus Supabase und der Google Books API im Client |
| Buch-Metadaten | [Google Books API](https://developers.google.com/books), clientseitig aufgerufen | Liefert Titel, Autor, Seitenzahl, Cover zu einer Suche; der API-Key ist per HTTP-Referrer auf die eigene Domain beschränkt, daher unbedenklich im Browser sichtbar |
| Drag & Drop | [@dnd-kit](https://dndkit.com) | Umsortieren von Büchern im Regal, inkl. Touch-Unterstützung fürs Handy |
| Animation | [Motion](https://motion.dev) (ehem. Framer Motion) | Animation fürs "Buch aus dem Regal ziehen" |
| Hosting (Web) | Eigener **Hostinger Business**-Account (Shared Hosting) | Bereits vorhandener Hosting-Vertrag; da die App als Static Export läuft, wird kein Node-Server benötigt |
| Deployment | **GitHub Actions** → Build (`npm run build`) → SFTP-Upload | Bei jedem Push auf `main` wird automatisch gebaut und auf Hostinger hochgeladen – kein manueller Schritt nötig |
| Backend-Hosting | Supabase Cloud | Unabhängig vom Web-Hosting, läuft als eigener verwalteter Dienst |

## Architektur

```
Next.js Static Export (reine HTML/CSS/JS-Dateien)
        │  GitHub Actions baut & lädt per SFTP hoch
        ▼
Hostinger Business Hosting (liefert die Dateien aus)
        │  im Browser: Supabase-JS-Client
        ▼
Supabase (Postgres-DB mit RLS, Auth, Storage)
        │  im Browser: direkter Fetch-Aufruf
        ▼
Google Books API (Suchergebnisse werden in die `books`-Tabelle gecacht)
```

Die gesamte Geschäftslogik liegt in Supabase (Datenbank + Row-Level-Security-Policies), nicht in Next.js-Servercode. Dadurch funktioniert PhiloPages komplett ohne eigenen Node-Server, und eine spätere native App kann dieselbe Supabase-Instanz wiederverwenden.

### Datenmodell (Supabase/Postgres)

- `profiles` – Profildaten, Regal-Stil, Sichtbarkeit (öffentlich/privat)
- `books` – Cache der Google-Books-Suchergebnisse (Titel, Autor, Cover, Seitenzahl, ISBN)
- `user_books` – persönliche Bibliothekseinträge: Status, Bewertung, Rezension, Fortschritt, Position im Regal
- `shelves` – benannte Regale pro Nutzer
- `friendships` – Freundschaftsanfragen/-beziehungen mit Status

Migrationen liegen unter [`supabase/migrations`](./supabase/migrations).

## Entwicklungsphasen

- **Phase 0 – Setup**: Projektgrundgerüst, Supabase-Schema, Auth, Deployment-Pipeline (dieser Stand)
- **Phase 1 – MVP**: Bücher entdecken, persönliche Bibliothek, Lesefortschritt, Bewertungen, Cover-Upload
- **Phase 2 – Bücherregal**: interaktives 3D-Holzregal mit Drag & Drop und "Buch herausnehmen"-Animation
- **Phase 3 – Social**: Freunde finden, Freundschaften, Aktivitäts-Einblick
- **Phase 4 – Politur**: mehrere Regale, Filter, Mobile-Feinschliff, Onboarding

## Lokale Entwicklung

```bash
npm install
cp .env.example .env.local   # Supabase- und Google-Books-Keys eintragen
npm run dev
```

Die App läuft dann unter `http://localhost:3000`.

```bash
npm run build   # erzeugt den Static Export im Ordner ./out
npm run lint
```

## Deployment

Bei jedem Push auf `main` baut [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) das Projekt und lädt den Inhalt von `./out` per SFTP auf den Hostinger-Business-Account hoch. Dafür müssen folgende Repository-Secrets in GitHub hinterlegt sein:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_GOOGLE_BOOKS_API_KEY`
- `HOSTINGER_SFTP_HOST`, `HOSTINGER_SFTP_PORT`, `HOSTINGER_SFTP_USERNAME`, `HOSTINGER_SFTP_PASSWORD`, `HOSTINGER_REMOTE_PATH`
