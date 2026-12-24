import type { Metadata } from "next";
import { Oswald, Spectral, Space_Mono, Inria_Serif, Inknut_Antiqua } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "./hra.css";
import { Providers } from "./providers"

// Příprava a odkrytá Růže: Oswald display · Spectral body serif · Space Mono meta
const oswald = Oswald({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
});

const spectral = Spectral({
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin", "latin-ext"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono",
  weight: ["400", "700"],
  subsets: ["latin", "latin-ext"],
});

// Písma vizuálního manuálu (docs/vizualni-manual.md): přihláška, spis a herní obrazovky.
// Inria Serif na text a nadpisy h3+, Inknut Antiqua (jen regular) na h1, h2 a tlačítka.
const inria = Inria_Serif({
  variable: "--font-inria",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
});

const inknut = Inknut_Antiqua({
  variable: "--font-inknut",
  weight: ["400"],
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "AKANO",
  description: "AKANO",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="cs"
      className={`${oswald.variable} ${spectral.variable} ${spaceMono.variable} ${inria.variable} ${inknut.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
        <Script
          src="https://bugfinder-khaki.vercel.app/widget.js"
          data-project="akano3"
          // bez plovoucí berušky; hlášení chyby otevře Ctrl+Shift+B
          data-icon="off"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
