// app/api/roster/[orderId]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: { orderId: string } }) {
  const roster = await prisma.roster.findUnique({
    where: { orderId: params.orderId }
  });
  return NextResponse.json(roster);
}