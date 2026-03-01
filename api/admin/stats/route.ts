import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const stats = await prisma.roster.groupBy({
      by: ['createdAt'],
      _count: { id: true },
      where: { status: 'PAID' }, // Hanya hitung yang sudah bayar/generate
    });

    // Format data untuk Recharts (mengelompokkan per tanggal)
    const formattedData = stats.reduce((acc: any, curr) => {
      const date = curr.createdAt.toISOString().split('T')[0];
      const existing = acc.find((item: any) => item.date === date);
      if (existing) {
        existing.count += curr._count.id;
      } else {
        acc.push({ date, count: curr._count.id });
      }
      return acc;
    }, []);

    return NextResponse.json(formattedData);
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil statistik" }, { status: 500 });
  }
}