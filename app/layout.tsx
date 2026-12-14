import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TIMO AI STUDIO — Make Your Story a Movie",
  description:
    "Create cinematic AI videos with consistent characters, scenes, and stories using TIMO AI STUDIO.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
