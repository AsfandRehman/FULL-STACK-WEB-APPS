// api/forms/[id]/route.ts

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

const UpsertFormInput = z.object({
  name: z.string().min(1),
  isGlobal: z.boolean().optional().default(false),
  questionTypes: z.array(QuestionTypeInput).optional().default([]),
});

type Params = { params: { id: string } };

/** GET /api/forms/:id — read template (staff) */
async function getForm(req: NextRequest, { params }: Params) {
  const id = Number(params.id);
  if (Number.isNaN(id))
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const form = await prisma.form.findUnique({
    where: { id },
    include: {
      questionTypes: {
        orderBy: { id: "asc" },
        include: {
          questions: {
            orderBy: { id: "asc" },
            include: { options: { orderBy: { id: "asc" } } },
          },
        },
      },
    },
  });

  if (!form) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(form);
}

export const GET = withPermission("form", "view", getForm);

/** PUT /api/forms/:id — update template (staff) */
async function updateForm(req: NextRequest, { params }: Params) {
  const id = Number(params.id);
  if (Number.isNaN(id))
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  try {
    const body = await req.json();
    const data = UpsertFormInput.parse(body);

    const exists = await prisma.form.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    const result = await prisma.$transaction(async (tx) => {
      await tx.form.update({
        where: { id },
        data: {
          name: data.name,
          isGlobal: data.isGlobal ?? false, // ADD THIS
        },
      });
      await tx.questionType.deleteMany({ where: { formId: id } });
      for (const qt of data.questionTypes) {
        const createdQt = await tx.questionType.create({
          data: { name: qt.name, formId: id },
        });
        for (const q of qt.questions) {
          const createdQ = await tx.question.create({
            data: {
              name: q.name,
              responseType: q.responseType,
              allowMultipleOptions: q.allowMultipleOptions,
              questionTypeId: createdQt.id,
            },
          });
          if (q.responseType === "OPTION" && q.options.length > 0) {
            await tx.option.createMany({
              data: q.options.map((o) => ({
                text: o.text,
                optionType: o.optionType,
                questionId: createdQ.id,
              })),
            });
          }
        }
      }
      return tx.form.findUnique({ where: { id }, select: { id: true } });
    });

    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }
}

export const PUT = withPermission("form", "update", updateForm);

/** DELETE /api/forms/:id — delete template (staff) */
async function deleteForm(req: NextRequest, { params }: Params) {
  const id = Number(params.id);
  if (Number.isNaN(id))
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  try {
    await prisma.form.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export const DELETE = withPermission("form", "delete", deleteForm);
