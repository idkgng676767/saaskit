import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { createOrg } from "@/lib/orgs/service";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ orgs: [] });

  const members = await db.member.findMany({
    where: { userId: session.user.id },
    include: { org: true },
    orderBy: { createdAt: "asc" },
  });

  const orgs = members.map((m) => ({ ...m.org, role: m.role }));
  return NextResponse.json({ orgs });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name } = (await req.json()) as { name?: string };
  if (!name) return NextResponse.json({ error: "Missing name" }, { status: 400 });

  try {
    const org = await createOrg({ name, ownerId: session.user.id });
    return NextResponse.json({ org }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to create org" }, { status: 500 });
  }
}
