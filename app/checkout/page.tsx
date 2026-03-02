"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // Contoh data dummy jika Anda mengakses halaman ini secara langsung
  // Idealnya data ini dikirim dari halaman input guru
  const [teachers, setTeachers] = useState([
    { name: "Budi", subject: "Matematika" }
  ]);

  const startPollingStatus = (orderId: string) => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/status/${orderId}`);
        const data = await response.json();

        if (data.status === 'PAID') {
          clearInterval(interval);
          router.push(`/roster/${orderId}`);
        } else if (data.status === 'FAILED' || data.status === 'EXPIRED') {
          clearInterval(interval);
          setLoading(false);
          alert("Pembayaran gagal atau kedaluwarsa.");
        }
      } catch (err) {
        console.error("Gagal mengecek status", err);
      }
    }, 3000);
  };

  const handlePay = async () => {
    setLoading(true);
    
    try {
      // PERBAIKAN DI SINI: Mengirim data teachers yang nyata, bukan { ... }
      const res = await fetch("/api/checkout", { 
        method: "POST", 
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teachers: teachers }) 
      });

      if (!res.ok) throw new Error("Gagal membuat transaksi");

      const { token, orderId } = await res.json();

      // @ts-ignore
      if (window.snap) {
        // @ts-ignore
        window.snap.pay(token, {
          onSuccess: () => startPollingStatus(orderId),
          onPending: () => startPollingStatus(orderId),
          onClose: () => {
            setLoading(false);
            alert('Silahkan selesaikan pembayaran Anda.');
          }
        });
      } else {
        alert("Midtrans belum siap. Pastikan script Snap sudah terpasang.");
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
      alert("Terjadi kesalahan saat memproses pembayaran.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h1 className="text-2xl font-bold">Checkout Roster</h1>
      <p className="text-gray-600">Total Tagihan: Rp 25.000</p>
      
      <button 
        onClick={handlePay} 
        disabled={loading}
        className={`p-4 rounded text-white font-bold transition-all ${
          loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {loading ? "Menunggu Pembayaran..." : "Bayar Sekarang (QRIS/Transfer)"}
      </button>
    </div>
  );
}