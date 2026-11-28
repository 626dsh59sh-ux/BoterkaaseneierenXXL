import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Boter-Kaas-Eieren XXL",
  description: "De grootste potje boter-kaas-eieren: tot 7x7 met 5 op een rij!",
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
