"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link"; 
import { 
  TrashIcon, PlusIcon, CreditCardIcon, 
  HomeIcon, UserGroupIcon, 
  ClockIcon, ChatBubbleBottomCenterTextIcon,
  UserCircleIcon // Icon yang lebih cocok untuk Admin
} from "@heroicons/react/24/outline";

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // --- STATE UNTUK SEMUA UNSUR FORM ---
  const [config, setConfig] = useState({
    rooms: 1,
    classes: 1,
    isFixedRoom: true,
    activeDays: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"],
  });

  const [teachers, setTeachers] = useState([
    { 
      id: 1, 
      name: "", 
      subject: "", 
      hoursPerWeek: 2,
      requests: ""
    }
  ]);

  // --- LOGIKA FORM ---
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

  const handlePayment = async () => {
    const isValid = teachers.every(t => t.name && t.subject);
    if (!isValid) return alert("Mohon lengkapi data guru.");
    if (config.activeDays.length === 0) return alert("Pilih minimal satu hari aktif.");

    setLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teachers, config }),
      });
      const { token, orderId } = await response.json();
      
      // @ts-ignore
      window.snap.pay(token, {
        onSuccess: () => router.push(`/roster/${orderId}`),
        onPending: () => alert("Menunggu pembayaran..."),
        onClose: () => setLoading(false),
      });
    } catch (error) {
      setLoading(false);
      alert("Terjadi kesalahan.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* NAVBAR DENGAN AKSES ADMIN AMAN */}
      <nav className="bg-white border-b border-gray-100 mb-8 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex justify-between items-center">
          <div className="font-black text-indigo-600 text-xl tracking-tighter">
            Aplikasi Generator <span className="text-gray-900">Roster Pelajaran</span>
          </div>
          
          {/* Tautan ke Halaman Admin (Login dihandle di /admin/page.tsx) */}
          <Link 
            href="/admin" 
            className="group flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:border-indigo-600 hover:text-indigo-600 transition-all active:scale-95"
          >
            <UserCircleIcon className="w-5 h-5 text-gray-400 group-hover:text-indigo-600" />
            Admin Area
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Smart Roster <span className="text-indigo-600">Generator</span>
          </h1>
          <p className="mt-2 text-gray-600 italic">"Penyusunan jadwal otomatis berbasis AI & Constraint Programming"</p>
        </div>

        <div className="space-y-6">
          {/* SECTION 1: KONFIGURASI SEKOLAH */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-800">
              <HomeIcon className="w-6 h-6 text-indigo-500" /> Konfigurasi Sekolah
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah Ruangan</label>
                <input 
                  type="number" min="1"
                  value={config.rooms}
                  onChange={(e) => setConfig({...config, rooms: parseInt(e.target.value)})}
                  className="w-full border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah Rombel (Kelas)</label>
                <input 
                  type="number" min="1"
                  value={config.classes}
                  onChange={(e) => setConfig({...config, classes: parseInt(e.target.value)})}
                  className="w-full border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex items-center gap-3">
                <input 
                  type="checkbox" id="fixedRoom"
                  checked={config.isFixedRoom}
                  onChange={(e) => setConfig({...config, isFixedRoom: e.target.checked})}
                  className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <label htmlFor="fixedRoom" className="text-sm font-medium text-gray-700">Setiap Rombel memiliki Ruangan Tetap</label>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Hari Belajar Aktif</label>
              <div className="flex flex-wrap gap-2">
                {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map(day => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                      config.activeDays.includes(day) 
                      ? "bg-indigo-600 text-white" 
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 2: DATA GURU & MAPEL */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-800">
              <UserGroupIcon className="w-6 h-6 text-indigo-500" /> Data Guru & Beban Mengajar
            </h2>
            
            <div className="space-y-6">
              {teachers.map((teacher, index) => (
                <div key={teacher.id} className="p-5 border border-gray-100 rounded-2xl bg-gray-50/50 space-y-4 relative">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      placeholder="Nama Guru"
                      value={teacher.name}
                      onChange={(e) => {
                        const newArr = [...teachers];
                        newArr[index].name = e.target.value;
                        setTeachers(newArr);
                      }}
                      className="border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                    <input
                      placeholder="Mata Pelajaran"
                      value={teacher.subject}
                      onChange={(e) => {
                        const newArr = [...teachers];
                        newArr[index].subject = e.target.value;
                        setTeachers(newArr);
                      }}
                      className="border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3">
                      <ClockIcon className="w-5 h-5 text-gray-400" />
                      <input
                        type="number"
                        placeholder="Jam/Minggu"
                        value={teacher.hoursPerWeek}
                        onChange={(e) => {
                          const newArr = [...teachers];
                          newArr[index].hoursPerWeek = parseInt(e.target.value);
                          setTeachers(newArr);
                        }}
                        className="w-full p-2 outline-none"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <ChatBubbleBottomCenterTextIcon className="w-5 h-5 text-gray-400" />
                    <input
                      placeholder="Request Khusus (Contoh: Libur hari Jumat)"
                      value={teacher.requests}
                      onChange={(e) => {
                        const newArr = [...teachers];
                        newArr[index].requests = e.target.value;
                        setTeachers(newArr);
                      }}
                      className="flex-1 border-gray-200 rounded-xl p-3 border outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
                    />
                    <button 
                      onClick={() => removeTeacher(teacher.id)}
                      className="p-3 text-red-400 hover:bg-red-50 rounded-xl transition-all"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={addTeacher}
              className="mt-6 flex items-center gap-2 text-indigo-600 font-bold hover:underline"
            >
              <PlusIcon className="w-5 h-5" /> Tambah Guru Baru
            </button>
          </div>

          {/* TOTAL & BAYAR */}
          <div className="bg-indigo-900 rounded-3xl p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl shadow-indigo-200">
            <div>
              <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest">Biaya Layanan</p>
              <p className="text-4xl font-black">Rp 25.000 <span className="text-lg font-normal text-indigo-300">/ roster</span></p>
            </div>
            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full md:w-auto bg-white text-indigo-900 px-12 py-5 rounded-2xl font-black text-lg hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
            >
              <CreditCardIcon className="w-7 h-7" />
              {loading ? "MEMPROSES..." : "GENERATE SEKARANG"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}