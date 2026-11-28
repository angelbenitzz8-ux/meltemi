export type Sabor = {
  nombre: string;
  descripcion: string;
  /** Centro de la copa dentro de la foto (0 a 1), medido sobre hero-dia.webp ya alineada al video */
  x: number;
  y: number;
  luz: string;
};

export const SABORES: Sabor[] = [
  {
    nombre: "Pistacho de Egina",
    descripcion: "Pistacho tostado, con trozos crujientes por encima.",
    x: 0.198,
    y: 0.642,
    luz: "/imagenes/luz-1.webp",
  },
  {
    nombre: "Caramelo salado con nuez",
    descripcion: "Caramelo con un punto de sal, nueces y un hilo de caramelo.",
    x: 0.402,
    y: 0.642,
    luz: "/imagenes/luz-2.webp",
  },
  {
    nombre: "Fior di latte con menta",
    descripcion: "Leche fresca y una hoja de menta. El más sencillo de los cuatro.",
    x: 0.598,
    y: 0.643,
    luz: "/imagenes/luz-3.webp",
  },
  {
    nombre: "Higo negro y vinsanto",
    descripcion: "Higo negro con vino dulce de Santorini y medio higo fresco.",
    x: 0.807,
    y: 0.644,
    luz: "/imagenes/luz-4.webp",
  },
];

/** Proporción de las fotos del hero y del video: 16:9 exacto (2000 × 1125 y 1280 × 720). */
export const PROPORCION = 16 / 9;

export const MENSAJE_RESERVA =
  "Hola, quiero reservar una mesa en Meltemi para ___ personas el día ___.";

export const ENLACE_RESERVA = `https://wa.me/?text=${encodeURIComponent(MENSAJE_RESERVA)}`;
