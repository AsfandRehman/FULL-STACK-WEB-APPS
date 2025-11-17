import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const {id} = await params;
    const userId = Number(id);
    const body = await req.json();
    const { name, email, password } = body;

    if (!name || !email) {
        return new NextResponse("Name and Email are required", { status: 400 });
    }

    try {
        // Check if user exists
        const user = await prisma.user.findUnique({ where: { id: userId } });

        if (!user) {
            return new NextResponse("User not found", { status: 404 });
        }

        // Only allow updates for STUDENT or STAFF
        if (user.role === "ADMIN") {
            return new NextResponse("Not allowed to edit ADMIN user", { status: 403 });
        }

        const updated = await prisma.user.update({
            where: { id: userId },
            data: {
                name,
                email,
                ...(password && { password: await bcrypt.hash(password, 10) }),
            },
        });

        return NextResponse.json(updated);
    } catch (error) {
        console.error("[USER_UPDATE_ERROR]", error);
        return new NextResponse("Failed to update user", { status: 500 });
    }
}



// DELETE user (soft delete if you have deletedAt logic, otherwise hard delete)
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const {id} = await params;
    const userId = Number(id);

    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });

        if (!user) {
            return new NextResponse("User not found", { status: 404 });
        }

        if (user.role === "ADMIN") {
            return new NextResponse("Cannot delete ADMIN user", { status: 403 });
        }

        // Soft delete (if you have a `deletedAt` field, uncomment this)
        // await prisma.user.update({
        //   where: { id: userId },
        //   data: { deletedAt: new Date() },
        // });

        // Hard delete
        // Delete related profile first if it exists
        await prisma.studentProfile.deleteMany({
            where: { userId },
        });

        // Then delete the user
        await prisma.user.delete({
            where: { id: userId },
        });

        return new NextResponse("User deleted successfully", { status: 200 });
    } catch (error) {
        console.error("[USER_DELETE_ERROR]", error);
        return new NextResponse("Failed to delete user", { status: 500 });
    }
}
