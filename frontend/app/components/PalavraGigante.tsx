"use client";

/**
 * Palavra gigante de cada etapa da home ("TELA", "CÂMERA"...), em contorno,
 * na frente do celular.
 *
 * A transição segue a rolagem: no começo do trecho da etapa (inicio → fim, de
 * 0 a 1 no progresso da seção) cada letra sobe por trás de uma máscara, uma
 * depois da outra, e no fim do trecho sai pelo alto. Rolar para trás desfaz o
 * movimento. Se a rolagem para no meio de uma entrada, a palavra termina de
 * entrar sozinha; no meio de uma saída, vai para o lado mais perto. Assim ela
 * nunca fica cortada pela metade na tela parada.
 *
 * Com prefers-reduced-motion o CSS anula o deslocamento e a etapa só aparece
 * ou some (pelo data-on). A marcação é sempre a mesma, para o HTML do servidor
 * bater com o do navegador.
 */

import { useCallback, useEffect, type CSSProperties } from "react";
import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";

type Props = {
  texto: string;
  progresso: MotionValue<number>;
  inicio: number;
  fim: number;
};

/** Janelas dentro do trecho (0 a 1): entrada nos primeiros 40%, saída nos últimos 20%. */
const ENTRADA = 0.4;
const SAIDA = 0.2;
/** Atraso total entre a primeira e a última letra, em fração do trecho. */
const ESCADA = 0.25;
/** Quanto tempo sem rolar conta como "parou", e a duração do arremate. */
const PAUSA_MS = 140;
const ARREMATE = { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const };

const limitar = (v: number) => Math.min(1, Math.max(0, v));
const terminaDeEntrar = () => 1;
export const ladoMaisPerto = (v: number) => (v < 0.5 ? 0 : 1);

/**
 * Valor de 0 a 1 que acompanha a rolagem (calc). Quando a rolagem para no meio
 * do caminho, ele é levado até o alvo (alvoParado) e fica travado ali até a
 * rolagem chegar a uma das pontas (0 ou 1).
 */
export function useAvanco(progresso: MotionValue<number>, calc: (p: number) => number, alvoParado: (v: number) => number) {
  const valor = useMotionValue(calc(progresso.get()));

  useEffect(() => {
    let trava: number | null = null;
    let espera: ReturnType<typeof setTimeout> | undefined;

    const parar = progresso.on("change", (p) => {
      const bruto = calc(p);
      if (trava === null) {
        valor.stop();
        valor.set(bruto);
      } else if (bruto === 0 || bruto === 1) {
        trava = null;
        animate(valor, bruto, ARREMATE);
      }
      clearTimeout(espera);
      espera = setTimeout(() => {
        const atual = calc(progresso.get());
        if (trava !== null || atual === 0 || atual === 1) return;
        trava = alvoParado(atual);
        animate(valor, trava, ARREMATE);
      }, PAUSA_MS);
    });

    return () => {
      parar();
      clearTimeout(espera);
    };
  }, [progresso, calc, alvoParado, valor]);

  return valor;
}

type LetraProps = {
  letra: string;
  i: number;
  total: number;
  entrada: MotionValue<number>;
  saida: MotionValue<number>;
};

function Letra({ letra, i, total, entrada, saida }: LetraProps) {
  const passo = ESCADA / total;
  const durEntra = ENTRADA - ESCADA;
  const durSai = SAIDA - ((total - 1) * passo) / 3;
  // 140% tira até o acento (Â) de dentro da máscara
  const y = useTransform([entrada, saida], ([e, s]: number[]) => {
    const dentro = limitar((e * ENTRADA - i * passo) / durEntra);
    const fora = limitar((s * SAIDA - (i * passo) / 3) / durSai);
    return `${(1 - dentro) * 140 - fora * 140}%`;
  });
  return (
    <span className="story__mask" aria-hidden>
      <motion.span className="story__char" style={{ y }}>
        {letra}
      </motion.span>
    </span>
  );
}

export function PalavraGigante({ texto, progresso, inicio, fim }: Props) {
  const letras = [...texto.toUpperCase()];
  const trecho = fim - inicio;
  // a última etapa não sai: a seção acaba com a palavra inteira na tela
  const ultima = fim >= 1;

  const calcEntrada = useCallback((p: number) => limitar((p - inicio) / trecho / ENTRADA), [inicio, trecho]);
  const calcSaida = useCallback(
    (p: number) => (ultima ? 0 : limitar(((p - inicio) / trecho - (1 - SAIDA)) / SAIDA)),
    [inicio, trecho, ultima],
  );
  const entrada = useAvanco(progresso, calcEntrada, terminaDeEntrar);
  const saida = useAvanco(progresso, calcSaida, ladoMaisPerto);

  return (
    <h2 className="story__word" aria-label={texto} style={{ "--letras": letras.length } as CSSProperties}>
      {letras.map((l, i) => (
        <Letra key={i} letra={l} i={i} total={letras.length} entrada={entrada} saida={saida} />
      ))}
    </h2>
  );
}
