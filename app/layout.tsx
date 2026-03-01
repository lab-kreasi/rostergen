import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Smart Roster Generator | Buat Jadwal Otomatis",
  description: "Aplikasi generator jadwal sekolah otomatis dengan sistem pembayaran QRIS yang aman dan cepat.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        {/* Script Midtrans Snap (Sandbox Mode) */}
        {/* Ganti ke https://app.midtrans.com/snap/snap.js jika sudah Production */}
        <Script
          src="https://app.sandbox.midtrans.com/snap/snap.js"
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          strategy="beforeInteractive"
        />
      </head>
      <body className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}>
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">R</span>
                </div>
                <span className="font-bold text-xl tracking-tight text-gray-800">
                  Roster<span className="text-indigo-600">Gen</span>
                </span>
              </div>
              <div className="hidden md:block text-sm text-gray-500 font-medium">
                Solusi Penjadwalan Sekolah Pintar
              </div>
            </div>
          </div>
        </nav>

        <main className="min-h-screen">
          {children}
        </main>

        <footer className="bg-white border-t border-gray-200 py-8">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-gray-500 text-sm">
              &copy; {new Date().getFullYear()} RosterGen. Ditenagai oleh Next.js & NeonDB.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}