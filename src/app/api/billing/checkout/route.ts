import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { createCheckoutSession } from "@/lib/billing/stripe";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { orgId, priceId, returnUrl } = (await req.json()) as { orgId?: string; priceId?: string; returnUrl?: string };
    if (!orgId || !priceId || !returnUrl) return NextResponse.json({ error: "Missing params" }, { status: 400 });

    const sessionObj = await createCheckoutSession({ orgId, priceId, returnUrl });
    return NextResponse.json(sessionObj);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to create checkout session" }, { status: 500 });
  }
}
