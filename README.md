# Meltemi · Gelato de Mykonos

Landing de concepto (demostración) para una heladería en Little Venice, Mykonos. Publicada en
https://meltemi-opal.vercel.app

## Qué hace

- **Día y noche al pasar el cursor.** La foto del hero se cambia por la misma escena regenerada de noche, y un haz de
  luz alumbra la copa más cercana con su tarjeta de sabor (6 fotos alineadas al píxel, no un filtro). En pantallas
  táctiles se toca la copa; el botón «Ver de noche» sirve para teclado y toque.
- **El scroll mueve un video.** Una pista sticky de 600svh recorre un video de 19.4 s sin cortes: arcos → pistacho →
  mesa larga al atardecer → cuadro en un museo → de vuelta a los arcos. Tres capítulos acompañan el recorrido y un riel
  a la derecha permite saltar entre ellos.
- **Bucle infinito.** El último cuadro es el mismo que el primero: al llegar al final la página vuelve al inicio sin
  que se note.
- Con `prefers-reduced-motion`, ahorro de datos o si el video no carga, se muestran fotos fijas por tramo.

## Stack

Next.js 16 · Tailwind CSS 4 · shadcn · motion · lucide-react. Fuentes Cormorant Garamond y Karla con `next/font`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Archivos clave

- `src/components/secciones/escenario.tsx`: hero, noche, scroll → video, capítulos, riel y bucle.
- `src/components/secciones/barra.tsx`: barra superior.
- `src/lib/sabores.ts`: sabores, posición de cada copa y enlace de reserva.
- `src/lib/boton.ts`: sistema de botones (principal con filete y secundario de línea).
- `public/video/recorrido-720.mp4` y `recorrido-480.mp4`: el recorrido, codificado con un cuadro clave cada 6 para
  poder moverlo con el scroll.

## Pendientes

- Número de WhatsApp real (hoy «Reservar mesa» abre WhatsApp con el mensaje y sin destinatario).
- Horario y dirección reales (huecos visibles en el capítulo del museo).

Imágenes y video creados con IA (Higgsfield: GPT Image 2.6 y Seedance 2.5).
