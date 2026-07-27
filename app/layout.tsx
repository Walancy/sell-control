import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Marialis Control",
  description: "Sistema de Controle Marialis",
  icons: {
    icon: [
      { url: '/icon-marialis.svg', type: 'image/svg+xml' },
      { url: '/icon-marialis.ico', sizes: 'any' }
    ],
    apple: '/icon-marialis.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${poppins.variable} ${poppins.className}`}>
        {children}
      </body>
    </html>
  );
}
