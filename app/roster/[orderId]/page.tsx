"use client";
import { useEffect, useState } from "react";
import { CheckCircleIcon, CpuChipIcon, ArrowsRightLeftIcon } from "@heroicons/react/24/outline";
import DownloadButton from "@/components/DownloadButton";

export default function RosterResultPage({ params }: { params: { orderId: string } }) {
  const [isGenerating, setIsGenerating] = useState(true);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Menginisialisasi Algoritma...");
  const [rosterData, setRosterData] = useState<any>(null);

  // Simulasi Logika Algoritma (Algorithm Placeholder)
  useEffect(() => {
    const steps = [
      { p: 10, t: "Membaca konfigurasi ruangan & rombel..." },
      { p: 30, t: "Menganalisis ketersediaan hari mengajar..." },
      { p: 50, t: "Mencocokkan target jam pelajaran guru..." },
      { p: 70, t: "Memproses request khusus (Constraint Solving)..." },
      { p: 90, t: "Validasi anti-bentrok (Final Check)..." },
      { p: 100, t: "Jadwal Berhasil Dibuat!" },
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setProgress(steps[currentStep].p);
        setStatusText(steps[currentStep].t);
        currentStep++;
      } else {
        clearInterval(interval);
        // Ambil data asli dari API setelah simulasi selesai
        fetchRosterData();
      }
    }, 1500); // Setiap langkah butuh 1.5 detik

    return () => clearInterval(interval);
  }, []);

  const fetchRosterData = async () => {
    try {
      const res = await fetch(`/api/roster/${params.orderId}`);
      const data = await res.json();
      setRosterData(data);
      setIsGenerating(false);
    } catch (err) {
      console.error("Gagal mengambil data roster");
    }
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-8">
          <div className="relative inline-block">
            <CpuChipIcon className="w-20 h-20 text-indigo-600 animate-pulse mx-auto" />
            <div className="absolute top-0 right-0">
              <span className="relative flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-500"></span>
              </span>
            </div>
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">Sedang Menyusun Jadwal...</h2>
            <p className="text-gray-500 animate-bounce">{statusText}</p>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
            <div 
              className="bg-indigo-600 h-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-xs font-mono text-gray-400">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className={`w-4 h-4 ${progress >= 30 ? 'text-green-500' : 'text-gray-300'}`} /> Rooms Verified
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className={`w-4 h-4 ${progress >= 70 ? 'text-green-500' : 'text-gray-300'}`} /> No-Conflict Applied
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- TAMPILAN JADWAL JADI ---
  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Roster Pelajaran Berhasil Dibuat!</h1>
          <p className="text-gray-500">ID Pesanan: {params.orderId}</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-all">
            <ArrowsRightLeftIcon className="w-4 h-4" /> Re-Generate
          </button>
          <DownloadButton data={rosterData?.generatedResult} title={`Roster-${params.orderId}`} />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-indigo-600 text-white">
            <tr>
              <th className="p-5 font-bold uppercase tracking-wider text-sm">Hari</th>
              <th className="p-5 font-bold uppercase tracking-wider text-sm">Jam</th>
              <th className="p-5 font-bold uppercase tracking-wider text-sm">Mata Pelajaran</th>
              <th className="p-5 font-bold uppercase tracking-wider text-sm">Guru</th>
              <th className="p-5 font-bold uppercase tracking-wider text-sm">Ruangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rosterData?.generatedResult?.map((item: any, idx: number) => (
              <tr key={idx} className="hover:bg-indigo-50/50 transition-colors">
                <td className="p-5 font-bold text-gray-900">{item.day}</td>
                <td className="p-5 text-gray-600">Jam ke-{item.slot}</td>
                <td className="p-5">
                  <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-bold">
                    {item.subject}
                  </span>
                </td>
                <td className="p-5 text-gray-700 font-medium">{item.teacher}</td>
                <td className="p-5 text-gray-500">{item.room || "R-01"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}