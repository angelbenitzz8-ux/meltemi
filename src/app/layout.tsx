import type { Metadata } from "next";
import { Cormorant_Garamond, Karla } from "next/font/google";
import "./globals.css";

const titular = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: "variable",
  style: ["normal", "italic"],
});

const texto = Karla({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
  weight: "variable",
});

export const metadata: Metadata = {
  title: "Meltemi · Gelato de Mykonos",
  description:
    "Heladería de concepto en Little Venice, Mykonos: cuatro sabores del Egeo en una terraza frente al mar. Pasa el cursor y se hace de noche.",
  openGraph: {
    title: "Meltemi · Gelato de Mykonos",
    description:
      "Cuatro sabores del Egeo, servidos en la terraza frente al mar. Concepto de demostración con imágenes creadas con IA.",
    locale: "es_MX",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${titular.variable} ${texto.variable} antialiased`}>
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
