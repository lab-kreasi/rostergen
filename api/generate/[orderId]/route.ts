import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: { orderId: string } }) {
  const { orderId } = params;

  // 1. PROTEKSI: Cek Status Pembayaran di NeonDB
  const data = await prisma.roster.findUnique({
    where: { orderId: orderId }
  });

  if (!data || data.status !== 'PAID') {
    return NextResponse.json({ error: "Pembayaran belum diverifikasi" }, { status: 403 });
  }

  // Jika sudah bayar, ambil data input dari JSON
  const teachers = data.inputData as any[]; 
  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
  const slotsPerDay = 8; // Contoh 8 jam pelajaran per hari

  // 2. ALGORITMA GENERATOR (Simple Slot Filler)
  let schedule: any[] = [];
  let currentTeacherIndex = 0;

  days.forEach(day => {
    for (let slot = 1; slot <= slotsPerDay; slot++) {
      const teacher = teachers[currentTeacherIndex];
      
      schedule.push({
        day,
        slot,
        subject: teacher.subject,
        teacher: teacher.name
      });

      // Logika pindah guru (sederhana)
      currentTeacherIndex = (currentTeacherIndex + 1) % teachers.length;
    }
  });

  // 3. UPDATE DATABASE: Simpan hasil generate agar tidak hilang
  await prisma.roster.update({
    where: { orderId: orderId },
    data: { generatedResult: schedule }
  });

  return NextResponse.json(schedule);
}