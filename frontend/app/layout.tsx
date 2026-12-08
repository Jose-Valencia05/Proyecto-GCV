import type { Metadata } from "next";
import { connection } from "next/server";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./fonts/Inter-Latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
});
const manrope = localFont({
  src: "./fonts/Manrope-Latin.woff2",
  weight: "200 800",
  variable: "--font-manrope",
});
const dmSerif = localFont({
  src: [
    { path: "./fonts/DMSerifDisplay-Regular-Latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/DMSerifDisplay-Italic-Latin.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-gcv-display",
  adjustFontFallback: "Times New Roman",
});

import { Toaster } from "@/components/ui/toaster";
import { LegacyAuthCleanup } from "@/components/LegacyAuthCleanup";

export const metadata: Metadata = {
  title: "GCV | Generador de CV",
  description: "Crea un perfil profesional y adapta tu currículum para cada vacante.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  return (
    <html
      lang="es-MX"
      className={`${inter.variable} ${manrope.variable} ${dmSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-on-surface font-body selection:bg-primary selection:text-on-primary">
        <LegacyAuthCleanup />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
