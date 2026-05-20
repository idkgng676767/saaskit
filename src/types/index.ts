// src/types/index.ts
import type { User, Org, Member, Subscription, Role } from "@prisma/client";

// ─── Session / Auth ───────────────────────────

export type SessionUser = Pick<User, "id" | "name" | "email" | "image">;

// ─── Orgs ─────────────────────────────────────

export type OrgWithSubscription = Org & {
  subscription: Subscription | null;
};

export type MemberWithUser = Member & {
  user: Pick<User, "id" | "name" | "email" | "image">;
};

// ─── Billing ──────────────────────────────────

export type PlanId = "FREE" | "PRO" | "ENTERPRISE";

export type Plan = {
  id: PlanId;
  name: string;
  price: number;
  stripePriceId: string | null;
  limits: {
    members: number;
    projects: number;
  };
};

// ─── API responses ────────────────────────────

export type ApiSuccess<T> = { data: T; error: null };
export type ApiError = { data: null; error: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export function ok<T>(data: T): ApiSuccess<T> {
  return { data, error: null };
}

export function err(error: string): ApiError {
  return { data: null, error };
}

// ─── Re-exports ───────────────────────────────

export type { Role };
