import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ujala Pumps | Reliable Pumping Solutions for a Brighter Tomorrow",
  description:
    "Reliable. Efficient. Durable. Ujala Pumps are built to deliver superior performance for homes, farms and industries across India.",
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`}>
      <body className="min-h-screen bg-white font-sans text-[#0D1927] antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
