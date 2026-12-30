import { NextResponse } from "next/server";
import { adminCookieOptions, createAdminToken, verifyAdminPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const body = (await request.json()) as { password?: string };
  if (!body.password || !verifyAdminPassword(body.password)) {
    return NextResponse.json({ error: "Неверный пароль администратора." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  const cookie = adminCookieOptions();
  response.cookies.set(cookie.name, createAdminToken(), cookie);
  return response;
}
