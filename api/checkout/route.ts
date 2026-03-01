import { NextResponse } from 'next/server';
// @ts-ignore
import midtransClient from 'midtrans-client';
import { prisma } from '@/lib/prisma';

// Inisialisasi Midtrans Snap
let snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY
});

export async function POST(req: Request) {
  try {
    // 1. Ambil data dari body (termasuk flag isAdminFree)
    const { teachers, config, isAdminFree } = await req.json();
    
    // Validasi dasar
    if (!teachers || !config) {
      return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    }

    // Tentukan Prefix Order ID (untuk membedakan di database)
    const prefix = isAdminFree ? "FREE" : "ROSTER";
    const orderId = `${prefix}-${Date.now()}`;
    const amount = isAdminFree ? 0 : 15000;

    // 2. LOGIKA UNTUK ADMIN (BYPASS PEMBAYARAN)
    if (isAdminFree) {
      await prisma.roster.create({
        data: {
          orderId: orderId,
          amount: amount,
          status: 'PAID', // Langsung lunas
          inputData: {
            schoolConfig: config,
            teachersData: teachers
          }
        }
      });

      // Langsung kembalikan orderId agar frontend bisa redirect
      return NextResponse.json({ orderId });
    }

    // 3. LOGIKA UNTUK USER UMUM (PROSES MIDTRANS)
    // Simpan ke Database dengan status PENDING
    await prisma.roster.create({
      data: {
        orderId: orderId,
        amount: amount,
        status: 'PENDING',
        inputData: {
          schoolConfig: config,
          teachersData: teachers
        }
      }
    });

    // Buat Parameter Transaksi Midtrans
    let parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: amount
      },
      item_details: [
        {
          id: "ROSTER-GEN-01",
          price: amount,
          quantity: 1,
          name: "Smart Roster Generation Service"
        }
      ],
      enabled_payments: ["credit_card", "bank_transfer", "gopay", "shopeepay", "other_qris"]
    };

    const transaction = await snap.createTransaction(parameter);

    return NextResponse.json({ 
      token: transaction.token, 
      orderId: orderId 
    });

  } catch (error: any) {
    console.error("Checkout Error:", error);
    return NextResponse.json(
      { error: "Gagal memproses transaksi", details: error.message }, 
      { status: 500 }
    );
  }
}