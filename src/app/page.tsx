import Link from "next/link";
import { BookOpen, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 px-4 py-20 text-center">
      <div className="flex flex-col items-center gap-4">
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          Deine gemütliche Leseecke im Netz
        </span>
        <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Entdecke Bücher. Bau dein Regal. Teile deine Leselust.
        </h1>
        <p className="max-w-xl text-muted-foreground text-balance">
          PhiloPages ist dein digitales Bücherregal: Bücher finden, Fortschritt
          festhalten, bewerten – und sehen, was deine Freunde gerade lesen.
        </p>
      </div>

      <div className="flex gap-3">
        <Button asChild size="lg">
          <Link href="/register">Kostenlos starten</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/login">Anmelden</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <FeatureCard
          icon={<BookOpen className="size-5" />}
          title="Bücher entdecken"
          description="Suche in einer riesigen Buchdatenbank – Cover, Autor und Seitenzahl automatisch übernommen."
        />
        <FeatureCard
          icon={<Sparkles className="size-5" />}
          title="Dein Bücherregal"
          description="Ein warmes, holziges 3D-Regal für deine Bibliothek – zum Anfassen, Umsortieren und Stöbern."
        />
        <FeatureCard
          icon={<Users className="size-5" />}
          title="Mit Freunden teilen"
          description="Sieh, was deine Freunde lesen, gelesen haben oder als Nächstes vorhaben."
        />
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-border/60 bg-card p-6 text-left sm:items-start">
      <div className="flex size-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        {icon}
      </div>
      <h3 className="font-heading font-medium">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
