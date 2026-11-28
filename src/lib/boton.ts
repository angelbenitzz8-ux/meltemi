/**
 * Un solo sistema de botones para toda la página (barra, hero y museo).
 *
 * Bloqueo de referencias (Refero):
 * - Dirección: Amrit Palace (invitación a la luz de las velas). Se queda la forma casi recta y el filete separado.
 * - Material: Raycast «Download». El botón crema tiene luz arriba y sombra abajo por dentro, como un mármol pulido;
 *   debajo, un resplandor tibio del dorado del farol (#D9A35B), no una sombra negra.
 * - Talón: la flecha vive en su propio compartimento, separado por un filete, como el talón de una invitación.
 *   Al pasar el mouse la flecha sale por la esquina y entra otra (solo transform).
 * - Rechazado: píldoras redondas, vidrio, degradados. Rompen la identidad que ya está publicada.
 *
 * Movimiento (Apple, «Designing Fluid Interfaces» + movimiento.md de Webkit Pro):
 * - Al presionar responde ya: se hunde a 0.97 en 120 ms; al soltar vuelve en 150 ms con la curva de salida.
 * - El movimiento con hover va dentro de pointer-fine (en el teléfono el hover se queda pegado).
 * - Con movimiento reducido no hay escala ni desplazamientos; quedan los cambios de color.
 */

type Variante = "crema" | "linea";
type Tamano = "grande" | "chico";

const base =
  "group/boton relative inline-flex select-none items-center justify-center gap-2.5 rounded-[2px] text-sm font-semibold tracking-[0.01em] " +
  "touch-manipulation [-webkit-tap-highlight-color:transparent] " +
  "transition-[transform,scale,background-color,border-color,color,box-shadow] duration-150 ease-salida " +
  "active:scale-[0.97] active:duration-[120ms] motion-reduce:active:scale-100 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Luz de mármol: brillo arriba, sombra abajo, y el resplandor del farol debajo. */
const marmol =
  "shadow-[inset_0_1px_0_oklch(100%_0_0/0.7),inset_0_-1px_0_oklch(19.2%_0.026_264/0.14),0_1px_2px_oklch(12%_0.03_264/0.45),0_10px_28px_-14px_oklch(75.2%_0.11_73/0.55)] " +
  "pointer-fine:hover:shadow-[inset_0_1px_0_oklch(100%_0_0/0.8),inset_0_-1px_0_oklch(19.2%_0.026_264/0.14),0_1px_2px_oklch(12%_0.03_264/0.45),0_14px_34px_-14px_oklch(75.2%_0.11_73/0.75)]";

const variantes: Record<Variante, string> = {
  crema: `bg-primary text-primary-foreground hover:bg-primary-hover ${marmol}`,
  linea:
    "border border-foreground/50 bg-foreground/[0.04] text-foreground shadow-[inset_0_1px_0_oklch(100%_0_0/0.07)] " +
    "hover:border-foreground hover:bg-foreground/[0.09]",
};

/** Con talón el botón no lleva relleno a la derecha: el talón llega hasta el borde. */
const tamanos: Record<Tamano, { solo: string; conTalon: string }> = {
  grande: { solo: "min-h-12 px-6", conTalon: "min-h-12 pl-6 pr-0" },
  chico: { solo: "min-h-11 px-4", conTalon: "min-h-11 pl-4 pr-0" },
};

/** El filete separado solo va en la acción principal grande (en la barra quedaría pegado al borde de la pantalla). */
const filete = "outline outline-1 outline-offset-4 outline-primary/55";

export function claseBoton(variante: Variante, tamano: Tamano = "grande", { talon = false } = {}) {
  const medida = talon ? tamanos[tamano].conTalon : tamanos[tamano].solo;
  return [base, variantes[variante], medida, variante === "crema" && tamano === "grande" ? filete : ""]
    .filter(Boolean)
    .join(" ");
}

/** Para el ícono «subir»: sube 2 px al pasar el mouse. */
export const iconoSube =
  "size-4 shrink-0 transition-transform duration-200 ease-salida pointer-fine:motion-safe:group-hover/boton:-translate-y-0.5";

/** Luna y sol del botón de noche: giran un poco al pasar el mouse, como si los moviera la brisa. */
export const iconoGira =
  "size-4 shrink-0 transition-transform duration-200 ease-salida pointer-fine:motion-safe:group-hover/boton:-rotate-12";
