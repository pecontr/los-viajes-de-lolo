import Link from "next/link";
import { Compass, Instagram, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-sand bg-ink text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-clay">
              <Compass className="h-4.5 w-4.5" />
            </span>
            <span className="font-display text-lg font-bold">Los viajes de Lolo</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-400">
            El blog personal de Manolo —para los amigos, Lolo—: historias, fotos y
            cuadernos de bitácora de cada viaje, tal y como los viví.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold tracking-wider text-white uppercase">Explorar</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/viajes">Todos los viajes</Link></li>
            <li><Link className="hover:text-white" href="/fotos">Galería de fotos</Link></li>
            <li><Link className="hover:text-white" href="/sobre-lolo">Sobre Lolo</Link></li>
            <li><Link className="hover:text-white" href="/admin/login">Acceso autor</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold tracking-wider text-white uppercase">Seguir el viaje</h3>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">
            Sin algoritmos ni prisas: cuando publique un viaje nuevo, estará en la
            portada. Y si te apetece, escríbeme y te cuento el próximo destino.
          </p>
          <div className="mt-4 flex gap-2">
            <a href="mailto:hola@losviajesdelolo.es" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-clay">
              <Mail className="h-4 w-4" /> Escríbeme
            </a>
            <a href="/fotos" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-clay">
              <Instagram className="h-4 w-4" /> Las fotos
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} Los viajes de Lolo · Hecho con una mochila, una cámara y mucho té de menta.
      </div>
    </footer>
  );
}
