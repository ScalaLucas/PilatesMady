import { StructuredData } from "@/components/landing/StructuredData";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { WhyMady } from "@/components/landing/WhyMady";
import { Teachers } from "@/components/landing/Teachers";
import { Plans } from "@/components/landing/Plans";
import { Testimonials } from "@/components/landing/Testimonials";
import { Gallery } from "@/components/landing/Gallery";
import { FAQ } from "@/components/landing/FAQ";
import { LocationContact } from "@/components/landing/LocationContact";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";
import { WhatsAppFloatButton } from "@/components/landing/WhatsAppFloatButton";
import { getRoleHomePath, getValidatedSession } from "@/lib/auth-helpers";
import { getHeroWeekPreview } from "@/server/services/booking";
import { getActivePlans } from "@/server/services/membership";
import { sampleWeek } from "@/lib/content/site";

export default async function Home() {
  const [session, heroWeek, plans] = await Promise.all([
    getValidatedSession(),
    getHeroWeekPreview(),
    getActivePlans(),
  ]);
  // Sin sesión no se muestra ningún link de cuenta en la landing — la
  // prioridad es reservar, no loguearse; quien ya tiene cuenta la ve
  // igual porque termina logueado al reservar o pagar.
  const accountHref = session?.user ? getRoleHomePath(session.user.role) : undefined;
  const accountLabel = session?.user ? "Mi cuenta" : undefined;

  return (
    <>
      <StructuredData />
      <Navbar accountHref={accountHref} accountLabel={accountLabel} />
      <main className="flex-1">
        <Hero week={heroWeek.length > 0 ? heroWeek : sampleWeek} />
        <HowItWorks />
        <WhyMady />
        <Teachers />
        <Plans
          plans={plans.map((plan) => ({
            id: plan.id,
            name: plan.name,
            description: plan.description,
            classesIncluded: plan.classesIncluded,
            price: Number(plan.price),
            featured: plan.featured,
          }))}
        />
        <Testimonials />
        <Gallery />
        <FAQ />
        <LocationContact />
        <FinalCta />
      </main>
      <Footer />
      <WhatsAppFloatButton />
    </>
  );
}
