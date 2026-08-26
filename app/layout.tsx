import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";
import { AuthProvider } from "@/components/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Logic Rush | Pixel-Art Coding Adventure Game",
    template: "%s | Logic Rush",
  },
  description:
    "Master programming and logic solving through Logic Rush — an immersive pixel-art retro grid coding puzzle adventure. Build custom levels and conquer challenges!",
  keywords: [
    "Logic Rush",
    "coding game",
    "programming puzzle",
    "pixel art adventure",
    "learn javascript",
    "indie retro game",
    "grid puzzle game",
    "custom level builder",
  ],
  authors: [{ name: "Logic Rush Team" }],
  creator: "Logic Rush",
  publisher: "Logic Rush",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: APP_URL,
  },
  openGraph: {
    title: "Logic Rush | Pixel-Art Coding Adventure Game",
    description:
      "Master programming and logic solving through Logic Rush — an immersive pixel-art retro grid coding puzzle adventure. Build custom levels and conquer challenges!",
    url: APP_URL,
    siteName: "Logic Rush",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 600,
        alt: "Logic Rush Logo",
      },
    ],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Logic Rush | Pixel-Art Coding Adventure Game",
    description:
      "Master programming and logic solving through Logic Rush — an immersive pixel-art retro grid coding puzzle adventure.",
    images: ["/logo.png"],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Schema.org Structured JSON-LD Data for Google Search Rich Snippets
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: "Logic Rush",
    url: APP_URL,
    description:
      "An immersive pixel-art retro grid coding adventure where players write code to solve puzzles and create custom levels.",
    genre: ["Puzzle", "Educational", "Coding", "Indie"],
    gamePlatform: "Web Browser",
    applicationCategory: "Game",
    operatingSystem: "Any",
    author: {
      "@type": "Organization",
      name: "Logic Rush",
    },
    image: `${APP_URL}/logo.png`,
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <meta
          name="google-site-verification"
          content="sbqIRXrEcpXq9PYhX-kRsGcujwIcyG8lWzsCiAoJaNQ"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
