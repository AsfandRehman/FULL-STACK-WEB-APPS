// src/app/layout.tsx
import { Inter } from "next/font/google";
import "@/styles/globals.css";
import { ToastProvider } from "../components/ui/toast-provider";
import { ReactNode } from "react";
import Providers from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "Student Portal | VConsultant",
  description: "Track your visa application and study abroad journey.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-white text-slate-900 font-sans">
        <div className="flex min-h-screen">
          <main className="flex-1 flex flex-col">
            <div>
              {" "}
              <Providers>
                <ToastProvider>{children} </ToastProvider>
              </Providers>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
