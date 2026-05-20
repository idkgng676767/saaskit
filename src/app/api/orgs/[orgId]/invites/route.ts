import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { inviteMember } from "@/lib/orgs/service";

export async function POST(req: Request, { params }: { params: { orgId: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { email, role } = (await req.json()) as { email?: string; role?: string };
    if (!email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

    const invite = await inviteMember({ orgId: params.orgId, email, role: (role as any) ?? undefined, invitedById: session.user.id });
    return NextResponse.json({ invite }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Invite failed" }, { status: 400 });
  }
}
