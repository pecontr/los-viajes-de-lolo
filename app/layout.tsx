import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Los viajes de Lolo — Historias y fotos de Manolo",
    template: "%s · Los viajes de Lolo",
  },
  description:
    "El blog de viajes de Manolo: historias, fotos y cuadernos de bitácora de cada destino, contados tal y como los viví.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
