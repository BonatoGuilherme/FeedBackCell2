"use client";

/**
 * Cena 3D do celular da home (React Three Fiber). Carregada sob demanda pelo
 * PhoneStory (next/dynamic, sem SSR): o three.js só baixa quando a home abre.
 *
 * O aparelho é modelado em código (CelularModelo.tsx), com a tela desenhada
 * num <canvas> (marca, modelo e nota reais). O progresso da rolagem (0 a 1)
 * define a pose; a cada quadro a pose atual "persegue" a pose alvo com
 * amortecimento.
 * O reflexo vem do RoomEnvironment do próprio three (nada baixado da internet).
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CelularModelo } from "./CelularModelo";

export type TelaInfo = { marca: string; modelo: string; nota: string };

/** Poses por fase: 0 = topo, 1 tela, 2 câmera, 3 processador, 4 bateria. */
const POSES = [
  { x: 1.05, y: -0.05, rx: 0.12, ry: -0.5, rz: 0.06, s: 1 },
  { x: 0.95, y: 0, rx: 0.02, ry: 0, rz: 0, s: 1.12 },
  { x: -0.95, y: 0, rx: 0.08, ry: Math.PI, rz: -0.05, s: 1.12 },
  { x: 0.95, y: 0, rx: 0.35, ry: Math.PI * 1.5, rz: 0.3, s: 1.18 },
  { x: -0.95, y: 0, rx: -0.12, ry: Math.PI * 2 - 0.3, rz: 0.04, s: 1.08 },
];

/** Desenha a tela: fundo com as luzes da marca, ilha, nome do aparelho e nota. */
function texturaTela({ marca, modelo, nota }: TelaInfo) {
  const c = document.createElement("canvas");
  c.width = 540;
  c.height = 1110;
  const g = c.getContext("2d")!;
  g.fillStyle = "#09090b";
  g.fillRect(0, 0, c.width, c.height);
  const luz = (x: number, y: number, r: number, cor: string) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, cor);
    grad.addColorStop(1, "transparent");
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);
  };
  luz(120, 260, 420, "rgba(255,45,138,0.85)");
  luz(460, 560, 380, "rgba(107,76,255,0.8)");
  luz(200, 980, 420, "rgba(34,216,242,0.55)");
  g.fillStyle = "#000";
  g.beginPath();
  g.roundRect(190, 34, 160, 46, 23);
  g.fill();
  g.fillStyle = "rgba(242,241,236,0.75)";
  g.font = "600 26px ui-monospace, monospace";
  g.fillText("FEEDBACKCELL / DESTAQUE", 44, 170);
  g.fillStyle = "#f2f1ec";
  g.font = "800 40px system-ui, sans-serif";
  g.fillText(marca.toUpperCase().slice(0, 18), 44, 700);
  g.font = "800 76px system-ui, sans-serif";
  const palavras = modelo.toUpperCase().split(" ");
  let linha = "";
  let y = 790;
  for (const p of palavras) {
    if (g.measureText(`${linha} ${p}`).width > 450 && linha) {
      g.fillText(linha, 44, y);
      linha = p;
      y += 78;
    } else linha = linha ? `${linha} ${p}` : p;
  }
  g.fillText(linha, 44, y);
  g.font = "700 30px ui-monospace, monospace";
  g.fillText(`NOTA ${nota}`, 44, y + 74);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Reflexo do ambiente: o RoomEnvironment do three vira o environment da cena. */
function Ambiente() {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const textura = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return textura;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  return <primitive object={env} attach="environment" />;
}

function Aparelho({ progresso, tela }: { progresso: MotionValue<number>; tela: TelaInfo }) {
  const grupo = useRef<THREE.Group>(null);
  const { size } = useThree();

  const textura = useMemo(() => texturaTela(tela), [tela]);
  useEffect(() => () => textura.dispose(), [textura]);

  useFrame((_, delta) => {
    const g = grupo.current;
    if (!g) return;
    // cada fase (1/5 da rolagem) segura a sua pose no meio e só troca perto da borda,
    // para o aparelho nunca parar embaixo do texto
    const q = Math.min(POSES.length - 1.0001, Math.max(0, progresso.get() * POSES.length - 0.5));
    const i = Math.floor(q);
    const f = Math.min(1, Math.max(0, (q - i - 0.25) / 0.5));
    const ease = f * f * (3 - 2 * f);
    const a = POSES[i];
    const b = POSES[Math.min(i + 1, POSES.length - 1)];
    const mix = (k: keyof (typeof POSES)[number]) => a[k] + (b[k] - a[k]) * ease;
    const celular = size.width < 768;
    const alvoX = celular ? 0 : mix("x");
    const alvoY = celular ? 0.62 : mix("y");
    // no meio da troca de etapa o aparelho se aproxima e volta (o "corte" da cena)
    const alvoS = (celular ? 0.58 : 1) * mix("s") * (1 + 0.16 * Math.sin(Math.PI * ease));
    const t = 1 - Math.exp(-delta * 6);
    g.position.x += (alvoX - g.position.x) * t;
    g.position.y += (alvoY - g.position.y) * t;
    g.rotation.x += (mix("rx") - g.rotation.x) * t;
    g.rotation.y += (mix("ry") - g.rotation.y) * t;
    g.rotation.z += (mix("rz") - g.rotation.z) * t;
    const s = g.scale.x + (alvoS - g.scale.x) * t;
    g.scale.setScalar(s);
  });

  return (
    <group ref={grupo} rotation={[0.12, -0.5, 0.06]} position={[1.05, 0, 0]}>
      <CelularModelo textura={textura} />
    </group>
  );
}

export default function PhoneCanvas({
  progresso,
  tela,
  rodando,
}: {
  progresso: MotionValue<number>;
  tela: TelaInfo;
  rodando: boolean;
}) {
  return (
    <Canvas
      className="story__canvas"
      dpr={[1, 1.5]}
      frameloop={rodando ? "always" : "never"}
      camera={{ position: [0, 0, 5.2], fov: 30 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Ambiente />
      <ambientLight intensity={0.25} />
      <pointLight position={[-3, 2, 3]} intensity={18} color="#ff2d8a" />
      <pointLight position={[3, -1.5, 2.5]} intensity={14} color="#22d8f2" />
      <pointLight position={[0, 3, -3]} intensity={12} color="#6b4cff" />
      {/* luz branca de recorte: desenha o chanfro e o metal da moldura */}
      <directionalLight position={[2.5, 3, 4]} intensity={1.4} />
      <directionalLight position={[-3, -1, -3]} intensity={0.8} />
      <Aparelho progresso={progresso} tela={tela} />
    </Canvas>
  );
}
