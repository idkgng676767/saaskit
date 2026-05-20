import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { createPortalSession } from "@/lib/billing/stripe";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { orgId, returnUrl } = (await req.json()) as { orgId?: string; returnUrl?: string };
    if (!orgId || !returnUrl) return NextResponse.json({ error: "Missing params" }, { status: 400 });

    const sessionObj = await createPortalSession({ orgId, returnUrl });
    return NextResponse.json(sessionObj);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to create portal session" }, { status: 500 });
  }
}
