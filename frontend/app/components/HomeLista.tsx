"use client";

/**
 * Lista gigante dos últimos celulares (referência: filmografia do michaelbay.studio).
 * Nomes enormes, um por linha; passar o mouse acende a linha e mostra a foto do
 * aparelho seguindo o cursor. No toque (sem hover) a foto aparece pequena ao lado
 * do nome. Cada linha abre a página do celular.
 */

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PhoneArt } from "@/components/ui/phone-shelf";
import { textoAvaliacoes } from "@/components/ui/rating";
import type { Celular } from "@/src/lib/celulares";
import { useResumoCatalogo } from "./HomeStats";

const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const QUANTOS = 8;

function Foto({ celular }: { celular: Celular }) {
  return celular.imagens[0] ? (
    // eslint-disable-next-line @next/next/no-img-element -- imagem servida pela API
    <img src={celular.imagens[0].url} alt="" loading="lazy" />
  ) : (
    <PhoneArt celular={celular} />
  );
}

export default function HomeLista() {
  const { estado, celulares } = useResumoCatalogo();
  const lista = useRef<HTMLDivElement>(null);
  const [ativo, setAtivo] = useState<Celular | null>(null);
  const itens = celulares.slice(0, QUANTOS);

  const mover = (e: React.PointerEvent) => {
    const el = lista.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", `${e.clientX - r.left}px`);
    el.style.setProperty("--py", `${e.clientY - r.top}px`);
  };

  return (
    <section className="lista-sec" aria-labelledby="lista-title">
      <div className="page-shell">
        <div className="s-head">
          <h2 id="lista-title" className="s-head__title">
            <span className="s-head__jp" aria-hidden>
              [ 05 ] Novidades
            </span>
            Chegaram <span className="s-accent">agora</span>
          </h2>
          <div className="s-head__aside">
            <p>Os últimos aparelhos cadastrados. Cada um tem ficha técnica, fotos e a nota de quem usa.</p>
          </div>
        </div>

        <div ref={lista} className="lista" onPointerMove={mover} onPointerLeave={() => setAtivo(null)}>
          <span className="lista__preview" data-on={ativo ? true : undefined} aria-hidden>
            {ativo && <Foto celular={ativo} />}
          </span>

          {estado === "carregando" && (
            <ul className="lista__ul" aria-label="Carregando celulares">
              {Array.from({ length: 4 }, (_, i) => (
                <li key={i} className="lista__skeleton" />
              ))}
            </ul>
          )}

          {estado === "erro" && (
            <p className="lista__note">
              O catálogo está fora do ar agora.{" "}
              <Link href="/catalogo" className="text-link">
                Tentar pelo catálogo
              </Link>
            </p>
          )}

          {estado === "pronto" && itens.length === 0 && (
            <p className="lista__note">
              Nenhum celular ainda.{" "}
              <Link href="/items/new" className="text-link">
                Cadastre o primeiro
              </Link>
            </p>
          )}

          {itens.length > 0 && (
            <ul className="lista__ul">
              {itens.map((c, i) => (
                <li key={c.idcelular}>
                  <Link
                    href={`/catalogo/${c.idcelular}`}
                    className="lista__row"
                    onPointerEnter={() => setAtivo(c)}
                    onFocus={() => setAtivo(c)}
                  >
                    <span className="lista__idx">{String(i + 1).padStart(2, "0")}</span>
                    <span className="lista__thumb" aria-hidden>
                      <Foto celular={c} />
                    </span>
                    <span className="lista__name">
                      <small>{c.marca}</small>
                      {c.modelo}
                    </span>
                    <span className="lista__rate" title={c.avaliacoes ? textoAvaliacoes(c.avaliacoes) : "sem avaliações"}>
                      {c.notaMedia !== null && c.avaliacoes ? decimal.format(c.notaMedia) : "—"}
                    </span>
                    <ArrowUpRight className="lista__arrow" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link href="/catalogo" className="lista__all">
          Ver o catálogo inteiro <ArrowUpRight className="size-5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
