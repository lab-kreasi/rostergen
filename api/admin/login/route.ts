import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    const VALID_USERNAME = process.env.ADMIN_USERNAME;
    const VALID_PASSWORD = process.env.ADMIN_PASSWORD;

    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false }, { status: 401 });
    }
  } catch (error) {
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}