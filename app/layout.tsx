import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ultimele Boter-Kaas-Eieren XXL",
  description:
    "De ultieme versie van boter-kaas-eieren: 9 veldjes in 1 bord, en jouw zet bepaalt waar je tegenstander speelt!",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
