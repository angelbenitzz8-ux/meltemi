"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowDownIcon, ArrowUpIcon, MoonIcon, SunIcon } from "@phosphor-icons/react/ssr";
import { ENLACE_RESERVA, PROPORCION, SABORES } from "@/lib/sabores";
import { claseBoton, iconoSube } from "@/lib/boton";
import { TalonFlecha } from "@/components/ui/talon-flecha";

/** Alto de la pista de scroll: 600 vh ≈ 30 vh por cada segundo de video. */
const ALTO_PISTA_VH = 600;
/** Hasta aquí se ve el hero interactivo (día / noche con el cursor). */
const FIN_HERO = 0.04;
/** Más allá de esto, el video ya volvió a los arcos: se salta al inicio sin que se note. */
const PUNTO_BUCLE = 0.997;

const CAPITULOS = [
  // Medidos sobre el video final (19.4 s): pistacho 4.5–5.5 s, mesa 8.8–10.3 s, museo 12.6–16.1 s.
  { id: "arbol", desde: 0.19, hasta: 0.32 },
  { id: "mesa", desde: 0.43, hasta: 0.57 },
  { id: "museo", desde: 0.64, hasta: 0.82 },
] as const;
type IdCapitulo = (typeof CAPITULOS)[number]["id"];

/** Riel de capítulos: hasta dónde llega cada tramo y a qué punto lleva su botón. El último vuelve al 0 (bucle). */
const TRAMOS = [
  { nombre: "Sabores", hasta: 0.15, ir: 0 },
  { nombre: "Del árbol", hasta: 0.4, ir: 0.255 },
  { nombre: "La mesa larga", hasta: 0.6, ir: 0.5 },
  { nombre: "Pasa a la mesa", hasta: 0.9, ir: 0.73 },
  { nombre: "Sabores", hasta: 1.01, ir: 0 },
];

/** Fotos fijas por tramo: se usan con movimiento reducido o mientras el video no ha cargado. */
const FOTOS = [
  { src: "/imagenes/hero-dia.webp", hasta: 0.12, alt: "" },
  { src: "/imagenes/escena-pistacho.webp", hasta: 0.37, alt: "Manos recogiendo pistachos frente al mar" },
  { src: "/imagenes/escena-mesa.webp", hasta: 0.6, alt: "Mesa larga en la terraza al atardecer" },
  { src: "/imagenes/escena-museo.webp", hasta: 0.88, alt: "La mesa larga pintada en un cuadro de marco dorado" },
  { src: "/imagenes/hero-dia.webp", hasta: 1.01, alt: "" },
];

type Marco = { x: number; y: number; w: number; h: number; ancho: number };

/** Ancho máximo de la tarjeta del sabor (max-w-[15rem]). */
const ANCHO_TARJETA = 240;

/** La tarjeta va junto a la copa, pero nunca se sale de la pantalla ni se mete bajo el riel. */
function posicionTarjeta(marco: Marco, x: number) {
  const ancho = Math.min(ANCHO_TARJETA, marco.ancho - 16);
  // El riel solo se ve en horizontal desde 768 px (landscape:md).
  const conRiel = marco.ancho >= 768 && window.innerWidth > window.innerHeight;
  const cerca = marco.x + (x < 0.55 ? x + 0.07 : x - 0.07) * marco.w;
  const deseado = x < 0.55 ? cerca : cerca - ancho;
  return Math.min(Math.max(deseado, 8), marco.ancho - ancho - (conRiel ? 300 : 8));
}

function medirCover(ancho: number, alto: number): Marco {
  if (ancho / alto > PROPORCION) {
    const h = ancho / PROPORCION;
    return { x: 0, y: (alto - h) / 2, w: ancho, h, ancho };
  }
  const w = alto * PROPORCION;
  return { x: (ancho - w) / 2, y: 0, w, h: alto, ancho };
}

const enlace =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function Escenario() {
  const reducir = useReducedMotion() ?? false;
  const pistaRef = useRef<HTMLElement>(null);
  const lienzoRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const saltando = useRef(false);
  const heroRef = useRef(true);

  const [marco, setMarco] = useState<Marco | null>(null);
  const [enHero, setEnHero] = useState(true);
  const [capitulo, setCapitulo] = useState<IdCapitulo | null>(null);
  const [foto, setFoto] = useState(0);
  const [tramo, setTramo] = useState(0);
  const [listo, setListo] = useState(false);
  const [noche, setNoche] = useState(false);
  const [activa, setActiva] = useState<number | null>(null);

  // Medida real de la foto dentro del lienzo (object-fit: cover) para ubicar cada copa.
  useEffect(() => {
    const el = lienzoRef.current;
    if (!el) return;
    const medir = () => setMarco(medirCover(el.clientWidth, el.clientHeight));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // El video se baja completo como blob después del primer pintado: así el scroll lo recorre sin esperas.
  useEffect(() => {
    if (reducir) return;
    const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conexion?.saveData) return; // Ahorro de datos: se quedan las fotos fijas por tramo.
    const v = videoRef.current;
    if (!v) return;
    let url: string | null = null;
    let cancelado = false;
    const movil = window.matchMedia("(max-width: 767px)").matches;
    const src = movil ? "/video/recorrido-480.mp4" : "/video/recorrido-720.mp4";
    const espera = window.setTimeout(() => {
      fetch(src)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((blob) => {
          if (cancelado) return;
          url = URL.createObjectURL(blob);
          v.addEventListener(
            "loadeddata",
            () => {
              // Safari pinta los cuadros al buscar solo si el video arrancó una vez.
              v.play()
                .then(() => v.pause())
                .catch(() => undefined)
                .finally(() => setListo(true));
            },
            { once: true },
          );
          v.src = url;
          v.load();
        })
        .catch(() => undefined); // Sin video: se quedan las fotos fijas por tramo.
    }, 700);
    return () => {
      cancelado = true;
      window.clearTimeout(espera);
      if (url) URL.revokeObjectURL(url);
    };
  }, [reducir]);

  // Un solo bucle de animación: lee el scroll, mueve el video y decide qué capa se ve.
  useEffect(() => {
    let raf = 0;
    let tiempo = 0;
    const tick = () => {
      const pista = pistaRef.current;
      if (pista) {
        const r = pista.getBoundingClientRect();
        const recorrido = r.height - window.innerHeight;
        const p = recorrido > 0 ? Math.min(1, Math.max(0, -r.top / recorrido)) : 0;

        const hero = p < FIN_HERO;
        if (!hero && heroRef.current) {
          // Al salir del hero vuelve el día, listo para el siguiente regreso.
          setNoche(false);
          setActiva(null);
        }
        heroRef.current = hero;
        setEnHero(hero);
        setCapitulo(CAPITULOS.find((c) => p >= c.desde && p < c.hasta)?.id ?? null);
        setFoto(Math.max(0, FOTOS.findIndex((f) => p < f.hasta)));
        setTramo(Math.max(0, TRAMOS.findIndex((t) => p < t.hasta)) % 4);

        const v = videoRef.current;
        if (v && listo && !reducir && v.duration) {
          const objetivo = p * (v.duration - 0.05);
          tiempo += (objetivo - tiempo) * 0.22;
          if (Math.abs(objetivo - tiempo) < 0.002) tiempo = objetivo;
          if (!v.seeking && Math.abs(v.currentTime - tiempo) > 1 / 60) v.currentTime = tiempo;
        }

        if (p >= PUNTO_BUCLE && recorrido > 0 && !saltando.current) {
          saltando.current = true;
          tiempo = 0;
          window.scrollTo(0, 0);
          window.setTimeout(() => {
            saltando.current = false;
          }, 400);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [listo, reducir]);

  const copaCercana = useCallback(
    (clientX: number) => {
      const el = lienzoRef.current;
      if (!el || !marco) return null;
      const u = (clientX - el.getBoundingClientRect().left - marco.x) / marco.w;
      let mejor = 0;
      SABORES.forEach((s, i) => {
        if (Math.abs(s.x - u) < Math.abs(SABORES[mejor].x - u)) mejor = i;
      });
      return mejor;
    },
    [marco],
  );

  const alMover = (e: React.PointerEvent) => {
    if (!enHero || e.pointerType === "touch") return;
    // Sobre un botón o enlace no se abre la tarjeta del sabor: taparía la acción que la persona va a tocar.
    if ((e.target as Element).closest("a, button:not([data-copa])")) {
      setActiva(null);
      return;
    }
    setNoche(true);
    setActiva(copaCercana(e.clientX));
  };
  const alSalir = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    setNoche(false);
    setActiva(null);
  };

  const volverAlInicio = () => window.scrollTo({ top: 0, behavior: reducir ? "auto" : "smooth" });

  const irATramo = (i: number) => {
    const pista = pistaRef.current;
    if (!pista) return;
    const recorrido = pista.offsetHeight - window.innerHeight;
    window.scrollTo({ top: pista.offsetTop + TRAMOS[i].ir * recorrido, behavior: reducir ? "auto" : "smooth" });
  };

  const sabor = activa !== null ? SABORES[activa] : null;
  const mostrarVideo = listo && !reducir;

  return (
    <section
      id="inicio"
      ref={pistaRef}
      aria-label="Recorrido por Meltemi"
      style={{ height: `${ALTO_PISTA_VH}svh` }}
      className="relative"
    >
      <div
        onPointerMove={alMover}
        onPointerLeave={alSalir}
        className="sticky top-0 h-svh overflow-hidden bg-background portrait:flex portrait:flex-col"
      >
        {/* Lienzo: en horizontal ocupa toda la pantalla; en vertical es una ventana 3:2 entre el titular y los botones. */}
        <div
          ref={lienzoRef}
          className="absolute inset-0 portrait:relative portrait:inset-auto portrait:order-2 portrait:aspect-[3/2] portrait:max-h-[44svh] portrait:w-full portrait:shrink-0 bajo:max-h-[30svh]"
        >
          {/* Fotos fijas por tramo (respaldo) */}
          {FOTOS.map((f, i) => (
            <Image
              key={`${f.src}-${i}`}
              src={f.src}
              alt={f.alt}
              fill
              sizes="100vw"
              aria-hidden={i !== foto || mostrarVideo}
              className="capa object-cover duration-500"
              style={{ opacity: !mostrarVideo && i === foto ? 1 : 0 }}
            />
          ))}

          {/* El recorrido: el scroll lo mueve cuadro a cuadro */}
          <video
            ref={videoRef}
            muted
            playsInline
            preload="none"
            aria-hidden="true"
            className="capa absolute inset-0 h-full w-full object-cover duration-300"
            style={{ opacity: mostrarVideo ? 1 : 0 }}
          />

          {/* Hero: la misma foto de día, de noche y con el haz sobre cada copa */}
          <div
            aria-hidden={!enHero}
            className="capa absolute inset-0 duration-500"
            style={{ opacity: enHero ? 1 : 0 }}
          >
            <Image
              src="/imagenes/hero-dia.webp"
              alt="Terraza de arcos blancos frente al mar de Mykonos con cuatro copas de gelato"
              fill
              preload
              sizes="100vw"
              className="object-cover"
            />
            <Image
              src="/imagenes/hero-noche.webp"
              alt=""
              fill
              sizes="100vw"
              className="capa object-cover duration-700"
              style={{ opacity: noche ? 1 : 0 }}
            />
            {SABORES.map((s, i) => (
              <Image
                key={s.luz}
                src={s.luz}
                alt=""
                fill
                sizes="100vw"
                className="capa object-cover duration-500"
                style={{ opacity: noche && activa === i ? 1 : 0 }}
              />
            ))}
          </div>

          {/* Velo para que el texto se lea sobre el cielo claro (solo en horizontal) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(14_20_32/0.82)_0%,rgb(14_20_32/0.55)_32%,rgb(14_20_32/0)_58%),linear-gradient(270deg,rgb(14_20_32/0.88)_0%,rgb(14_20_32/0.62)_15%,rgb(14_20_32/0)_32%),linear-gradient(180deg,rgb(14_20_32/0.6)_0%,rgb(14_20_32/0)_18%,rgb(14_20_32/0)_70%,rgb(14_20_32/0.7)_100%)] portrait:hidden"
          />

          {/* Zonas de cada copa: toque, teclado y lector de pantalla */}
          {marco && (
            <div className="absolute inset-0" inert={!enHero}>
              {SABORES.map((s, i) => (
                <button
                  key={s.nombre}
                  type="button"
                  aria-pressed={noche && activa === i}
                  aria-label={`Iluminar ${s.nombre}`}
                  data-copa
                  onClick={() => {
                    setNoche(true);
                    setActiva(i);
                  }}
                  onFocus={() => {
                    setNoche(true);
                    setActiva(i);
                  }}
                  className="absolute rounded-[5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  style={{
                    left: marco.x + (s.x - 0.08) * marco.w,
                    top: marco.y + (s.y - 0.16) * marco.h,
                    width: Math.max(44, 0.16 * marco.w),
                    height: Math.max(44, 0.34 * marco.h),
                  }}
                />
              ))}
            </div>
          )}

          {/* Tarjeta del sabor iluminado */}
          {marco && sabor && enHero && (
            <div
              className="pointer-events-none absolute z-10 w-max max-w-[15rem] rounded-[3px] border border-foreground/20 bg-card/95 px-4 py-3"
              style={{
                // Como en el reel: junto a la copa y a su altura. Las copas de la izquierda la llevan a su derecha;
                // las de la derecha, a su izquierda (así nunca toca el riel ni se sale de la pantalla).
                left: posicionTarjeta(marco, sabor.x),
                top: marco.y + (sabor.y + 0.02) * marco.h,
                transform: "translateY(-50%)",
              }}
            >
              <p className="font-heading text-xl italic leading-tight">{sabor.nombre}</p>
              <p className="mt-1 text-sm text-muted-foreground">{sabor.descripcion}</p>
            </div>
          )}
        </div>

        <p className="sr-only" aria-live="polite">
          {sabor ? `${sabor.nombre}: ${sabor.descripcion}` : ""}
        </p>

        {/* Texto del hero: en horizontal es una sola columna sobre el cielo; en vertical se reparte
            arriba (titular) y abajo (subtítulo y botones) de la foto, sin encimarse nunca. */}
        <div
          inert={!enHero}
          className="pointer-events-none absolute left-0 top-0 flex max-w-[46rem] flex-col px-margen pt-[max(18svh,6rem)] [&_a]:pointer-events-auto [&_button]:pointer-events-auto portrait:contents"
        >
          <div
            className="capa revelar duration-500 portrait:order-1 portrait:px-margen portrait:pb-6 portrait:pt-24 bajo:pb-4 bajo:pt-20"
            // Como en el reel: con una copa iluminada el titular se aparta y manda la tarjeta del sabor.
            style={{ opacity: enHero && !(noche && activa !== null) ? 1 : 0 }}
          >
            <p className="text-sm uppercase tracking-[0.18em] text-accent">Gelato · Little Venice</p>
            <h1 className="mt-4 text-cartel italic tracking-[-0.02em]">
              Gelato
              <br />
              de Mykonos.
            </h1>
          </div>

          <div
            className="capa mt-6 flex flex-col gap-5 duration-500 portrait:order-3 portrait:mt-auto portrait:px-margen portrait:pb-16 portrait:pt-6 bajo:gap-3 bajo:pb-12 bajo:pt-4"
            style={{ opacity: enHero ? 1 : 0 }}
          >
            <p
              className="capa max-w-[34ch] text-lg text-foreground/95 duration-300 bajo:text-base"
              style={{ opacity: noche && activa !== null ? 0 : 1 }}
            >
              Cuatro sabores del Egeo, servidos en la terraza frente al mar.
            </p>
            <div className="flex flex-wrap gap-4 max-sm:flex-col max-sm:items-stretch bajo:gap-3">
              <BotonReservar />
              <button
                type="button"
                onClick={() => {
                  setNoche((n) => !n);
                  setActiva(null);
                }}
                className={claseBoton("linea")}
              >
                {noche ? <SunIcon weight="light" className={iconoSube} aria-hidden="true" /> : <MoonIcon weight="light" className={iconoSube} aria-hidden="true" />}
                {noche ? "Ver de día" : "Ver de noche"}
              </button>
            </div>
            <p
              className="capa hidden text-sm text-foreground/90 duration-300 pointer-fine:block"
              style={{ opacity: noche && activa !== null ? 0 : 1 }}
            >
              Pasa el cursor sobre la terraza: se hace de noche.
            </p>
            <p className="text-sm text-foreground/90 pointer-fine:hidden bajo:hidden">Toca una copa para iluminarla.</p>
          </div>
        </div>

        {/* Pista para bajar */}
        <p
          aria-hidden="true"
          className="capa pointer-events-none absolute bottom-2 right-margen hidden items-center gap-2 text-xs text-foreground/90 duration-500 landscape:flex"
          style={{ opacity: enHero ? 1 : 0 }}
        >
          Baja: el scroll mueve el video
          <ArrowDownIcon weight="light" className="size-4" aria-hidden="true" />
        </p>

        {/* Riel de capítulos (idea de los indicadores de progreso de 21st.dev, hecho a mano con los tokens) */}
        <nav
          aria-label="Capítulos del recorrido"
          className="absolute right-margen top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end landscape:md:flex"
        >
          <div className="relative">
            <ol className="flex flex-col border-r border-foreground/25">
              {TRAMOS.slice(0, 4).map((t, i) => (
                <li key={t.nombre}>
                  <button
                    type="button"
                    onClick={() => irATramo(i)}
                    aria-current={tramo === i ? "step" : undefined}
                    className={`group flex min-h-11 items-center justify-end gap-3 pr-4 text-xs tracking-[0.14em] uppercase transition-colors duration-200 ${enlace} ${
                      tramo === i ? "text-foreground" : "text-foreground/90 hover:text-foreground"
                    }`}
                  >
                    <span className="tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span>{t.nombre}</span>
                  </button>
                </li>
              ))}
            </ol>
            <span
              aria-hidden="true"
              className="absolute -right-px top-0 h-11 w-0.5 bg-accent transition-transform duration-300 ease-cambio motion-reduce:transition-none"
              style={{ transform: `translateY(${tramo * 100}%)` }}
            />
          </div>
        </nav>

        {/* Pie fijo: el aviso se lee en todo el recorrido, también con teclado y lector de pantalla */}
        <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-margen pb-2 text-xs text-foreground/90 portrait:pb-1">
          <p className="max-w-[min(26rem,55vw)] portrait:max-w-none">
            Meltemi es un concepto de demostración. Imágenes y video creados con IA.
          </p>
        </footer>

        {/* Capítulos del recorrido */}
        <Capitulo visible={capitulo === "arbol"} numero="02">
          <h2 className="text-4xl italic tracking-[-0.01em]">Del árbol</h2>
          <p className="mt-3 max-w-[36ch] text-lg text-foreground/95">
            Pistacho, higo y nuez: los sabores crecen junto a este mar.
          </p>
        </Capitulo>

        <Capitulo visible={capitulo === "mesa"} numero="03">
          <h2 className="text-4xl italic tracking-[-0.01em]">La mesa larga</h2>
          <p className="mt-3 max-w-[36ch] text-lg text-foreground/95">
            Cuando baja el sol, la terraza se vuelve una sola mesa.
          </p>
        </Capitulo>

        <Capitulo visible={capitulo === "museo"} numero="04" ancho="max-w-none" arribaEnVertical>
          <h2 className="text-[clamp(2.75rem,1rem+7.6vw,11rem)] leading-[0.9] italic tracking-[-0.025em]">
            Pasa a la mesa.
          </h2>
        </Capitulo>
        {/* 04 · Museo: como en el reel, lo práctico arriba a la izquierda y el título gigante abajo, sobre el marco.
            En el celular vertical se invierte (título arriba, lo práctico debajo del cuadro) para no tapar el cuadro. */}
        <div
          inert={capitulo !== "museo"}
          className="capa revelar pointer-events-none absolute inset-x-0 top-0 px-margen pt-24 [&_a]:pointer-events-auto [&_button]:pointer-events-auto landscape:pt-[max(14svh,6rem)] portrait:top-auto portrait:bottom-0 portrait:pt-0 portrait:pb-12"
          style={{
            opacity: capitulo === "museo" ? 1 : 0,
            transform: capitulo === "museo" ? "translateY(0px)" : "translateY(-12px)",
            transitionProperty: "opacity, transform",
            transitionDuration: capitulo === "museo" ? "500ms" : "375ms",
            transitionDelay: capitulo === "museo" ? "250ms" : "0ms",
          }}
        >
          <div className="max-w-[26rem]">
            <p className="text-lg text-foreground/95">
              Escríbenos por WhatsApp con el día y cuántas personas son.
            </p>
            {/* En el celular bajo, «Volver» queda como botón cuadrado de ícono junto a «Reservar» (su nombre sigue en sr-only). */}
            <div className="mt-6 flex flex-wrap gap-4 max-sm:flex-col max-sm:items-stretch portrait:mt-4 bajo:flex-row! bajo:flex-nowrap bajo:gap-3 bajo:[&>a]:flex-1">
              <BotonReservar />
              <button type="button" onClick={volverAlInicio} className={`${claseBoton("linea")} bajo:w-12 bajo:shrink-0 bajo:px-0`}>
                <ArrowUpIcon weight="light" className={iconoSube} aria-hidden="true" />
                <span className="bajo:sr-only">Volver a los sabores</span>
              </button>
            </div>
            <p className="mt-6 border-t border-foreground/25 pt-3 text-sm text-muted-foreground portrait:mt-4">
              [Horario real aquí] · [Dirección real aquí]
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Capitulo({
  visible,
  numero,
  ancho = "max-w-[40rem]",
  arribaEnVertical = false,
  children,
}: {
  visible: boolean;
  numero: string;
  ancho?: string;
  /** En el celular vertical el título va arriba y lo práctico abajo del cuadro, como el hero. */
  arribaEnVertical?: boolean;
  children: React.ReactNode;
}) {
  const vertical = arribaEnVertical ? "portrait:top-0 portrait:bottom-auto portrait:pt-24 portrait:pb-0 bajo:pt-20" : "portrait:pb-8";
  return (
    <div
      inert={!visible}
      className={`capa revelar pointer-events-none absolute inset-x-0 bottom-0 px-margen pb-10 duration-500 [&_a]:pointer-events-auto [&_button]:pointer-events-auto landscape:pb-[10svh] ${vertical}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0px)" : "translateY(16px)",
        transitionProperty: "opacity, transform",
        // Entra en 500 ms tras 150 ms; sale en 375 ms sin espera (≈75 %): el capítulo anterior se va antes de que llegue el nuevo.
        transitionDuration: visible ? "500ms" : "375ms",
        transitionDelay: visible ? "150ms" : "0ms",
      }}
    >
      <div className={ancho}>
        <p className="text-sm uppercase tracking-[0.18em] text-accent">{numero}</p>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

/** La acción principal: abre WhatsApp en otra pestaña con el mensaje listo. */
function BotonReservar() {
  return (
    <a href={ENLACE_RESERVA} target="_blank" rel="noopener noreferrer" className={claseBoton("crema", "grande", { talon: true })}>
      <span className="flex-1 text-center">Reservar mesa</span>
      <TalonFlecha />
      <span className="sr-only"> (abre WhatsApp en otra pestaña)</span>
    </a>
  );
}
