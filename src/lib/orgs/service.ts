// src/lib/orgs/service.ts
// Core multi-tenancy operations

import { db } from "@/lib/db";
import { Role } from "@prisma/client";
import { nanoid } from "nanoid";
import { sendInviteEmail } from "@/lib/email";

// ─── Org creation ─────────────────────────────

export async function createOrg({
  name,
  ownerId,
}: {
  name: string;
  ownerId: string;
}) {
  const slug = slugify(name) + "-" + nanoid(6);

  const org = await db.org.create({
    data: {
      name,
      slug,
      members: {
        create: { userId: ownerId, role: Role.OWNER },
      },
      subscription: {
        create: {
          stripeCustomerId: await createStripeCustomer({ orgName: name }),
          plan: "FREE",
          status: "ACTIVE",
        },
      },
    },
    include: { members: true, subscription: true },
  });

  await db.auditLog.create({
    data: { orgId: org.id, userId: ownerId, action: "org.created" },
  });

  return org;
}

// ─── Member management ────────────────────────

export async function getOrgMembers(orgId: string) {
  return db.member.findMany({
    where: { orgId },
    include: { user: { select: { id: true, name: true, email: true, image: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function updateMemberRole({
  orgId,
  userId,
  role,
  actorId,
}: {
  orgId: string;
  userId: string;
  role: Role;
  actorId: string;
}) {
  // Guard: can't demote the last owner
  if (role !== Role.OWNER) {
    const owners = await db.member.count({ where: { orgId, role: Role.OWNER } });
    const isOwner = await db.member.findFirst({ where: { orgId, userId, role: Role.OWNER } });
    if (owners === 1 && isOwner) throw new Error("Cannot demote the last owner.");
  }

  const member = await db.member.update({
    where: { orgId_userId: { orgId, userId } },
    data: { role },
  });

  await db.auditLog.create({
    data: {
      orgId,
      userId: actorId,
      action: "member.role_changed",
      metadata: { targetUserId: userId, newRole: role },
    },
  });

  return member;
}

export async function removeMember({
  orgId,
  userId,
  actorId,
}: {
  orgId: string;
  userId: string;
  actorId: string;
}) {
  await db.member.delete({ where: { orgId_userId: { orgId, userId } } });

  await db.auditLog.create({
    data: {
      orgId,
      userId: actorId,
      action: "member.removed",
      metadata: { targetUserId: userId },
    },
  });
}

// ─── Invites ──────────────────────────────────

export async function inviteMember({
  orgId,
  email,
  role = Role.MEMBER,
  invitedById,
}: {
  orgId: string;
  email: string;
  role?: Role;
  invitedById: string;
}) {
  // Check if already a member
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    const isMember = await db.member.findUnique({
      where: { orgId_userId: { orgId, userId: existing.id } },
    });
    if (isMember) throw new Error("User is already a member of this org.");
  }

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const invite = await db.invite.upsert({
    where: { orgId_email: { orgId, email } },
    create: { orgId, email, role, invitedById, expiresAt },
    update: { role, invitedById, expiresAt, acceptedAt: null },
    include: { org: true, invitedBy: true },
  });

  await sendInviteEmail({
    to: email,
    orgName: invite.org.name,
    inviterName: invite.invitedBy.name ?? invite.invitedBy.email,
    inviteToken: invite.token,
  });

  await db.auditLog.create({
    data: {
      orgId,
      userId: invitedById,
      action: "member.invited",
      metadata: { email, role },
    },
  });

  return invite;
}

export async function acceptInvite({
  token,
  userId,
}: {
  token: string;
  userId: string;
}) {
  const invite = await db.invite.findUnique({ where: { token } });

  if (!invite) throw new Error("Invite not found.");
  if (invite.acceptedAt) throw new Error("Invite already accepted.");
  if (invite.expiresAt < new Date()) throw new Error("Invite has expired.");

  const [member] = await db.$transaction([
    db.member.create({
      data: { orgId: invite.orgId, userId, role: invite.role },
    }),
    db.invite.update({
      where: { token },
      data: { acceptedAt: new Date() },
    }),
  ]);

  return member;
}

// ─── Helpers ──────────────────────────────────

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-");
}

async function createStripeCustomer({ orgName }: { orgName: string }) {
  const { stripe } = await import("@/lib/billing/stripe");
  const customer = await stripe.customers.create({ name: orgName });
  return customer.id;
}
