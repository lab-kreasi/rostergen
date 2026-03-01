"use client";
import { useState } from "react";

export default function RosterForm() {
  const [teachers, setTeachers] = useState([{ name: "", subject: "", hoursPerWeek: 0 }]);

  const addTeacher = () => setTeachers([...teachers, { name: "", subject: "", hoursPerWeek: 0 }]);

  const handleProcess = async () => {
    // 1. Panggil API /api/checkout (Fase 2 kemarin)
    // 2. Tampilkan popup Midtrans Snap
    // 3. Jika success, arahkan ke halaman /generate/[orderId]
  };

  return (
    <div className="p-8 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Input Data Pengajar</h2>
      {teachers.map((t, i) => (
        <div key={i} className="flex gap-2 mb-2">
          <input 
            placeholder="Nama Guru" 
            className="border p-2 rounded w-full"
            onChange={(e) => {
              const newArr = [...teachers];
              newArr[i].name = e.target.value;
              setTeachers(newArr);
            }}
          />
          <input 
            placeholder="Mapel" 
            className="border p-2 rounded w-full"
            onChange={(e) => {
              const newArr = [...teachers];
              newArr[i].subject = e.target.value;
              setTeachers(newArr);
            }}
          />
        </div>
      ))}
      <button onClick={addTeacher} className="text-blue-500 mt-2">+ Tambah Guru</button>
      <button 
        onClick={handleProcess}
        className="block w-full bg-green-600 text-white p-3 mt-6 rounded font-bold"
      >
        Generate & Bayar via QRIS
      </button>
    </div>
  );
}