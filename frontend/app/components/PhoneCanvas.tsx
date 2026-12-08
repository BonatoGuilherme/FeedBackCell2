"use client";

/**
 * Cena 3D do celular da home (React Three Fiber). Carregada sob demanda pelo
 * PhoneStory (next/dynamic, sem SSR): o three.js só baixa quando a home abre.
 *
 * O aparelho é modelado em código: corpo extrudado com cantos arredondados,
 * tela com uma textura desenhada num <canvas> (marca, modelo e nota reais) e
 * módulo de câmera atrás. O progresso da rolagem (0 a 1) define a pose; a cada
 * quadro a pose atual "persegue" a pose alvo com amortecimento.
 * O reflexo vem do RoomEnvironment do próprio three (nada baixado da internet).
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type TelaInfo = { marca: string; modelo: string; nota: string };

const W = 0.78;
const H = 1.6;
const R = 0.13;
const PROF = 0.07;

/** Poses por fase: 0 = topo, 1 tela, 2 câmera, 3 processador, 4 bateria. */
const POSES = [
  { x: 1.05, y: -0.05, rx: 0.12, ry: -0.5, rz: 0.06, s: 1 },
  { x: 0.95, y: 0, rx: 0.02, ry: 0, rz: 0, s: 1.12 },
  { x: -0.95, y: 0, rx: 0.08, ry: Math.PI, rz: -0.05, s: 1.12 },
  { x: 0.95, y: 0, rx: 0.35, ry: Math.PI * 1.5, rz: 0.3, s: 1.18 },
  { x: -0.95, y: 0, rx: -0.12, ry: Math.PI * 2 - 0.3, rz: 0.04, s: 1.08 },
];

function retanguloArredondado(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** ShapeGeometry com UV de 0 a 1 (o padrão usa as coordenadas cruas). */
function geometriaPlana(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(retanguloArredondado(w, h, r), 12);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  return g;
}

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

  const corpo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(retanguloArredondado(W, H, R), {
      depth: PROF,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 6,
      curveSegments: 16,
    });
    g.center();
    return g;
  }, []);
  const vidro = useMemo(() => geometriaPlana(W - 0.04, H - 0.04, R - 0.02), []);
  const modulo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(retanguloArredondado(0.34, 0.34, 0.09), {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 4,
    });
    g.center();
    return g;
  }, []);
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
    const alvoS = (celular ? 0.58 : 1) * mix("s");
    const t = 1 - Math.exp(-delta * 6);
    g.position.x += (alvoX - g.position.x) * t;
    g.position.y += (alvoY - g.position.y) * t;
    g.rotation.x += (mix("rx") - g.rotation.x) * t;
    g.rotation.y += (mix("ry") - g.rotation.y) * t;
    g.rotation.z += (mix("rz") - g.rotation.z) * t;
    const s = g.scale.x + (alvoS - g.scale.x) * t;
    g.scale.setScalar(s);
  });

  const meia = PROF / 2 + 0.026;
  return (
    <group ref={grupo} rotation={[0.12, -0.5, 0.06]} position={[1.05, 0, 0]}>
      <mesh geometry={corpo}>
        <meshPhysicalMaterial color="#1b1b22" metalness={0.85} roughness={0.28} clearcoat={1} clearcoatRoughness={0.15} />
      </mesh>
      {/* tela */}
      <mesh geometry={vidro} position={[0, 0, meia + 0.001]}>
        <meshBasicMaterial map={textura} toneMapped={false} />
      </mesh>
      {/* traseira de vidro fosco */}
      <mesh geometry={vidro} position={[0, 0, -meia - 0.001]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial color="#2a2533" metalness={0.3} roughness={0.35} clearcoat={1} />
      </mesh>
      {/* módulo de câmera com 3 lentes */}
      <group position={[0.17, 0.55, -meia - 0.02]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={modulo}>
          <meshPhysicalMaterial color="#3a3445" metalness={0.6} roughness={0.2} clearcoat={1} />
        </mesh>
        {[
          [-0.075, 0.075],
          [0.075, 0.075],
          [-0.075, -0.075],
        ].map(([x, y], i) => (
          <group key={i} position={[x, y, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.058, 0.058, 0.03, 32]} />
              <meshStandardMaterial color="#c9c9d1" metalness={1} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0.016, 0]}>
              <cylinderGeometry args={[0.044, 0.044, 0.005, 32]} />
              <meshPhysicalMaterial color="#05050a" metalness={0.2} roughness={0.05} clearcoat={1} />
            </mesh>
          </group>
        ))}
        <mesh position={[0.075, -0.075, 0.02]}>
          <circleGeometry args={[0.02, 24]} />
          <meshBasicMaterial color="#fff6e0" />
        </mesh>
      </group>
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
      dpr={[1, 1.75]}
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
      <Aparelho progresso={progresso} tela={tela} />
    </Canvas>
  );
}
