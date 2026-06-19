import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user });
}
