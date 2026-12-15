import type { Metadata, Viewport } from "next";
import { PAPER_IMAGES } from "@/lib/paper-images";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Rangrez Club | Art workshops in Hyderabad",
  description:
    "Create. Connect. Colour outside. Easy-going art workshops in Hyderabad. See the next one and register.",
};

export const viewport: Viewport = { themeColor: "#7a080e" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {PAPER_IMAGES.map(({ href, mask }) => (
          <link key={href} rel="preload" as="image" href={href} crossOrigin={mask ? "anonymous" : undefined} fetchPriority="high" />
        ))}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Kaushan+Script&family=Quicksand:wght@500;700&family=Shrikhand&display=swap"
        />
      </head>
      <body className="font-sans">
        {children}
      </body>
    </html>
  );
}
