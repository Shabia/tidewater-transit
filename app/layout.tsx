import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import type { ReactNode } from "react";
import { KitProvider } from "@/components/ui/kit-provider";

const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700"], display: "swap", variable: "--font-roboto" });

export const metadata: Metadata = {
  title: "Tidewater Transit",
  description: "A prototype with sample data.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={roboto.variable}>
      <body>
        <KitProvider>{children}</KitProvider>
      </body>
    </html>
  );
}
