"use client";

/**
 * Topo cinematográfico da home (referências: microsite da Merrell e algo.tv).
 *
 * Uma seção alta com um palco preso na tela (position: sticky). Ao rolar, o
 * celular 3D gira por 5 fases: o título, depois Tela, Câmera, Processador e
 * Bateria, com os dados do aparelho mais recente do catálogo que tem ficha
 * técnica (texto genérico quando a API está fora ou ninguém tem ficha).
 *
 * O three.js só é baixado no navegador e só com WebGL disponível; até lá, e
 * com prefers-reduced-motion, aparece um celular estático em CSS no lugar.
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight, Plus } from "lucide-react";
import { useHasSession } from "@/src/lib/useSession";
import { hrefProtegido } from "@/src/lib/rotas";
import { ScrambleText } from "@/components/ui/scramble-text";
import { PalavraGigante, ladoMaisPerto, useAvanco } from "./PalavraGigante";
import { useResumoCatalogo } from "./HomeStats";
import type { TelaInfo } from "./PhoneCanvas";

const PhoneCanvas = dynamic(() => import("./PhoneCanvas"), { ssr: false });

const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

type Etapa = { rotulo: string; titulo: string; valor: string };

const GENERICO: Etapa[] = [
  { rotulo: "01 / Tela", titulo: "Tela", valor: "Tamanho, resolução e tipo de painel, direto da ficha." },
  { rotulo: "02 / Câmera", titulo: "Câmera", valor: "Sensores principal, ultrawide e frontal, lado a lado." },
  { rotulo: "03 / Processador", titulo: "Processador", valor: "Chip, memória e armazenamento de cada versão." },
  { rotulo: "04 / Bateria", titulo: "Bateria", valor: "Capacidade e carregamento, para comparar de verdade." },
];

let webglCache: boolean | undefined;
function temWebGL() {
  if (webglCache === undefined) {
    try {
      const c = document.createElement("canvas");
      webglCache = Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
    } catch {
      webglCache = false;
    }
  }
  return webglCache;
}
const semAssinatura = () => () => {};

/** Celular estático: enquanto o 3D carrega, sem WebGL ou com movimento reduzido. */
function CelularEstatico({ tela }: { tela: TelaInfo }) {
  return (
    <div className="story__static" aria-hidden>
      <div className="story__static-screen">
        <span className="story__static-island" />
        <small>FeedBackCELL / destaque</small>
        <b>{tela.marca}</b>
        <strong>{tela.modelo}</strong>
        <small>Nota {tela.nota}</small>
      </div>
    </div>
  );
}

export default function HomeHero() {
  const logado = useHasSession();
  const reduce = useReducedMotion();
  const secao = useRef<HTMLElement>(null);
  const { estado, celulares } = useResumoCatalogo();
  const [fase, setFase] = useState(0);
  // no servidor é false (celular estático); no navegador, testa o WebGL uma vez
  const webgl = useSyncExternalStore(semAssinatura, temWebGL, () => false);
  const [visivel, setVisivel] = useState(true);

  const { scrollYProgress } = useScroll({ target: secao, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setFase(Math.min(4, Math.floor(p * 5))));
  // o título some entre 0,12 e 0,22, enquanto a primeira palavra (TELA, a partir
  // de 0,2) já entra; se a rolagem parar no meio, ele vai para o lado mais perto
  const calcSaidaTitulo = useCallback((p: number) => Math.min(1, Math.max(0, (p - 0.12) / 0.1)), []);
  const saidaTitulo = useAvanco(scrollYProgress, calcSaidaTitulo, ladoMaisPerto);
  const tituloOpacidade = useTransform(saidaTitulo, [0, 1], [1, 0]);
  const tituloY = useTransform(saidaTitulo, [0, 1], [0, -80]);

  // a cor das luzes de fundo (HomeAurora) acompanha a etapa
  useEffect(() => {
    secao.current?.closest(".home-page")?.setAttribute("data-fase", String(fase));
  }, [fase]);

  // o 3D só desenha enquanto a seção está na tela
  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const destaque = celulares.find((c) => c.especificacoes) ?? celulares[0];
  const tela: TelaInfo = useMemo(
    () => ({
      marca: destaque?.marca ?? "Seu próximo",
      modelo: destaque?.modelo ?? "celular",
      nota: destaque && destaque.notaMedia !== null && destaque.avaliacoes ? decimal.format(destaque.notaMedia) : "—",
    }),
    [destaque],
  );

  const esp = destaque?.especificacoes;
  const etapas: Etapa[] = GENERICO.map((g, i) => {
    const real = esp ? [esp.tela, esp.camera, esp.hardware, esp.bateria][i] : null;
    return real ? { ...g, valor: real } : g;
  });

  const com3d = webgl && !reduce;

  return (
    <section ref={secao} className="story" aria-labelledby="home-title">
      {/* contorno das palavras gigantes: engorda a letra 2,5px e tira o miolo */}
      <svg className="sr-only" aria-hidden focusable="false">
        <filter id="contorno-letreiro">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="grosso" />
          <feComposite in="grosso" in2="SourceAlpha" operator="out" result="borda" />
          <feFlood floodColor="#f2f1ec" />
          <feComposite in2="borda" operator="in" />
        </filter>
      </svg>
      <div className="story__stage">
        <div className="story__phone">
          {com3d ? <PhoneCanvas progresso={scrollYProgress} tela={tela} rodando={visivel} /> : <CelularEstatico tela={tela} />}
        </div>

        {/* fase 0: título */}
        <motion.div className="story__intro" data-off={fase > 0 || undefined} style={{ opacity: tituloOpacidade, y: tituloY }}>
          <p className="story__meta">
            <span>[ 00 ]</span> Catálogo colaborativo de celulares
          </p>
          <h1 id="home-title" className="story__title">
            FeedBack
            <span className="s-accent">CELL</span>
          </h1>
          <p className="story__lede">
            Informe marca e modelo e o FeedBackCELL completa a ficha técnica e a foto. Depois, quem usa o aparelho conta o
            que achou e dá uma nota.
          </p>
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
          <p className="story__hint" aria-hidden>
            <ArrowDown className="size-4" /> Role para ver a ficha
          </p>
        </motion.div>

        {/* fases 1 a 4: a ficha técnica do destaque */}
        <div className="story__steps">
          <p className="story__device" data-on={fase > 0 || undefined}>
            {estado === "carregando" ? "Carregando o destaque…" : destaque ? `${destaque.marca} ${destaque.modelo}` : "Ficha técnica"}
          </p>
          <ol className="story__list">
            {etapas.map((e, i) => (
              <li
                key={e.titulo}
                className={`story__step ${i % 2 ? "story__step--right" : ""}`}
                data-on={fase === i + 1 || undefined}
              >
                <PalavraGigante
                  texto={e.titulo}
                  progresso={scrollYProgress}
                  inicio={(i + 1) / 5}
                  fim={(i + 2) / 5}
                />
                <div className="story__info">
                  <span className="story__label">{e.rotulo}</span>
                  <ScrambleText className="story__value" texto={e.valor} ativo={fase === i + 1} duracao={900} />
                </div>
              </li>
            ))}
          </ol>
          <ol className="story__dots" aria-hidden>
            {etapas.map((e, i) => (
              <li key={e.titulo} data-on={fase === i + 1 || undefined} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
