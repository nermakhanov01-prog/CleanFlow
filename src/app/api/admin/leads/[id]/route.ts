import { LeadStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  status: z.nativeEnum(LeadStatus),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется вход администратора." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const body = schema.parse(await request.json());
    const lead = await prisma.lead.update({
      where: { id },
      data: { status: body.status },
    });
    return NextResponse.json({ id: lead.id, status: lead.status });
  } catch {
    return NextResponse.json({ error: "Не удалось обновить статус." }, { status: 400 });
  }
}
