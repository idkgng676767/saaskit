import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { getOrgMembers, updateMemberRole, removeMember } from "@/lib/orgs/service";

export async function GET(req: Request, { params }: { params: { orgId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const members = await getOrgMembers(params.orgId);
    return NextResponse.json({ members });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { orgId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId, role } = (await req.json()) as { userId?: string; role?: string };
  if (!userId || !role) return NextResponse.json({ error: "Missing params" }, { status: 400 });

  try {
    const member = await updateMemberRole({ orgId: params.orgId, userId, role: role as any, actorId: session.user.id });
    return NextResponse.json({ member });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: { orgId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId } = (await req.json()) as { userId?: string };
  if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

  try {
    await removeMember({ orgId: params.orgId, userId, actorId: session.user.id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 400 });
  }
}
