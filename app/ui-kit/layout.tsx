import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "UI kit, Tidewater Transit" };

export default function UiKitLayout({ children }: { children: ReactNode }) {
  return children;
}
