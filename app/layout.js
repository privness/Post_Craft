import "./globals.css";

export const metadata = {
  title: "PostCraft AI — Genera contenido para redes sociales con IA",
  description: "Genera posts listos para publicar en Instagram, TikTok, LinkedIn y X. IA que crea contenido personalizado para tu marca en 30 segundos.",
  keywords: "generador contenido redes sociales, IA marketing, posts instagram, tiktok scripts, linkedin posts, social media AI",
  openGraph: {
    title: "PostCraft AI — Contenido para redes sociales en 30 segundos",
    description: "IA que genera posts virales para Instagram, TikTok, LinkedIn y X. Personalizado para tu marca.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
