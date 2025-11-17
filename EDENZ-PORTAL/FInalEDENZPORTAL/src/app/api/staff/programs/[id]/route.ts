import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // instead of "@/lib/db"
import { number } from "framer-motion";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const {id} = await params;
  const universityId = Number(id);

  if (isNaN(universityId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  try {
    // Delete programs first (to satisfy foreign key constraints)
    await prisma.program.deleteMany({
      where: { universityId },
    });

    // Then delete the university
    await prisma.university.delete({
      where: { id: universityId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete university error:", error);
    return NextResponse.json({ error: "Failed to delete university" }, { status: 500 });
  }
}
