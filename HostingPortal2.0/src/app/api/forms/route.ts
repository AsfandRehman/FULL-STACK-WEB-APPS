// api/forms/route.ts

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withPermission } from "@/lib/withPermission";
import { z } from "zod";

const OptionInput = z.object({
  text: z.string().min(1),
  optionType: z.enum(["TEXT", "URL"]).default("TEXT"),
});

const QuestionInput = z.object({
  name: z.string().min(1),
  responseType: z.enum(["TEXT", "OPTION", "MULTI_COLOR"]).default("TEXT"),
  allowMultipleOptions: z.boolean().default(false),
  options: z.array(OptionInput).optional().default([]),
});

const QuestionTypeInput = z.object({
  name: z.string().min(1),
  questions: z.array(QuestionInput).optional().default([]),
});

const CreateFormInput = z.object({
  name: z.string().min(1),
  questionTypes: z.array(QuestionTypeInput).optional().default([]),
});

/** GET /api/forms — list templates (staff) */
async function listForms() {
  const items = await prisma.form.findMany({
    select: { id: true, name: true, createdAt: true, updatedAt: true },
    orderBy: [{ updatedAt: "desc" }],
  });
  return NextResponse.json(items);
}

export const GET = withPermission("form", "view", listForms);

/** POST /api/forms — create template (staff) */
async function createForm(req: NextRequest) {
  try {
    const body = await req.json();
    const data = CreateFormInput.parse(body);

    const created = await prisma.form.create({
      data: {
        name: data.name,
        questionTypes: {
          create: data.questionTypes.map((qt) => ({
            name: qt.name,
            questions: {
              create: qt.questions.map((q) => ({
                name: q.name,
                responseType: q.responseType,
                allowMultipleOptions: q.allowMultipleOptions,
                options:
                  q.responseType === "OPTION" && q.options.length
                    ? { create: q.options.map((o) => ({ text: o.text, optionType: o.optionType })) }
                    : undefined,
              })),
            },
          })),
        },
      },
      select: { id: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Invalid payload" }, { status: 400 });
  }
}

export const POST = withPermission("form", "create", createForm);