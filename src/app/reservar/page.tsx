import type { Metadata } from "next";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Container } from "@/components/ui/Container";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { getRoleHomePath, getValidatedSession } from "@/lib/auth-helpers";

export const metadata: Metadata = { title: "Reservar clase" };

export default async function ReservarPage() {
  const session = await getValidatedSession();
  const accountHref = session?.user ? getRoleHomePath(session.user.role) : undefined;
  const accountLabel = session?.user ? "Mi cuenta" : undefined;

  return (
    <>
      <Navbar accountHref={accountHref} accountLabel={accountLabel} onLandingPage={false} />
      <main className="flex-1 py-16">
        <Container className="flex flex-col items-center gap-3 pb-10 text-center">
          <h1 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Reservá tu clase
          </h1>
          <p className="max-w-md text-muted-foreground">
            Elegí disciplina, profesora, día y horario. Te confirmamos al instante.
          </p>
        </Container>
        <Container className="flex justify-center">
          <div className="w-full max-w-2xl">
            <BookingWizard
              isLoggedIn={!!session?.user}
              defaultName={session?.user?.name ?? undefined}
              defaultEmail={session?.user?.email ?? undefined}
            />
          </div>
        </Container>
      </main>
      <Footer onLandingPage={false} />
    </>
  );
}
