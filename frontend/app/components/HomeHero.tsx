"use client";

/**
 * Destaque da página inicial no estilo "Pit Lane" (referência: landonorris.com):
 * fundo grafite com curvas de nível, um holofote que segue o cursor revelando a
 * grade, título largo com a palavra de destaque em serifa itálica e, à direita,
 * um celular em 3D que inclina com o mouse e mostra os últimos aparelhos do
 * catálogo de verdade (com estados de carregando, vazio e erro).
 * O celular é decorativo (aria-hidden): os mesmos aparelhos aparecem, com link,
 * na seção de cartões logo abaixo.
 * Com prefers-reduced-motion não há inclinação, holofote nem letreiro rolando.
 */

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRight, Plus } from "lucide-react";
import { useHasSession } from "@/src/lib/useSession";
import { hrefProtegido } from "@/src/lib/rotas";
import { textoAvaliacoes } from "@/components/ui/rating";
import { PhoneArt } from "@/components/ui/phone-shelf";
import { useResumoCatalogo } from "./HomeStats";

const EASE = [0.16, 1, 0.3, 1] as const;
const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Curvas de nível: anéis irregulares em volta de dois "picos", gerados uma vez (determinístico). */
function anel(cx: number, cy: number, r: number, fase: number) {
  const pontos = 64;
  let d = "";
  for (let i = 0; i <= pontos; i++) {
    const t = (i / pontos) * Math.PI * 2;
    const ruido = 1 + 0.16 * Math.sin(3 * t + fase) + 0.09 * Math.sin(5 * t - fase * 1.7) + 0.05 * Math.cos(7 * t + fase);
    const x = cx + Math.cos(t) * r * ruido * 1.35;
    const y = cy + Math.sin(t) * r * ruido;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + "Z";
}

const TOPO = (
  <svg className="pit-hero__topo" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <g fill="none" stroke="var(--topo-line)" strokeWidth="1.2">
      {Array.from({ length: 11 }, (_, i) => (
        <path key={`a${i}`} d={anel(1080, 380, 40 + i * 52, i * 0.45)} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path key={`b${i}`} d={anel(180, 860, 60 + i * 60, 2 + i * 0.35)} />
      ))}
    </g>
  </svg>
);

/** Letreiro gigante rolando embaixo do herói. */
const FAIXA = ["Fichas técnicas", "Fotos reais", "Notas da comunidade", "Busca automática"];

function Marquee() {
  const linha = FAIXA.flatMap((t) => [t, "✦"]);
  return (
    <div className="pit-marquee" aria-hidden>
      <div className="pit-marquee__track">
        {[0, 1].map((k) => (
          <span key={k} className="pit-marquee__run">
            {linha.map((t, i) => (
              <span key={i} className={t === "✦" ? "pit-marquee__star" : i % 4 === 2 ? "pit-marquee__serif" : ""}>
                {t}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

function TelaCatalogo() {
  const { estado, celulares } = useResumoCatalogo();
  const itens = celulares.slice(0, 4);

  return (
    <div className="phone3d__screen">
      <div className="phone3d__island" />
      <p className="phone3d__title">
        Catálogo <em>ao vivo</em>
      </p>
      <span className="phone3d__search">Buscar marca ou modelo</span>
      {estado === "carregando" &&
        Array.from({ length: 4 }, (_, i) => <span key={i} className="phone3d__item phone3d__item--skeleton" />)}
      {estado === "erro" && <p className="phone3d__note">O catálogo está fora do ar agora. Tente de novo daqui a pouco.</p>}
      {estado === "pronto" && itens.length === 0 && <p className="phone3d__note">Nenhum celular ainda. Cadastre o primeiro!</p>}
      {itens.map((c) => (
        <span key={c.idcelular} className="phone3d__item">
          <span className="phone3d__thumb">
            {c.imagens[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- imagem servida pela API
              <img src={c.imagens[0].url} alt="" width={26} height={46} loading="lazy" />
            ) : (
              <PhoneArt celular={c} />
            )}
          </span>
          <span className="min-w-0">
            <b>{c.modelo}</b>
            <small>{c.marca}</small>
          </span>
          <em title={c.avaliacoes ? textoAvaliacoes(c.avaliacoes) : "sem avaliações"}>
            {c.notaMedia !== null && c.avaliacoes ? decimal.format(c.notaMedia) : "—"}
          </em>
        </span>
      ))}
    </div>
  );
}

/** Painel HUD de canto recortado com o total do catálogo. */
function Hud() {
  const { estado, total } = useResumoCatalogo();
  return (
    <div className="pit-hud">
      <span className="pit-hud__tag">
        <span className="pit-hud__dot" /> Ao vivo
      </span>
      <b className="pit-hud__num">{estado === "pronto" ? total : "—"}</b>
      <span className="pit-hud__lab">celulares no catálogo</span>
    </div>
  );
}

export default function HomeHero() {
  const logado = useHasSession();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // posição do cursor de -0.5 a 0.5, suavizada por mola
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 18 });
  const sy = useSpring(py, { stiffness: 120, damping: 18 });
  const rotY = useTransform(sx, [-0.5, 0.5], [-18, 18]);
  const rotX = useTransform(sy, [-0.5, 0.5], [12, -12]);
  const glareX = useTransform(sx, [-0.5, 0.5], ["0%", "100%"]);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let quadro = 0;
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        px.set(x - 0.5);
        py.set(y - 0.5);
        el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      });
    };
    const sair = () => {
      px.set(0);
      py.set(0);
    };
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", sair);
    return () => {
      cancelAnimationFrame(quadro);
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", sair);
    };
  }, [reduce, px, py]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: EASE },
  });

  return (
    <>
      <section ref={ref} className="pit-hero" aria-labelledby="home-title">
        {TOPO}
        <div className="pit-hero__spot" aria-hidden />

        <div className="pit-hero__grid">
          <div className="pit-hero__copy">
            <motion.p className="pit-hero__kicker" {...rise(0.05)}>
              <span className="pit-hero__index">01</span> Catálogo colaborativo de celulares
            </motion.p>
            <motion.h1 id="home-title" className="pit-hero__title" {...rise(0.12)}>
              FeedBack
              <span className="sr-only">CELL</span>
              <span className="pit-hero__serif" aria-hidden>
                cell
              </span>
            </motion.h1>
            <motion.p className="pit-hero__lede" {...rise(0.22)}>
              Informe marca e modelo e o FeedBackCELL completa a <em>ficha técnica</em> e a foto. Depois, quem usa o
              aparelho conta o que achou e dá uma nota.
            </motion.p>
            <motion.div className="btns" {...rise(0.32)}>
              <Link className="btn-sign btn-sign--primary" href="/catalogo">
                Ver o catálogo
                <ArrowRight className="size-5" strokeWidth={2.4} aria-hidden />
              </Link>
              <Link className="btn-sign" href={hrefProtegido("/items/new", logado)}>
                <Plus className="size-5" strokeWidth={2.4} aria-hidden />
                Adicionar celular
              </Link>
            </motion.div>
          </div>

          <motion.div
            className="pit-hero__stage"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
            aria-hidden
          >
            <motion.div className="phone3d" style={reduce ? undefined : { rotateX: rotX, rotateY: rotY }}>
              <div className="phone3d__body">
                <TelaCatalogo />
                <motion.div className="phone3d__glare" style={reduce ? undefined : { left: glareX }} />
              </div>
              <span className="phone3d__chip phone3d__chip--a">5.0 ★ nota</span>
              <span className="phone3d__chip phone3d__chip--b">ficha completa</span>
              <span className="phone3d__shadow" />
            </motion.div>
          </motion.div>
        </div>

        <motion.div className="pit-hero__hud" {...rise(0.45)}>
          <Hud />
        </motion.div>
      </section>
      <Marquee />
    </>
  );
}
