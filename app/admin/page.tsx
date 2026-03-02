"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  ChartBarIcon, BoltIcon, LockClosedIcon, 
  ArrowLeftOnRectangleIcon, TrashIcon, PlusIcon,
  HomeIcon, UserGroupIcon, ClockIcon, 
  ChatBubbleBottomCenterTextIcon 
} from "@heroicons/react/24/outline";

interface StatData {
  date: string;
  count: number;
}

export default function AdminPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const [stats, setStats] = useState<StatData[]>([]);
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  // --- STATE GENERATOR (IDENTIK DENGAN HOMEPAGE) ---
  const [config, setConfig] = useState({
    rooms: 1,
    classes: 1,
    isFixedRoom: true,
    activeDays: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"],
  });

  const [teachers, setTeachers] = useState([
    { id: 1, name: "", subject: "", hoursPerWeek: 2, requests: "" }
  ]);

  useEffect(() => {
    if (isLoggedIn) {
      fetch('/api/admin/stats')
        .then(res => res.json())
        .then((data: StatData[]) => setStats(Array.isArray(data) ? data : []))
        .catch(() => setStats([]));
    }
  }, [isLoggedIn]);

  // --- HANDLER LOGIN ---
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
      if (data.success) setIsLoggedIn(true);
      else alert("Kredensial salah!");
    } catch (error) {
      alert("Gagal login.");
    } finally {
      setLoginLoading(false);
    }
  };

  // --- LOGIKA FORM GENERATOR ---
  const addTeacher = () => {
    setTeachers([...teachers, { id: Date.now(), name: "", subject: "", hoursPerWeek: 2, requests: "" }]);
  };

  const removeTeacher = (id: number) => {
    if (teachers.length > 1) setTeachers(teachers.filter((t) => t.id !== id));
  };

  const toggleDay = (day: string) => {
    setConfig(prev => ({
      ...prev,
      activeDays: prev.activeDays.includes(day) 
        ? prev.activeDays.filter(d => d !== day) 
        : [...prev.activeDays, day]
    }));
  };

  const handleAdminGenerate = async () => {
    const isValid = teachers.every(t => t.name && t.subject);
    if (!isValid) return alert("Mohon lengkapi data guru.");
    
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          teachers, 
          config,
          isAdminFree: true 
        }),
      });
      const data = await res.json();
      router.push(`/roster/${data.orderId}`);
    } catch (error) {
      alert("Gagal menjalankan generate.");
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-gray-900 font-sans">
        <form onSubmit={handleLogin} className="bg-white p-10 rounded-[2rem] shadow-2xl max-w-sm w-full space-y-8 border border-gray-100">
           <div className="text-center">
            <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3">
              <LockClosedIcon className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-black tracking-tight">Admin Area</h2>
            <p className="text-gray-400 text-sm mt-2">Silakan masuk untuk akses dashboard</p>
          </div>
          <div className="space-y-4">
            <input type="text" placeholder="Username" className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" onChange={(e) => setUsername(e.target.value)} required />
            <input type="password" placeholder="Password" className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50">
            {loginLoading ? "Authenticating..." : "Sign In"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 text-gray-900 font-sans">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* HEADER DASHBOARD */}
        <header className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-3 rounded-2xl"><ChartBarIcon className="w-6 h-6 text-white" /></div>
            <div>
              <h1 className="text-2xl font-black tracking-tight uppercase">System Analytics</h1>
              <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">Admin Dashboard Control</p>
            </div>
          </div>
          <button 
            onClick={() => {
              setIsLoggedIn(false);
              router.push("/");
            }} 
            className="flex items-center gap-2 px-5 py-3 text-red-600 font-black hover:bg-red-50 rounded-xl transition-all active:scale-95"
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5" /> Logout
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            {/* ANALYTICS CHART */}
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
              <h3 className="text-xl font-black mb-8 uppercase tracking-tight">Roster Trends</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} dy={15} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} />
                    <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={5} dot={{ r: 6, fill: '#4f46e5', strokeWidth: 3, stroke: '#fff' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* FORM GENERATOR (IDENTIK DENGAN HOMEPAGE) */}
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
              <h2 className="text-2xl font-black flex items-center gap-3 text-gray-800 uppercase italic">
                <BoltIcon className="w-8 h-8 text-indigo-600" /> Roster Generator Area
              </h2>

              {/* Konfigurasi Sekolah */}
              <div className="space-y-6 bg-slate-50 p-6 rounded-3xl border border-gray-100">
                <h4 className="font-bold flex items-center gap-2"><HomeIcon className="w-5 h-5" /> Konfigurasi Sekolah</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-xs font-bold text-gray-500 mb-2 block uppercase">Jumlah Ruangan</label>
                    <input type="number" value={config.rooms} onChange={(e) => setConfig({...config, rooms: parseInt(e.target.value)})} className="w-full border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500 bg-white" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 mb-2 block uppercase">Jumlah Rombel (Kelas)</label>
                    <input type="number" value={config.classes} onChange={(e) => setConfig({...config, classes: parseInt(e.target.value)})} className="w-full border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500 bg-white" />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="text-xs font-bold text-gray-500 mb-3 block uppercase">Hari Belajar Aktif</label>
                  <div className="flex flex-wrap gap-2">
                    {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map(day => (
                      <button key={day} onClick={() => toggleDay(day)} className={`px-4 py-2 rounded-full text-xs font-black transition-all ${config.activeDays.includes(day) ? "bg-indigo-600 text-white" : "bg-white text-gray-400 border border-gray-200"}`}>{day}</button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Data Guru */}
              <div className="space-y-6">
                <h4 className="font-bold flex items-center gap-2"><UserGroupIcon className="w-5 h-5" /> Data Guru & Mapel</h4>
                {teachers.map((teacher, index) => (
                  <div key={teacher.id} className="p-5 border border-gray-100 rounded-3xl bg-gray-50/50 space-y-4 relative transition-all hover:border-indigo-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <input placeholder="Nama Guru" value={teacher.name} onChange={(e) => { const n = [...teachers]; n[index].name = e.target.value; setTeachers(n); }} className="border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500 bg-white" />
                      <input placeholder="Mata Pelajaran" value={teacher.subject} onChange={(e) => { const n = [...teachers]; n[index].subject = e.target.value; setTeachers(n); }} className="border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500 bg-white" />
                      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3">
                        <ClockIcon className="w-5 h-5 text-gray-400" />
                        <input type="number" value={teacher.hoursPerWeek} onChange={(e) => { const n = [...teachers]; n[index].hoursPerWeek = parseInt(e.target.value); setTeachers(n); }} className="w-full p-2 outline-none bg-transparent" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <ChatBubbleBottomCenterTextIcon className="w-5 h-5 text-gray-400" />
                      <input placeholder="Request Khusus..." value={teacher.requests} onChange={(e) => { const n = [...teachers]; n[index].requests = e.target.value; setTeachers(n); }} className="flex-1 border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm" />
                      <button onClick={() => removeTeacher(teacher.id)} className="p-3 text-red-400 hover:bg-red-50 rounded-xl"><TrashIcon className="w-5 h-5" /></button>
                    </div>
                  </div>
                ))}
                <button onClick={addTeacher} className="flex items-center gap-2 text-indigo-600 font-black text-sm hover:underline py-2"><PlusIcon className="w-5 h-5" /> Tambah Guru Baru</button>
              </div>
            </section>
          </div>

          {/* ASIDE CONTROLS */}
          <aside className="space-y-8">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
              <h3 className="text-lg font-black mb-6 uppercase tracking-tight">System Controls</h3>
              <div className="p-5 bg-amber-50 rounded-3xl border border-amber-100 mb-6">
                <p className="text-xs text-amber-700 font-black uppercase mb-1 tracking-widest">Developer Mode</p>
                <p className="text-[11px] text-amber-600 leading-relaxed font-medium">Bypass Midtrans untuk pengujian fitur generator secara instan.</p>
              </div>
              <button onClick={handleAdminGenerate} disabled={loading} className="w-full flex items-center justify-center gap-3 bg-indigo-600 text-white p-6 rounded-[2rem] font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 disabled:opacity-50 group">
                <BoltIcon className="w-7 h-7 text-yellow-300 group-hover:scale-125 transition-transform" />
                {loading ? "EXECUTING..." : "BYPASS GENERATE"}
              </button>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-200">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Server Health</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <p className="font-bold text-lg tracking-tight">All Systems Online</p>
              </div>
              <p className="mt-3 text-[11px] opacity-80 leading-relaxed">Vercel Build Environment: Node.js 16+ Turbopack. Database Prisma aktif.</p>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}