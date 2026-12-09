"use client";

/** Fechamento da página inicial: título gigante com a palavra de destaque em serifa e um rótulo vertical HUD. */

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { useHasSession } from "@/src/lib/useSession";
import { hrefProtegido } from "@/src/lib/rotas";

export default function HomeCta() {
  const logado = useHasSession();
  return (
    <section className="close-sec" aria-labelledby="home-cta-title">
      <div className="close-sec__vjp" aria-hidden>
        [ 07 ] Em desenvolvimento
      </div>
      <div className="page-shell">
        <h2 id="home-cta-title" className="close-sec__title">
          Usa um desses? Conte o que <span className="s-accent">achou</span>
        </h2>
        <div className="btns">
          <Link className="btn-sign btn-sign--primary" href="/catalogo">
            Ver o catálogo
            <ArrowRight className="size-5" strokeWidth={2.4} aria-hidden />
          </Link>
          <Link className="btn-sign" href={hrefProtegido("/items/new", logado)}>
            <Plus className="size-5" strokeWidth={2.4} aria-hidden />
            Adicionar celular
          </Link>
        </div>
      </div>
    </section>
  );
}
