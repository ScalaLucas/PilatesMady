"use client";

import { useState } from "react";
import { Menu, User, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { Collapse } from "@/components/ui/Collapse";
import { navLinks, studio } from "@/lib/content/site";

export function Navbar({
  accountHref,
  accountLabel,
  onLandingPage = true,
}: {
  accountHref?: string;
  accountLabel?: string;
  // Los links de secciones (#como-funciona, etc.) solo existen en la
  // landing. Fuera de ahí (ej. /reservar, en medio del wizard) apuntan a
  // la landing con "/" adelante y abren en pestaña nueva, para no perder
  // el progreso de la reserva en curso.
  onLandingPage?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const externalLinkProps = onLandingPage
    ? {}
    : { target: "_blank" as const, rel: "noopener noreferrer" };

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-lg">
      <Container className="flex h-16 items-center justify-between">
        <a
          href={onLandingPage ? "#top" : "/"}
          {...externalLinkProps}
          className="font-display text-xl font-semibold text-foreground"
        >
          {studio.name}
        </a>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={onLandingPage ? link.href : `/${link.href}`}
              {...externalLinkProps}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {accountHref ? (
            <LinkButton href={accountHref} variant="ghost" size="md">
              <User size={16} />
              {accountLabel}
            </LinkButton>
          ) : null}
          <LinkButton href="/reservar" size="md">
            Reservar clase
          </LinkButton>
        </div>

        <button
          type="button"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground lg:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </Container>

      <div className={open ? "border-b border-border/60 bg-background lg:hidden" : "lg:hidden"}>
        <Collapse open={open}>
          <Container className="flex flex-col gap-1 py-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={onLandingPage ? link.href : `/${link.href}`}
                {...externalLinkProps}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              {accountHref ? (
                <LinkButton
                  href={accountHref}
                  variant="secondary"
                  onClick={() => setOpen(false)}
                  className="justify-center"
                >
                  <User size={16} />
                  {accountLabel}
                </LinkButton>
              ) : null}
              <LinkButton
                href="/reservar"
                onClick={() => setOpen(false)}
                className="justify-center"
              >
                Reservar clase
              </LinkButton>
            </div>
          </Container>
        </Collapse>
      </div>
    </header>
  );
}
