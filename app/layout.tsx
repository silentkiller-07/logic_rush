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

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://logicrush.vercel.app",
  ),
  title: "Logic Rush | Pixel-Art Coding Adventure",
  description:
    "Code, explore, and conquer! Master programming and logic solving through an immersive pixel-art retro grid game.",
  keywords: [
    "programming game",
    "learn coding",
    "javascript puzzle",
    "indie game",
    "logic rush",
    "pixel-art game",
    "retro programming",
  ],
  authors: [{ name: "Logic Rush Team" }],
  openGraph: {
    title: "Logic Rush | Pixel-Art Coding Adventure",
    description:
      "Code, explore, and conquer! Master programming and logic solving through an immersive pixel-art retro grid game.",
    url: "https://logicrush.vercel.app",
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
  },
  twitter: {
    card: "summary_large_image",
    title: "Logic Rush | Pixel-Art Coding Adventure",
    description:
      "Code, explore, and conquer! Master programming and logic solving through an immersive pixel-art retro grid game.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
