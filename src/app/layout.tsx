import type { Metadata } from "next";
import { Inter } from "next/font/google"; 
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { CredentialsProvider } from '@/context/CredentialsContext';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Nodebase",
  description: "AI Automation Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.className} antialiased dark`}>
          {/* WRAP CHILDREN WITH CREDENTIALS PROVIDER */}
          <CredentialsProvider>
            {children}
          </CredentialsProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}