// src/app/api/invites/[token]/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { acceptInvite } from "@/lib/orgs/service";

export async function POST(
  req: Request,
  { params }: { params: { token: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const member = await acceptInvite({ token: params.token, userId: session.user.id });
    return NextResponse.json({ member });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to accept invite" },
      { status: 400 }
    );
  }
}
