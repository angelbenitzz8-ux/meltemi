import { ArrowUpRight } from "lucide-react";

/**
 * El talón de la invitación: la flecha en su propio compartimento, a la derecha del botón.
 * Al pasar el mouse la flecha sale por la esquina de arriba y otra entra desde abajo a la izquierda.
 * Solo se mueve transform; el talón recorta lo que sale (overflow-hidden). 36 px deja la flecha oculta
 * entera fuera del recorte tanto en el talón grande (48 px) como en el chico (40 × 44 px).
 */
export function TalonFlecha({ tamano = "grande" }: { tamano?: "grande" | "chico" }) {
  const ancho = tamano === "grande" ? "w-12" : "w-10";
  const mover =
    "size-4 transition-transform duration-200 ease-salida motion-reduce:transition-none";
  return (
    <span
      aria-hidden="true"
      className={`relative ml-1.5 grid ${ancho} self-stretch place-items-center overflow-hidden border-l border-current/15`}
    >
      <ArrowUpRight
        className={`${mover} pointer-fine:motion-safe:group-hover/boton:translate-x-9 pointer-fine:motion-safe:group-hover/boton:-translate-y-9`}
      />
      <ArrowUpRight
        className={`${mover} absolute inset-0 m-auto -translate-x-9 translate-y-9 pointer-fine:motion-safe:group-hover/boton:translate-x-0 pointer-fine:motion-safe:group-hover/boton:translate-y-0`}
      />
    </span>
  );
}
