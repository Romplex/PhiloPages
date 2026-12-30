import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function RegisterPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-16">
      <div className="text-center">
        <h1 className="font-heading text-2xl font-semibold">Dein Bücherregal wartet</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Leg kostenlos los und fang an, deine Bücher zu sammeln.
        </p>
      </div>
      <AuthForm mode="register" />
      <p className="text-sm text-muted-foreground">
        Schon registriert?{" "}
        <Link href="/login" className="text-primary underline underline-offset-4">
          Jetzt anmelden
        </Link>
      </p>
    </div>
  );
}
