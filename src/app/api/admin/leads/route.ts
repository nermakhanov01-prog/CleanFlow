import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется вход администратора." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  const leads = await prisma.lead.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { phoneE164: { contains: q } },
            { publicNumber: { contains: q, mode: "insensitive" } },
            { service: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : undefined,
    include: { service: true },
    orderBy: { createdAt: "desc" },
  });

  const stats = {
    total: await prisma.lead.count(),
    newCount: await prisma.lead.count({ where: { status: "NEW" } }),
    processedCount: await prisma.lead.count({
      where: { status: { in: ["IN_PROGRESS", "COMPLETED"] } },
    }),
    totalTiyn: (await prisma.lead.aggregate({ _sum: { totalTiyn: true } }))._sum.totalTiyn ?? 0,
  };

  return NextResponse.json({ leads, stats });
}
