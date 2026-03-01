import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma'; // Sesuaikan dengan lokasi prisma client Anda

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // 1. Ambil data penting dari body notifikasi
    const {
      order_id,
      status_code,
      gross_amount,
      transaction_status,
      signature_key,
    } = body;

    // 2. Verifikasi Signature Key (Keamanan Utama)
    // Rumus Midtrans: SHA512(order_id + status_code + gross_amount + ServerKey)
    const serverKey = process.env.MIDTRANS_SERVER_KEY!;
    const payload = order_id + status_code + gross_amount + serverKey;
    const hashedPayload = crypto
      .createHash('sha512')
      .update(payload)
      .digest('hex');

    if (hashedPayload !== signature_key) {
      return NextResponse.json({ message: 'Invalid signature' }, { status: 403 });
    }

    // 3. Logika Update Database berdasarkan Status
    // 'settlement' = Pembayaran QRIS/Transfer berhasil
    // 'capture' = Pembayaran Kartu Kredit berhasil
    if (transaction_status === 'settlement' || transaction_status === 'capture') {
      await prisma.roster.update({
        where: { orderId: order_id },
        data: { status: 'PAID' },
      });
      console.log(`✅ Order ${order_id} berhasil dibayar.`);
    } 
    else if (transaction_status === 'expire') {
      await prisma.roster.update({
        where: { orderId: order_id },
        data: { status: 'EXPIRED' },
      });
    } 
    else if (transaction_status === 'cancel' || transaction_status === 'deny') {
      await prisma.roster.update({
        where: { orderId: order_id },
        data: { status: 'FAILED' },
      });
    }

    return NextResponse.json({ message: 'Webhook processed successfully' });

  } catch (error) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}