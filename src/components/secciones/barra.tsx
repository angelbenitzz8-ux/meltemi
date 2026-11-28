import { ArrowUpRight } from "lucide-react";
import { claseBoton, iconoDesliza } from "@/lib/boton";
import { ENLACE_RESERVA } from "@/lib/sabores";

export function Barra() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <nav
        aria-label="Principal"
        className="pointer-events-auto mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-margen py-4"
      >
        <p className="hidden text-sm text-foreground/90 md:block">Little Venice, Mykonos</p>
        <a
          href="#inicio"
          className="col-start-1 inline-flex min-h-11 items-center justify-self-start font-heading text-2xl italic leading-none tracking-[-0.01em] focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:col-start-2 md:justify-self-center"
        >
          Meltemi
        </a>
        <div className="col-start-3 flex items-center justify-end gap-6">
          <a
            href="#inicio"
            className="hidden min-h-11 items-center text-sm text-foreground/90 underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
          >
            Sabores
          </a>
          <a
            href={ENLACE_RESERVA}
            target="_blank"
            rel="noopener noreferrer"
            className={claseBoton("crema", "chico")}
          >
            Reservar mesa
            <ArrowUpRight className={iconoDesliza} aria-hidden="true" />
            <span className="sr-only"> (abre WhatsApp en otra pestaña)</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
