import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Background } from "@/components/Background";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Lasso — rope your tokens back before they're gone",
  description:
    "Lasso gives every transfer a safety window. Send on Monad, and if you got the address wrong, pull it back before it's claimed.",
  openGraph: {
    title: "Lasso — rope your tokens back before they're gone",
    description:
      "A safety net for onchain transfers on Monad. Undo a wrong send before it's final.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0812",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="grain min-h-screen">
        <Providers>
          <Background />
          <div className="relative z-10">
            <Navbar />
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
