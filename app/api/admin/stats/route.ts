import { NextResponse } from "next/server";

// 1. Definisikan interface agar TypeScript tenang
interface StatData {
  date: string;
  count: number;
}

export async function GET() {
  try {
    // 2. Data dummy yang sudah diformat (tidak perlu .reduce lagi)
    const statsData: StatData[] = [
      { date: "1 Feb", count: 5 },
      { date: "5 Feb", count: 12 },
      { date: "10 Feb", count: 8 },
      { date: "15 Feb", count: 18 },
      { date: "20 Feb", count: 15 },
      { date: "25 Feb", count: 25 },
      { date: "1 Mar", count: 30 },
    ];

    // 3. Kembalikan response JSON yang valid
    return NextResponse.json(statsData);
  } catch (error) {
    console.error("Fetch stats error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil statistik" }, 
      { status: 500 }
    );
  }
}