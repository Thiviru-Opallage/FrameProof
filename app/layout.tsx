import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FrameProof — frontend evaluation",
  description: "Reproducible frontend implementation reviews",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
