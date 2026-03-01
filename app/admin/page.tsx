"use client";

import { useEffect, useState } from "react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  ChartBarIcon, BoltIcon, LockClosedIcon, 
  ArrowLeftOnRectangleIcon 
} from "@heroicons/react/24/outline";

// 1. Definisikan Interface untuk menghilangkan error TypeScript
interface StatData {
  date: string;
  count: number;
}

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  // Menggunakan interface <StatData[]> agar tidak error "never[]"
  const [stats, setStats] = useState<StatData[]>([]);
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  // 2. Efek untuk mengambil data statistik setelah login berhasil
  useEffect(() => {
    if (isLoggedIn) {
      fetch('/api/admin/stats')
        .then(res => {
          if (!res.ok) throw new Error("Gagal memuat data");
          return res.json();
        })
        .then((data: StatData[]) => setStats(Array.isArray(data) ? data : []))
        .catch(err => {
          console.error("Stats Error:", err);
          setStats([]); // Fallback ke array kosong
        });
    }
  }, [isLoggedIn]);

  // 3. Handler Login (Memanggil API Route yang membaca .env)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (data.success) {
        setIsLoggedIn(true);
      } else {
        alert("Kredensial salah! Periksa kembali username & password Anda.");
      }
    } catch (error) {
      alert("Gagal terhubung ke server login.");
    } finally {
      setLoginLoading(false);
    }
  };

  // 4. Fitur Bypass Pembayaran untuk Admin
  const handleFreeGenerate = async () => {
    if (!confirm("Generate roster gratis (Admin Bypass)?")) return;
    
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          teachers: [{ name: "Admin Test", subject: "General", hoursPerWeek: 1 }],
          config: { rooms: 1, classes: 1, activeDays: ["Senin"], isFixedRoom: true },
          isAdminFree: true 
        }),
      });
      const data = await res.json();
      window.location.href = `/roster/${data.orderId}`;
    } catch (error) {
      alert("Gagal menjalankan bypass generate.");
      setLoading(false);
    }
  };

  // --- TAMPILAN LOGIN ---
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <form 
          onSubmit={handleLogin} 
          className="bg-white p-10 rounded-[2rem] shadow-2xl shadow-indigo-100 max-w-sm w-full space-y-8 border border-gray-100"
        >
          <div className="text-center">
            <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3 shadow-lg">
              <LockClosedIcon className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Admin Area</h2>
            <p className="text-gray-400 text-sm mt-2 font-medium">Silakan masuk untuk mengelola sistem</p>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest ml-1">Username</label>
              <input 
                type="text" 
                placeholder="Admin username" 
                className="w-full mt-1 p-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-gray-900 font-semibold"
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-indigo-600 uppercase tracking-widest ml-1">Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full mt-1 p-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-gray-900 font-semibold"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loginLoading}
            className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50 active:scale-95"
          >
            {loginLoading ? "Authenticating..." : "Sign In to Dashboard"}
          </button>
        </form>
      </div>
    );
  }

  // --- TAMPILAN DASHBOARD ---
  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 text-gray-900 font-sans">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header Dashboard */}
        <header className="flex justify-between items-center bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-3 rounded-2xl shadow-inner">
              <ChartBarIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-gray-900 uppercase">System Analytics</h1>
              <p className="text-xs text-gray-400 font-bold tracking-widest">GEN-ROSTER MANAGEMENT v2.0</p>
            </div>
          </div>
          <button 
            onClick={() => setIsLoggedIn(false)} 
            className="group flex items-center gap-2 px-5 py-3 text-sm text-red-600 font-black hover:bg-red-50 rounded-xl transition-all active:scale-95"
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            Logout
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Section Chart (Kiri/Tengah) */}
          <section className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
            <div className="mb-10">
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Roster Trends</h3>
              <p className="text-sm text-gray-400 font-medium">Monitoring volume pembuatan jadwal per periode</p>
            </div>
            
            <div className="h-80 w-full">
              {stats.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                        dataKey="date" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} 
                        dy={15} 
                    />
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} 
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '20px', 
                        border: 'none', 
                        boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                        padding: '12px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#4f46e5" 
                      strokeWidth={5} 
                      dot={{ r: 6, fill: '#4f46e5', strokeWidth: 3, stroke: '#fff' }} 
                      activeDot={{ r: 10, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-300 font-bold italic">
                  Data analytics sedang dimuat...
                </div>
              )}
            </div>
          </section>

          {/* Section Kontrol (Kanan) */}
          <aside className="space-y-8">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
              <h3 className="text-lg font-black text-gray-800 mb-6 uppercase tracking-tight">System Controls</h3>
              <div className="p-5 bg-amber-50 rounded-3xl border border-amber-100 mb-6">
                <p className="text-xs text-amber-700 font-black uppercase tracking-widest mb-1">Developer Mode</p>
                <p className="text-xs text-amber-600 font-medium leading-relaxed">
                  Gunakan tombol di bawah untuk menguji logika generator tanpa melalui gerbang pembayaran Midtrans.
                </p>
              </div>
              <button 
                onClick={handleFreeGenerate}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-indigo-600 text-white p-5 rounded-3xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50 active:scale-95 group"
              >
                <BoltIcon className="w-6 h-6 text-yellow-300 group-hover:scale-125 transition-transform" />
                {loading ? "EXECUTING..." : "BYPASS GENERATE"}
              </button>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-200">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Server Status</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <p className="font-bold text-lg">Operational</p>
              </div>
              <p className="mt-2 text-xs opacity-80 leading-relaxed font-medium">Semua sistem API dan Database berjalan normal (Node.js 16+ Turbopack).</p>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}