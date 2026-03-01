import { NextResponse } from "next/server";

// Definisikan tipe agar TypeScript tidak menebak-nebak
interface StatData {
  date: string;
  count: number;
}

export async function GET() {
  try {
    // Data dummy langsung dalam bentuk array objek
    const statsData: StatData[] = [
      { date: "1 Feb", count: 5 },
      { date: "5 Feb", count: 12 },
      { date: "10 Feb", count: 8 },
      { date: "15 Feb", count: 18 },
      { date: "20 Feb", count: 15 },
      { date: "25 Feb", count: 25 },
      { date: "1 Mar", count: 30 },
    ];

    return NextResponse.json(statsData);
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal mengambil statistik" }, 
      { status: 500 }
    );
  }
}