import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Rangrez Club — Art Workshops & Creative Experiences | Hyderabad",
  description:
    "Create. Connect. Colour Outside. Join The Rangrez Club in Hyderabad for canvas bedazzling, painting workshops, and tactile creative community gatherings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Fraunces:ital,opsz,wght@0,9..144,600..900;1,9..144,600..900&family=Shrikhand&family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans antialiased selection:bg-parchment selection:text-oxblood">
        {children}
      </body>
    </html>
  );
}
