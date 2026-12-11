import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MarketProvider } from "@/components/MarketProvider";
import { getCurrentUser } from "@/lib/session";
import { getSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AURUM — учебная биржа нового поколения",
  description:
    "Симулятор торговли с живыми ценами, рыночными событиями и портфелем в реальном времени. 100 000 ₽ виртуального капитала и ноль риска.",
  applicationName: "AURUM Exchange",
  openGraph: {
    title: "AURUM — учебная биржа нового поколения",
    description:
      "Живые цены, рыночные события и портфель в реальном времени. 100 000 ₽ виртуального капитала и ноль риска.",
    type: "website",
    locale: "ru_RU",
    siteName: "AURUM",
  },
};

export const viewport: Viewport = {
  themeColor: "#060709",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const initial = getSnapshot(user?.id ?? null);

  return (
    <html lang="ru" data-scroll-behavior="smooth">
      <body>
        <MarketProvider initial={initial}>{children}</MarketProvider>
      </body>
    </html>
  );
}
