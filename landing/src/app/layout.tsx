import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ConditionalHeader } from "@/components/ConditionalHeader";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { AppConfigProvider } from "@/components/AppConfigProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gogols.ai — Digital Souls for the Post-Human Age",
  description: "Specialized AI agents — digital souls that learn your world and act on your behalf. Train a gogol, experience the gogolverse, or book professional AI consultancy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppConfigProvider>
          <ThemeProvider>
            <ConditionalHeader />
            {children}
            <ToastProvider />
          </ThemeProvider>
        </AppConfigProvider>
      </body>
    </html>
  );
}
