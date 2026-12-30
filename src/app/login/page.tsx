import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-16">
      <div className="text-center">
        <h1 className="font-heading text-2xl font-semibold">Willkommen zurück</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Schön, dich wieder in deiner Bibliothek zu sehen.
        </p>
      </div>
      <AuthForm mode="login" />
      <p className="text-sm text-muted-foreground">
        Noch kein Konto?{" "}
        <Link href="/register" className="text-primary underline underline-offset-4">
          Jetzt registrieren
        </Link>
      </p>
    </div>
  );
}
