/**
 * Un solo sistema de botones para toda la página (barra, hero y museo).
 *
 * - «crema»: la acción principal. Rectángulo casi recto con un filete separado 4 px (referencia Refero · Amrit Palace).
 *   Al pasar el mouse la crema se aclara; al presionar se hunde a 0.97 en 120 ms.
 * - «linea»: la acción secundaria. Borde fino que se afirma al pasar el mouse.
 * - Tamaños: «grande» 48 px (hero y museo), «chico» 44 px (barra, sin filete para no pegarse al borde).
 *
 * Reglas de Webkit Pro (movimiento.md): solo se mueve transform; el resto son cambios de color. El movimiento con
 * hover va dentro de pointer-fine (en el teléfono el hover se queda pegado). Con movimiento reducido no hay escala.
 */

type Variante = "crema" | "linea";
type Tamano = "grande" | "chico";

const base =
  "group/boton inline-flex select-none items-center justify-center gap-2.5 rounded-[2px] text-sm font-semibold tracking-[0.01em] " +
  "transition-[transform,scale,background-color,border-color,color] duration-[120ms] ease-salida active:scale-[0.97] " +
  "motion-reduce:active:scale-100 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const variantes: Record<Variante, string> = {
  crema: "bg-primary text-primary-foreground hover:bg-primary-hover",
  linea: "border border-foreground/55 text-foreground hover:border-foreground hover:bg-foreground/[0.07]",
};

const tamanos: Record<Tamano, string> = {
  grande: "min-h-12 px-6",
  chico: "min-h-11 px-4",
};

/** El filete separado solo va en la acción principal grande (en la barra quedaría pegado al borde de la pantalla). */
const filete = "outline outline-1 outline-offset-4 outline-primary/55";

export function claseBoton(variante: Variante, tamano: Tamano = "grande") {
  return [base, variantes[variante], tamanos[tamano], variante === "crema" && tamano === "grande" ? filete : ""]
    .filter(Boolean)
    .join(" ");
}

/** Para el ícono dentro del botón: se desplaza 2 px al pasar el mouse (solo con puntero fino y sin movimiento reducido). */
export const iconoDesliza =
  "size-4 shrink-0 transition-transform duration-200 ease-salida " +
  "pointer-fine:group-hover/boton:translate-x-0.5 pointer-fine:group-hover/boton:-translate-y-0.5 motion-reduce:transition-none";

/** Para el ícono «subir»: solo sube 2 px. */
export const iconoSube =
  "size-4 shrink-0 transition-transform duration-200 ease-salida pointer-fine:group-hover/boton:-translate-y-0.5 motion-reduce:transition-none";
