import { Container } from "@/components/ui/Container";
import { InstagramIcon } from "@/components/ui/icons/InstagramIcon";
import { navLinks, studio } from "@/lib/content/site";

export function Footer({ onLandingPage = true }: { onLandingPage?: boolean }) {
  const externalLinkProps = onLandingPage
    ? {}
    : { target: "_blank" as const, rel: "noopener noreferrer" };

  return (
    <footer className="border-t border-border bg-card">
      <Container className="flex flex-col gap-8 py-12">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-lg font-semibold text-foreground">
              {studio.name}
            </p>
            <p className="text-sm text-muted-foreground">{studio.tagline}</p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={onLandingPage ? link.href : `/${link.href}`}
                {...externalLinkProps}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <a
            href={studio.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram de Mady Pilates"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted"
          >
            <InstagramIcon size={18} />
          </a>
        </div>

        <div className="flex flex-col gap-1 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {studio.name}. Todos los derechos reservados.
          </p>
          <p>{studio.address}</p>
        </div>
      </Container>
    </footer>
  );
}
