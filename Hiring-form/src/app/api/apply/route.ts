import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const REGION = process.env.AWS_S3_REGION_NAME;
const WEBHOOK = process.env.N8N_WEBHOOK_URL!;
const s3 = new S3Client({});
const BUCKET = process.env.AWS_S3_BUCKET!;
const PREFIX = process.env.AWS_S3_PREFIX ?? "resumes";

type ApplyPayload = {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  yearsExp?: string;
  salaryExpectation?: string;
  rolesInterested?: string;
  skills?: string;
  whyJoin?: string;
  github?: string;
  linkedin?: string;
  portfolio?: string;
  pastProjects?: string;
  consent?: string;
};

function formDataToStringMap(form: FormData): Record<string, string> {
  const obj: Record<string, string> = {};
  for (const [k, v] of form.entries()) {
    if (typeof v === "string") obj[k] = v.trim();
  }
  return obj;
}

export async function POST(req: Request) {
  try {
    if (!WEBHOOK) {
      return NextResponse.json({ ok: false, error: "N8N_WEBHOOK_URL not set" }, { status: 500 });
    }

    const form = await req.formData();

    // Extract file first
    const resume = form.get("resume") as File | null;
    form.delete("resume");

    const data = formDataToStringMap(form) as Partial<ApplyPayload>;
    const name = data.name ?? "";
    const email = data.email ?? "";
    const consent = data.consent; // "on" if checked

    if (!name || !email) {
      return NextResponse.json({ ok: false, error: "Name and Email are required." }, { status: 400 });
    }
    if (!consent) {
      return NextResponse.json({ ok: false, error: "Consent is required." }, { status: 400 });
    }

    if (!resume) {
      return NextResponse.json({ ok: false, error: "Resume (PDF) is required." }, { status: 400 });
    }
    const isPdf = resume.type === "application/pdf" || resume.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      return NextResponse.json({ ok: false, error: "Resume must be a PDF." }, { status: 400 });
    }
    if (resume.size > 10 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: "Resume too large (max 10MB)." }, { status: 400 });
    }

    const submissionId = randomUUID();
    const key = `${PREFIX}/${submissionId}/resume.pdf`;

    const body = Buffer.from(await resume.arrayBuffer());
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: body,
        ContentType: "application/pdf",
      })
    );

    const r = await fetch(WEBHOOK, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        source: "nextjs-apply",
        receivedAt: new Date().toISOString(),
        submissionId,
        resumeBucket: BUCKET,
        resumeKey: key,
        resumeUrl: `https://s3.${REGION}.amazonaws.com/${BUCKET}/${key}`,
        ...data,
      }),
    });

    if (!r.ok) {
      const text = await r.text().catch(() => "");
      return NextResponse.json(
        { ok: false, error: `n8n error (${r.status}): ${text || "No body"}` },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, submissionId });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : typeof err === "string" ? err : "Server error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
