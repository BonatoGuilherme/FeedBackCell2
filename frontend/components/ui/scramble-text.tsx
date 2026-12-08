"use client";

/**
 * Texto que "embaralha" até formar a frase (referência: o microsite da Merrell).
 * Cada letra passa por caracteres aleatórios e trava da esquerda para a direita.
 * O leitor de tela recebe só o texto final; com prefers-reduced-motion o texto
 * aparece direto, sem embaralhar.
 */

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const GLIFOS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";

type Props = {
  texto: string;
  /** Só embaralha quando ativo; inativo mostra o texto final. */
  ativo?: boolean;
  /** Duração total em ms. */
  duracao?: number;
  className?: string;
};

export function ScrambleText({ texto, ativo = true, duracao = 700, className }: Props) {
  const reduce = useReducedMotion();
  const [visivel, setVisivel] = useState(texto);

  useEffect(() => {
    if (!ativo || reduce) return;
    let quadro = 0;
    const inicio = performance.now();
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      const travadas = Math.floor(t * texto.length);
      let saida = texto.slice(0, travadas);
      for (let i = travadas; i < texto.length; i++) {
        saida += texto[i] === " " ? " " : GLIFOS[Math.floor(Math.random() * GLIFOS.length)];
      }
      setVisivel(saida);
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [texto, ativo, duracao, reduce]);

  return (
    <span className={className}>
      <span className="sr-only">{texto}</span>
      {/* inativo ou com movimento reduzido: o texto final, sem embaralhar */}
      <span aria-hidden>{ativo && !reduce ? visivel : texto}</span>
    </span>
  );
}
