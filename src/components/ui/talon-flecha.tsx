import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";

/**
 * El talón de la invitación: la flecha en su propio compartimento, a la derecha del botón.
 * Ícono de línea fina (Phosphor, peso light), como piden taste y ui-ux-pro-max.
 * Al pasar el mouse la flecha se asoma 2 px hacia la esquina (movimiento.md §5.3: el hover cambia poco).
 */
export function TalonFlecha({ tamano = "grande" }: { tamano?: "grande" | "chico" }) {
  const ancho = tamano === "grande" ? "w-12" : "w-10";
  return (
    <span
      aria-hidden="true"
      className={`ml-auto grid ${ancho} self-stretch place-items-center border-l border-current/15`}
    >
      <ArrowUpRightIcon
        weight="light"
        className="size-[18px] transition-transform duration-200 ease-salida pointer-fine:motion-safe:group-hover/boton:translate-x-0.5 pointer-fine:motion-safe:group-hover/boton:-translate-y-0.5"
      />
    </span>
  );
}
