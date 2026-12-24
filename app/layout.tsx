import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { KitProvider } from "@/components/ui/kit-provider";

const hanken = Hanken_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-hanken" });

export const metadata: Metadata = {
  title: "Tidewater Transit",
  description: "A prototype with sample data.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={hanken.variable}>
      <body>
        <KitProvider>{children}</KitProvider>
      </body>
    </html>
  );
}
