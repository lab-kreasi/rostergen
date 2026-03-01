import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    // Mengambil dari .env
    const VALID_USERNAME = process.env.ADMIN_USERNAME || "admin";
    const VALID_PASSWORD = process.env.ADMIN_PASSWORD || "rostergen25k";

    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ success: false }, { status: 401 });
  } catch (error) {
    // Memberikan respon JSON agar fetch di frontend tidak melempar error koneksi
    return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
  }
}