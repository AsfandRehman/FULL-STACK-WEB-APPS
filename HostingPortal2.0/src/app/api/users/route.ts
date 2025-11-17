// app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { withPermission } from "@/lib/withPermission";

function bad(msg: string, status = 400) {
  return NextResponse.json({ ok: false, error: msg }, { status });
}

/** Whitelisted fields for user (no password), used across responses. */
const baseUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  type: true,
  createdAt: true,
} as const;

/** Exclude clients from all queries on this endpoint. */
const nonClientWhere = { NOT: { type: "CLIENT" as const } };

/** ────────────────────────────────────────────────────────────────────────────
 * Helpers to enrich employees with team badges & counts
 * ──────────────────────────────────────────────────────────────────────────── */
async function buildTeamCountsMap(employeeIds: number[]) {
  const map = new Map<number, number>();
  if (!employeeIds.length) return map;

  const [memberCounts, leadCounts] = await Promise.all([
    prisma.teamMember.groupBy({
      by: ["employeeId"],
      where: { employeeId: { in: employeeIds } },
      _count: { _all: true },
    }),
    prisma.team.groupBy({
      by: ["teamLeadId"],
      where: { teamLeadId: { in: employeeIds } },
      _count: { _all: true },
    }),
  ]);

  for (const r of memberCounts) {
    map.set(r.employeeId, (map.get(r.employeeId) ?? 0) + r._count._all);
  }
  for (const r of leadCounts) {
    const id = r.teamLeadId as number;
    map.set(id, (map.get(id) ?? 0) + r._count._all);
  }
  return map;
}

async function buildTeamsMap(employeeIds: number[]) {
  const map = new Map<number, { id: number; name: string; isLead?: boolean }[]>();
  if (!employeeIds.length) return map;

  const [memberOf, leadOf] = await Promise.all([
    prisma.teamMember.findMany({
      where: { employeeId: { in: employeeIds } },
      include: { team: { select: { id: true, name: true } } },
    }),
    prisma.team.findMany({
      where: { teamLeadId: { in: employeeIds } },
      select: { id: true, name: true, teamLeadId: true },
    }),
  ]);

  for (const m of memberOf) {
    const arr = map.get(m.employeeId) ?? [];
    arr.push({ id: m.team.id, name: m.team.name, isLead: false });
    map.set(m.employeeId, arr);
  }
  for (const t of leadOf) {
    const id = t.teamLeadId!;
    const arr = map.get(id) ?? [];
    const idx = arr.findIndex((x) => x.id === t.id);
    if (idx === -1) arr.push({ id: t.id, name: t.name, isLead: true });
    else arr[idx] = { ...arr[idx], isLead: true };
    map.set(id, arr);
  }
  return map;
}

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/users  → requires users_view
// Optional query params:
//  - ?includeRelations=1 → expands employee.role, employee.rank, employee.skills
//  - ?includeTeams=1 → adds employee.teams[] with { id, name, isLead }
//  - ?includeTeamCounts=1 → adds employee.teamCount (member+lead)
// NOTE: Clients are excluded, and password is never selected.
// ──────────────────────────────────────────────────────────────────────────────
async function listUsers(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeRelations = !!searchParams.get("includeRelations");
    const includeTeams = !!searchParams.get("includeTeams");
    const includeTeamCounts = !!searchParams.get("includeTeamCounts");

    if (includeRelations) {
      const users = await prisma.user.findMany({
        where: nonClientWhere,
        orderBy: { createdAt: "desc" },
        select: {
          ...baseUserSelect,
          employee: {
            include: {
              role: { select: { id: true, name: true } },
              rank: { select: { id: true, name: true } },
              skills: {
                include: {
                  skill: { select: { id: true, name: true } },
                  proficiency: { select: { id: true, name: true, level: true } },
                },
              },
            },
          },
          // client: intentionally excluded
        },
      });

      // Enrich with team badges / counts if asked
      if (includeTeams || includeTeamCounts) {
        const empIds = users
          .map((u) => u.employee?.id)
          .filter((x): x is number => typeof x === "number");

        const [teamsMap, countsMap] = await Promise.all([
          includeTeams ? buildTeamsMap(empIds) : Promise.resolve(new Map()),
          includeTeamCounts ? buildTeamCountsMap(empIds) : Promise.resolve(new Map()),
        ]);

        const enriched = users.map((u) => {
          if (!u.employee) return u;
          return {
            ...u,
            employee: {
              ...u.employee,
              teams: includeTeams ? teamsMap.get(u.employee.id) ?? [] : undefined,
              teamCount: includeTeamCounts ? countsMap.get(u.employee.id) ?? 0 : undefined,
            },
          };
        });

        return NextResponse.json({ ok: true, data: enriched });
      }

      return NextResponse.json({ ok: true, data: users });
    }

    const users = await prisma.user.findMany({
      where: nonClientWhere,
      orderBy: { createdAt: "desc" },
      select: baseUserSelect,
    });

    return NextResponse.json({ ok: true, data: users });
  } catch (e: any) {
    console.error("GET /api/users error:", e);
    return NextResponse.json({ ok: false, error: "Failed to load users" }, { status: 500 });
  }
}

export const GET = withPermission("users", "view", listUsers);

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/users → requires users_create (creates an EMPLOYEE user)
//
// Body:
// {
//   name, email, phone?, password,
//   employee: {
//     roleId: number | string,                  // required
//     rankId?: number | string | null,          // optional (legacy alias: "rank")
//     skills?: [{ skillId, proficiencyId }]     // optional, deduped by skillId (last wins)
//   }
// }
//
// Response excludes password and client fields.
// ──────────────────────────────────────────────────────────────────────────────
async function createUser(req: NextRequest) {
  let body: any = {};
  try {
    body = await req.json();

    const {
      name,
      email,
      phone,
      password,
      employee,
    }: {
      name: string;
      email: string;
      phone?: string | null;
      password: string;
      employee?: {
        roleId?: number | string;
        rankId?: number | string | null;
        rank?: number | string | null; // legacy alias
        skills?: { skillId: number | string; proficiencyId: number | string }[];
      };
    } = body || {};

    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return bad("Missing required fields: name, email, password");
    }

    const normalizedEmail = String(email).toLowerCase();

    // roleId (required)
    const roleIdNum =
      employee?.roleId !== undefined &&
      employee?.roleId !== null &&
      employee?.roleId !== ""
        ? Number(employee.roleId)
        : undefined;

    if (!roleIdNum || !Number.isFinite(roleIdNum)) {
      return bad("Employee roleId is required and must be a number");
    }

    // derive rankId (optional; supports legacy "rank")
    const rankRaw =
      employee &&
      ("rankId" in employee ? employee.rankId : ("rank" in employee ? employee.rank : undefined));
    const rankIdNum =
      rankRaw !== undefined &&
      rankRaw !== null &&
      rankRaw !== "" &&
      Number.isFinite(Number(rankRaw))
        ? Number(rankRaw)
        : null;

    // normalize skill pairs and dedupe by skillId (last wins)
    const rawSkills = Array.isArray(employee?.skills) ? employee!.skills : [];
    const normalizedSkillPairs = rawSkills
      .map((s) => {
        const skillId = Number((s as any).skillId);
        const proficiencyId = Number((s as any).proficiencyId);
        if (Number.isFinite(skillId) && Number.isFinite(proficiencyId)) {
          return { skillId, proficiencyId };
        }
        return null;
      })
      .filter(Boolean) as { skillId: number; proficiencyId: number }[];

    const dedupedBySkillId = Object.values(
      normalizedSkillPairs.reduce<Record<number, { skillId: number; proficiencyId: number }>>(
        (acc, row) => {
          acc[row.skillId] = row;
          return acc;
        },
        {}
      )
    );

    // Hash password internally; never return it in the response
    const hashed = await bcrypt.hash(password, 10);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: String(name),
          email: normalizedEmail,
          phone: phone || null,
          password: hashed,
          type: "EMPLOYEE",
        },
        select: { id: true }, // keep creation step lean
      });

      // Validate rank if provided
      let validRankId: number | undefined = undefined;
      if (rankIdNum !== null) {
        const rankExists = await tx.rank.findUnique({ where: { id: rankIdNum } });
        if (!rankExists) throw new Error(`RANK_NOT_FOUND:${rankIdNum}`);
        validRankId = rankIdNum;
      }

      const emp = await tx.employee.create({
        data: { userId: user.id, roleId: roleIdNum, rankId: validRankId },
        select: { id: true },
      });

      // (Optional) validate skills/proficiencies exist
      for (const pair of dedupedBySkillId) {
        const [skill, prof] = await Promise.all([
          tx.skill.findUnique({ where: { id: pair.skillId } }),
          tx.proficiency.findUnique({ where: { id: pair.proficiencyId } }),
        ]);
        if (!skill) throw new Error(`SKILL_NOT_FOUND:${pair.skillId}`);
        if (!prof) throw new Error(`PROFICIENCY_NOT_FOUND:${pair.proficiencyId}`);
      }

      if (dedupedBySkillId.length) {
        await tx.employeeSkill.createMany({
          data: dedupedBySkillId.map((s) => ({
            employeeId: emp.id,
            skillId: s.skillId,
            proficiencyId: s.proficiencyId,
          })),
          skipDuplicates: true,
        });
      }

      // Return the full user WITHOUT password and WITHOUT client fields
      return tx.user.findUnique({
        where: { id: user.id },
        select: {
          ...baseUserSelect,
          employee: {
            include: {
              role: { select: { id: true, name: true } },
              rank: { select: { id: true, name: true } },
              skills: {
                include: {
                  skill: { select: { id: true, name: true } },
                  proficiency: { select: { id: true, name: true } },
                },
              },
            },
          },
          // client excluded
        },
      });
    });

    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch (e: any) {
    console.error("POST /api/users error:", e);
    console.error("Request body was:", body);

    if (typeof e?.message === "string") {
      if (e.message.startsWith("RANK_NOT_FOUND:")) {
        return bad(`Rank not found for id ${e.message.split(":")[1]}`, 400);
      }
      if (e.message.startsWith("SKILL_NOT_FOUND:")) {
        return bad(`Skill not found for id ${e.message.split(":")[1]}`, 400);
      }
      if (e.message.startsWith("PROFICIENCY_NOT_FOUND:")) {
        return bad(`Proficiency not found for id ${e.message.split(":")[1]}`, 400);
      }
    }

    const msg =
      e?.code === "P2002"
        ? "Email already exists"
        : (typeof e?.message === "string" && e.message) || "Failed to create user";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}

export const POST = withPermission("users", "create", createUser);
