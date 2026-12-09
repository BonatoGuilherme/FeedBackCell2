"use client";

/**
 * Luzes de fundo da home (rosa, violeta, ciano) com granulado de filme.
 *
 * Além do vaivém em CSS, as luzes seguem o mouse (parallax leve) e giram com a
 * rolagem da página. A cor de cada luz muda conforme a etapa do topo (o
 * HomeHero marca data-fase na .home-page; as cores ficam em home.css). Com
 * prefers-reduced-motion nada disso roda: o fundo fica parado.
 */

import { useEffect, useRef } from "react";

export default function HomeAurora() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let quadro = 0;
    let mx = 0;
    let my = 0;
    const desenhar = () => {
      quadro = 0;
      const rolagem = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
      el.style.setProperty("--mx", mx.toFixed(3));
      el.style.setProperty("--my", my.toFixed(3));
      el.style.setProperty("--rolagem", rolagem.toFixed(4));
    };
    const pedir = () => {
      if (!quadro) quadro = requestAnimationFrame(desenhar);
    };
    const mouse = (e: PointerEvent) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
      pedir();
    };
    addEventListener("pointermove", mouse, { passive: true });
    addEventListener("scroll", pedir, { passive: true });
    pedir();
    return () => {
      removeEventListener("pointermove", mouse);
      removeEventListener("scroll", pedir);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <div ref={ref} className="home-aurora" aria-hidden>
      <span />
      <span />
      <span />
    </div>
  );
}
