import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiniStore — каталог приложений",
  description:
    "Публичный лендинг MiniStore: приложения из каталога, данные приходят с сервера через SSR.",
  openGraph: {
    title: "MiniStore — каталог приложений",
    description: "Каталог приложений MiniStore с серверным рендерингом.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
