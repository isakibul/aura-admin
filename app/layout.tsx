import type { Metadata } from "next";
import { Geist_Mono, Space_Grotesk } from "next/font/google";
import { auth } from "@/auth";
import { AdminNavbar } from "@/components/admin-navbar";
import { AppSessionProvider } from "@/components/app-session-provider";
import { ToastProvider } from "@/context/toast-context";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aura Admin | Control Console",
  description: "Admin dashboard for managing Aura Shop products, orders, users, and emails.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <AppSessionProvider session={session}>
            <AdminNavbar />
            <main className="flex-1">{children}</main>
          </AppSessionProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
