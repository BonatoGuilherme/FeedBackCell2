"use client";

/**
 * O celular 3D da home, modelado em código com materiais físicos do three.js
 * (nada de textura baixada, então nada de manchas). Acabamento "titânio
 * grafite": moldura de metal escuro chanfrada, traseira de vidro fosco com
 * verniz, platô de câmera com três lentes de vidro (reflexo iridescente),
 * flash, botões laterais, faixas de antena e porta embaixo.
 *
 * Medidas em unidades da cena (1,6 de altura); a frente olha para +z.
 */

import { useEffect, useMemo } from "react";
import * as THREE from "three";

export const W = 0.76;
export const H = 1.6;
const R = 0.12;
const D = 0.085;
const CHANFRO = 0.014;

export function retanguloArredondado(w: number, h: number, r: number) {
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

/** Placa plana com cantos arredondados e UV de 0 a 1 (o padrão usa as coordenadas cruas). */
export function geometriaPlana(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(retanguloArredondado(w, h, r), 16);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  return g;
}

/** Bloco com cantos arredondados e borda chanfrada, medindo exatamente w x h x prof. */
function bloco(w: number, h: number, r: number, prof: number, chanfro: number, segmentos = 6) {
  const g = new THREE.ExtrudeGeometry(retanguloArredondado(w - 2 * chanfro, h - 2 * chanfro, Math.max(0.001, r - chanfro)), {
    depth: prof - 2 * chanfro,
    bevelEnabled: true,
    bevelThickness: chanfro,
    bevelSize: chanfro,
    bevelSegments: segmentos,
    curveSegments: 32,
  });
  g.center();
  return g;
}

function usePecasCruas() {
  return useMemo(() => {
    const geo = {
      corpo: bloco(W, H, R, D, CHANFRO, 10),
      faceFrente: geometriaPlana(W - 0.012, H - 0.012, R - 0.006),
      tela: geometriaPlana(W - 0.05, H - 0.05, R - 0.03),
      plato: bloco(0.34, 0.34, 0.085, 0.022, 0.007),
      power: bloco(0.014, 0.2, 0.006, 0.03, 0.004),
      volume: bloco(0.014, 0.12, 0.006, 0.03, 0.004),
      acao: bloco(0.014, 0.06, 0.006, 0.03, 0.004),
      anel: new THREE.CylinderGeometry(0.064, 0.064, 0.018, 64),
      cano: new THREE.CylinderGeometry(0.052, 0.052, 0.02, 48),
      lente: new THREE.CylinderGeometry(0.04, 0.04, 0.004, 48),
      flash: new THREE.CircleGeometry(0.022, 32),
      antena: new THREE.BoxGeometry(W + 0.003, 0.008, D * 0.6),
      porta: new THREE.BoxGeometry(0.1, 0.004, 0.028),
    };
    const mat = {
      titanio: new THREE.MeshPhysicalMaterial({ color: "#3e3e46", metalness: 1, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.3 }),
      titanioPolido: new THREE.MeshPhysicalMaterial({ color: "#5c5c66", metalness: 1, roughness: 0.14 }),
      // escuro, sem verniz e com brilho concentrado: rugoso demais, o reflexo da luz
      // se espalhava pela traseira toda e o preto virava cinza
      vidroFosco: new THREE.MeshPhysicalMaterial({ color: "#0b0b0e", roughness: 0.26, envMapIntensity: 0.5 }),
      vidroFrente: new THREE.MeshPhysicalMaterial({ color: "#030304", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }),
      reflexo: new THREE.MeshPhysicalMaterial({ color: "#000000", roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.16 }),
      vidroPlato: new THREE.MeshPhysicalMaterial({ color: "#1d1d23", metalness: 0.2, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 }),
      cano: new THREE.MeshStandardMaterial({ color: "#09090b", roughness: 0.5 }),
      lente: new THREE.MeshPhysicalMaterial({
        color: "#05060c",
        roughness: 0.02,
        metalness: 0.1,
        clearcoat: 1,
        iridescence: 1,
        iridescenceIOR: 1.6,
        iridescenceThicknessRange: [200, 600],
      }),
      flash: new THREE.MeshStandardMaterial({ color: "#d8d0c0", emissive: "#fff4dc", emissiveIntensity: 0.5, roughness: 0.3 }),
      escuro: new THREE.MeshStandardMaterial({ color: "#1c1c21", roughness: 0.6 }),
    };
    return { geo, mat };
  }, []);
}

function useLimpeza(pecas: ReturnType<typeof usePecasCruas>) {
  useEffect(
    () => () => {
      Object.values(pecas.geo).forEach((g) => g.dispose());
      Object.values(pecas.mat).forEach((m) => m.dispose());
    },
    [pecas],
  );
}

function usePecasLimpas() {
  const pecas = usePecasCruas();
  useLimpeza(pecas);
  return pecas;
}

/** As três lentes ficam no platô, apontando para trás (-z). */
const LENTES: [number, number][] = [
  [0.075, 0.075],
  [-0.075, 0.075],
  [0.075, -0.075],
];

export function CelularModelo({ textura }: { textura: THREE.Texture }) {
  const { geo, mat } = usePecasLimpas();
  const frente = D / 2;
  const tras = -D / 2;
  // vista por trás, o platô fica no canto de cima à esquerda (x positivo)
  const plato: [number, number, number] = [W / 2 - 0.05 - 0.17, H / 2 - 0.05 - 0.17, tras - 0.011];

  return (
    <group>
      <mesh geometry={geo.corpo} material={mat.titanio} />

      {/* frente: vidro preto, tela e um véu de reflexo por cima */}
      <mesh geometry={geo.faceFrente} material={mat.vidroFrente} position={[0, 0, frente + 0.0005]} />
      <mesh geometry={geo.tela} position={[0, 0, frente + 0.001]}>
        <meshBasicMaterial map={textura} toneMapped={false} />
      </mesh>
      <mesh geometry={geo.tela} material={mat.reflexo} position={[0, 0, frente + 0.0015]} />

      {/* traseira de vidro fosco */}
      <mesh geometry={geo.faceFrente} material={mat.vidroFosco} position={[0, 0, tras - 0.0005]} rotation={[0, Math.PI, 0]} />

      {/* platô da câmera, lentes e flash */}
      <group position={plato}>
        <mesh geometry={geo.plato} material={mat.vidroPlato} />
        {LENTES.map(([x, y]) => (
          <group key={`${x}${y}`} position={[x, y, -0.011]} rotation={[-Math.PI / 2, 0, 0]}>
            <mesh geometry={geo.anel} material={mat.titanioPolido} position={[0, 0.009, 0]} />
            <mesh geometry={geo.cano} material={mat.cano} position={[0, 0.01, 0]} />
            <mesh geometry={geo.lente} material={mat.lente} position={[0, 0.02, 0]} />
          </group>
        ))}
        <mesh geometry={geo.flash} material={mat.flash} position={[-0.075, -0.075, -0.0115]} rotation={[0, Math.PI, 0]} />
      </group>

      {/* botões: liga/desliga à direita; volume e ação à esquerda (vista de frente) */}
      <mesh geometry={geo.power} material={mat.titanio} position={[W / 2 + 0.004, 0.25, 0]} />
      <mesh geometry={geo.acao} material={mat.titanio} position={[-W / 2 - 0.004, 0.52, 0]} />
      <mesh geometry={geo.volume} material={mat.titanio} position={[-W / 2 - 0.004, 0.36, 0]} />
      <mesh geometry={geo.volume} material={mat.titanio} position={[-W / 2 - 0.004, 0.2, 0]} />

      {/* faixas de antena na moldura e a porta USB embaixo */}
      <mesh geometry={geo.antena} material={mat.escuro} position={[0, H / 2 - 0.2, 0]} />
      <mesh geometry={geo.antena} material={mat.escuro} position={[0, -H / 2 + 0.2, 0]} />
      <mesh geometry={geo.porta} material={mat.escuro} position={[0, -H / 2 - 0.0005, 0]} />
    </group>
  );
}
