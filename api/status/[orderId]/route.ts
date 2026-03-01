import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: Request,
  { params }: { params: { orderId: string } }
) {
  try {
    const { orderId } = params;

    // 1. Cari data roster berdasarkan orderId di NeonDB
    const roster = await prisma.roster.findUnique({
      where: {
        orderId: orderId,
      },
      select: {
        status: true, // Kita hanya butuh statusnya saja untuk menghemat bandwidth
      },
    });

    // 2. Jika data tidak ditemukan
    if (!roster) {
      return NextResponse.json(
        { message: 'Order tidak ditemukan' },
        { status: 404 }
      );
    }

    // 3. Kembalikan status terbaru (PENDING, PAID, FAILED, atau EXPIRED)
    return NextResponse.json({
      status: roster.status,
    });

  } catch (error) {
    console.error('Error checking status:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}