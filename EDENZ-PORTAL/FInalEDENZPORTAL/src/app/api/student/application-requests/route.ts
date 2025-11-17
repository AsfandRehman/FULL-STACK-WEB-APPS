// app/api/student/application-requests/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStudentSession, requireCompletedStudentProfile } from "@/lib/guards";
import { z } from "zod";

// 🔽 add these
import { logEvent } from "@/lib/audit";
import { AuditAction, AuditTarget, Role } from "@prisma/client";

const BodySchema = z.object({
  country: z.string().min(1),
  university: z.string().min(1),
  course: z.string().min(1), // maps to StudyApplication.program
  intake: z.string().optional(),
});

// GET: show my requests (auth required; completion NOT required to view history)
export async function GET() {
  const auth = await requireStudentSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error.message }, { status: auth.error.status });
  }

  const rows = await prisma.studyApplication.findMany({
    where: { userId: auth.userId },
    select: {
      id: true,
      country: true,
      university: true,
      program: true,
      status: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ requests: rows });
}

// POST: create a new request (MUST have completed profile)
export async function POST(req: Request) {
  const guard = await requireCompletedStudentProfile();
  if (!guard.ok) {
    const code = guard.error.message === "PROFILE_INCOMPLETE" ? 403 : guard.error.status;
    return NextResponse.json({ error: guard.error.message }, { status: code });
  }

  const json = await req.json().catch(() => ({}));
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { country, university, course, intake } = parsed.data;

  // prevent duplicates for the same user+university+program in REQUESTED status
  const existing = await prisma.studyApplication.findFirst({
    where: { userId: guard.userId, university, program: course, status: "REQUESTED" },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json({ error: "You already requested this program" }, { status: 409 });
  }

  const created = await prisma.studyApplication.create({
    data: {
      userId: guard.userId,
      country,
      university,
      program: course,
      intake: intake ?? "",
      status: "REQUESTED",
    },
    select: { id: true, status: true },
  });

  // ✅ Audit log: student created a study application request
  await logEvent({
    action: AuditAction.STUDY_APP_REQUESTED,
    targetType: AuditTarget.STUDY_APPLICATION,
    targetId: created.id,
    actorId: guard.userId,
    actorRole: Role.STUDENT,
    meta: { country, university, program: course, intake: intake ?? "" },
    req, // pass Request so IP/User-Agent can be captured
  });

  return NextResponse.json({ ok: true, id: created.id, status: created.status }, { status: 201 });
}
