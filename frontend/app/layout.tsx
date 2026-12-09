import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";
import AuthLayout from "./components/AuthLayout";
import { SmoothScroll } from "@/components/ui/smooth-scroll";

// fontes dentro do repositório (app/fonts, subconjunto latin do Google Fonts):
// o build não depende de baixar nada da internet
// Archivo variável com eixo de largura (62–125%): a mesma família serve para o
// texto, para os títulos condensados e para o título largo do herói
const archivo = localFont({
  src: "./fonts/Archivo.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

// JetBrains Mono (OFL): rótulos, números e a ficha técnica que "embaralha"
const jetbrains = localFont({
  src: "./fonts/JetBrainsMono.woff2",
  variable: "--font-jetbrains",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FeedBackCELL",
  description: "Catálogo de celulares com fichas técnicas, fotos e avaliações",
  // ícones: app/icon.svg (aba) e app/apple-icon.png (tela inicial do iPhone)
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // a CSP usa nonce por requisição (proxy.ts): ler os cabeçalhos torna a
  // renderização dinâmica, senão o HTML pré-gerado sairia sem o nonce
  await headers();
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${jetbrains.variable}`}>
      <body>
        {/* conexão antecipada com o Sketchfab: a aba "Modelo 3D" do detalhe abre mais rápido */}
        <link rel="preconnect" href="https://sketchfab.com" />
        <SmoothScroll />
        <AuthLayout>{children}</AuthLayout>
      </body>
    </html>
  );
}
