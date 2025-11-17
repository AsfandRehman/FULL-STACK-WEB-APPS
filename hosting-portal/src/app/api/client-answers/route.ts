import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePerm } from "@/lib/gate";
import getSessionUser from "@/lib/auth";

export async function POST(req: NextRequest) {
  await requirePerm(req, "clientAnswers.create.own");
  const me = await getSessionUser(req);
  if (!me?.type || me.type !== "CLIENT") {
    return NextResponse.json({ error: "Only clients can submit answers" }, { status: 403 });
  }

  const { questionId, text } = await req.json();

  const question = await prisma.question.findUnique({ where: { id: Number(questionId) }, select: { id: true } });
  if (!question) return NextResponse.json({ error: "Question not found" }, { status: 404 });

  const saved = await prisma.clientAnswer.create({
    data: {
      clientId: me.clientId, // ensure your getSessionUser includes clientId; if not, select it and return it there
      questionId: Number(questionId),
      text: text ?? null,
      meta: { path: req.nextUrl.pathname, ua: req.headers.get("user-agent") ?? "" },
    },
  });

  return NextResponse.json(saved, { status: 201 });
}
